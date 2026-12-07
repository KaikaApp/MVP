import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { createClient } from "@/lib/supabase/client";
import { detectCrisis } from "@/lib/shared/crisis";
import {
  buildEmmaHistory,
  conversationTitleFrom,
  DEFAULT_EMMA_PREFERENCES,
  EMMA_CLEARED_MESSAGE,
  EMMA_CONVERSATION_COLUMNS,
  EMMA_CRISIS_REPLY,
  EMMA_DEFAULT_TITLE,
  EMMA_LIMITS,
  EMMA_MAX_AVOIDED_TOPICS,
  EMMA_MESSAGE_COLUMNS,
  EMMA_TOPIC_MAX_LENGTH,
  isEmmaTone,
  pickWritingPrompts,
  rowToEmmaMessage,
  type EmmaConversation,
  type EmmaMessage,
  type EmmaMessageRow,
  type EmmaPreferences,
  type EmmaUIState,
  type ExerciseType,
} from "@/lib/emma/types";
import { localEmmaReply } from "@/lib/emma/local-responder";

/**
 * Emma : conversations persistées (emma_conversations / emma_messages),
 * réponses de l'edge function emma-chat, réglages (emma_preferences).
 * Le même store sert le widget flottant et la page /emma.
 */

interface ConversationRow {
  id: string;
  title: string;
  last_message_preview: string | null;
  created_at: string;
  updated_at: string;
}

const toConversation = (row: ConversationRow): EmmaConversation => ({
  id: row.id,
  title: row.title,
  lastMessagePreview: row.last_message_preview,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

/** Réponse d'emma-chat (succès, ou 429 / 503 avec un `reply` à afficher). */
interface EmmaChatPayload {
  reply?: string;
  emotion?: string;
  isCrisis?: boolean;
  error?: string;
}

const tempId = () => `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

interface EmmaState {
  // UI
  uiState: EmmaUIState;
  exercise: ExerciseType | null;
  writingPrompts: string[];
  showCrisisBanner: boolean;

  // Données
  userId: string | null;
  ready: boolean;
  conversations: EmmaConversation[];
  currentConversationId: string | null;
  messages: EmmaMessage[];
  isLoading: boolean;
  isLoadingMessages: boolean;
  error: string | null;

  // Réglages
  preferences: EmmaPreferences;
  preferencesLoaded: boolean;

  // Actions UI
  open: () => void;
  close: () => void;
  minimize: () => void;
  showExercise: (type?: ExerciseType) => void;
  showWritingPrompts: () => void;
  dismissExercise: () => void;
  dismissWritingPrompts: () => void;
  dismissCrisisBanner: () => void;

  // Conversations
  initialize: () => Promise<void>;
  loadConversations: () => Promise<void>;
  selectConversation: (id: string) => Promise<void>;
  startNewSession: () => void;
  sendMessage: (text: string) => Promise<void>;
  clearMessages: () => Promise<void>;
  deleteConversation: (id: string) => Promise<boolean>;

  // Réglages
  loadPreferences: () => Promise<void>;
  savePreferences: (prefs: EmmaPreferences) => Promise<string | null>;
}

export const useEmmaStore = create<EmmaState>((set, get) => {
  /** Lit l'utilisateur courant (mémorisé). */
  const ensureUser = async (): Promise<string | null> => {
    const cached = get().userId;
    if (cached) return cached;
    const {
      data: { user },
    } = await createClient().auth.getUser();
    set({ userId: user?.id ?? null });
    return user?.id ?? null;
  };

  /** Remonte une conversation en tête de liste avec son nouvel aperçu. */
  const touchConversation = (id: string, patch: Partial<EmmaConversation>) => {
    set((state) => {
      const existing = state.conversations.find((c) => c.id === id);
      if (!existing) return state;
      const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() };
      return { conversations: [updated, ...state.conversations.filter((c) => c.id !== id)] };
    });
  };

  /** Enregistre une réponse d'Emma et l'ajoute au fil. */
  const persistEmmaReply = async (
    conversationId: string,
    userId: string,
    content: string,
    extra: { emotion?: string | null; isCrisis?: boolean } = {}
  ) => {
    const { data } = await createClient()
      .from("emma_messages")
      .insert({
        conversation_id: conversationId,
        owner_id: userId,
        role: "assistant",
        content,
        emotion: extra.emotion ?? null,
        is_crisis: extra.isCrisis ?? false,
        status: "sent",
      })
      .select(EMMA_MESSAGE_COLUMNS)
      .single();
    const message: EmmaMessage = data
      ? rowToEmmaMessage(data as EmmaMessageRow)
      : { id: tempId(), role: "emma", content, timestamp: new Date(), isCrisis: extra.isCrisis };
    if (get().currentConversationId === conversationId) {
      set((state) => ({ messages: [...state.messages, message] }));
    }
    touchConversation(conversationId, { lastMessagePreview: content.slice(0, 140) });
  };

  const pushEphemeral = (content: string) => {
    set((state) => ({
      messages: [...state.messages, { id: tempId(), role: "emma", content, timestamp: new Date(), ephemeral: true }],
    }));
  };

  return {
    uiState: "minimized",
    exercise: null,
    writingPrompts: [],
    showCrisisBanner: false,

    userId: null,
    ready: false,
    conversations: [],
    currentConversationId: null,
    messages: [],
    isLoading: false,
    isLoadingMessages: false,
    error: null,

    preferences: DEFAULT_EMMA_PREFERENCES,
    preferencesLoaded: false,

    // === UI ===

    open: () => {
      set({ uiState: "open" });
      void get().initialize();
    },
    close: () => set({ uiState: "closed" }),
    minimize: () => set({ uiState: "minimized" }),
    showExercise: (type = "breathing") => set({ uiState: "exercise", exercise: type }),
    showWritingPrompts: () => set({ uiState: "writing_prompts", writingPrompts: pickWritingPrompts(3) }),
    dismissExercise: () => set({ exercise: null, uiState: "open" }),
    dismissWritingPrompts: () => set({ writingPrompts: [], uiState: "open" }),
    dismissCrisisBanner: () => set({ showCrisisBanner: false }),

    // === Conversations ===

    /** Charge l'historique une fois et reprend la conversation la plus récente. */
    initialize: async () => {
      if (get().ready) return;
      set({ ready: true });
      const {
        data: { user },
      } = await createClient().auth.getUser();
      const userId = user?.id ?? null;
      // Changement de compte sans rechargement : on repart de zéro.
      if (userId !== get().userId) {
        set({ userId, conversations: [], currentConversationId: null, messages: [], showCrisisBanner: false });
      }
      if (!userId) {
        set({ ready: false });
        return;
      }
      await get().loadConversations();
      const { conversations, currentConversationId } = get();
      if (!currentConversationId && conversations[0]) {
        await get().selectConversation(conversations[0].id);
      }
    },

    loadConversations: async () => {
      const userId = await ensureUser();
      if (!userId) return;
      const { data, error } = await createClient()
        .from("emma_conversations")
        .select(EMMA_CONVERSATION_COLUMNS)
        .eq("owner_id", userId)
        .order("updated_at", { ascending: false })
        .limit(100);
      if (error) {
        set({ error: "Impossible de charger tes conversations." });
        return;
      }
      set({ conversations: ((data ?? []) as ConversationRow[]).map(toConversation), error: null });
    },

    selectConversation: async (id) => {
      set({ currentConversationId: id, messages: [], isLoadingMessages: true, showCrisisBanner: false, error: null });
      const { data, error } = await createClient()
        .from("emma_messages")
        .select(EMMA_MESSAGE_COLUMNS)
        .eq("conversation_id", id)
        .in("role", ["user", "assistant"])
        .order("created_at", { ascending: true });
      // Une sélection plus récente a pu passer entre-temps.
      if (get().currentConversationId !== id) return;
      if (error) {
        set({ isLoadingMessages: false, error: "Impossible de charger cette conversation." });
        return;
      }
      set({ messages: ((data ?? []) as EmmaMessageRow[]).map(rowToEmmaMessage), isLoadingMessages: false });
    },

    /** Nouvelle conversation : elle n'est créée en base qu'au premier message. */
    startNewSession: () => {
      set({
        currentConversationId: null,
        messages: [],
        showCrisisBanner: false,
        exercise: null,
        writingPrompts: [],
        error: null,
        uiState: get().uiState === "closed" || get().uiState === "minimized" ? get().uiState : "open",
      });
    },

    sendMessage: async (raw) => {
      const text = raw.trim().slice(0, EMMA_LIMITS.MESSAGE_MAX_CHARS);
      if (!text || get().isLoading) return;
      const userId = await ensureUser();
      if (!userId) {
        set({ error: "Connecte-toi pour parler à Emma." });
        return;
      }
      const supabase = createClient();
      const isCrisis = detectCrisis(text);
      const previous = get().messages;

      // Affichage immédiat du message.
      const optimisticId = tempId();
      set((state) => ({
        messages: [...state.messages, { id: optimisticId, role: "user", content: text, timestamp: new Date(), isCrisis }],
        isLoading: true,
        error: null,
        showCrisisBanner: state.showCrisisBanner || isCrisis,
      }));

      try {
        // 1. Conversation (créée au premier message, titrée par lui).
        let conversationId = get().currentConversationId;
        if (!conversationId) {
          const { data, error } = await supabase
            .from("emma_conversations")
            .insert({ owner_id: userId, title: conversationTitleFrom(text) })
            .select(EMMA_CONVERSATION_COLUMNS)
            .single();
          if (error || !data) throw error ?? new Error("conversation");
          const conversation = toConversation(data as ConversationRow);
          conversationId = conversation.id;
          set((state) => ({ currentConversationId: conversation.id, conversations: [conversation, ...state.conversations] }));
        } else {
          const current = get().conversations.find((c) => c.id === conversationId);
          if (current?.title === EMMA_DEFAULT_TITLE && !previous.some((m) => m.role === "user")) {
            const title = conversationTitleFrom(text);
            await supabase.from("emma_conversations").update({ title }).eq("id", conversationId);
            touchConversation(conversationId, { title });
          }
        }

        // 2. Message de l'utilisateur, enregistré avant l'appel (il compte dans la limite horaire).
        const { data: inserted, error: insertError } = await supabase
          .from("emma_messages")
          .insert({
            conversation_id: conversationId,
            owner_id: userId,
            role: "user",
            content: text,
            is_crisis: isCrisis,
            status: "sent",
          })
          .select(EMMA_MESSAGE_COLUMNS)
          .single();
        if (insertError || !inserted) throw insertError ?? new Error("message");
        const saved = rowToEmmaMessage(inserted as EmmaMessageRow);
        set((state) => ({ messages: state.messages.map((m) => (m.id === optimisticId ? saved : m)) }));
        touchConversation(conversationId, { lastMessagePreview: text.slice(0, 140) });

        // 3. Détresse : réponse locale, sans IA, et bannière vers l'aide humaine.
        if (isCrisis) {
          await persistEmmaReply(conversationId, userId, EMMA_CRISIS_REPLY, { isCrisis: true });
          return;
        }

        // 4. Réponse d'Emma.
        const { data, error } = await supabase.functions.invoke<EmmaChatPayload>("emma-chat", {
          body: { conversationId, message: text, history: buildEmmaHistory(previous) },
        });

        if (error) {
          // 429 (limite horaire) et 503 (service indisponible) portent un message à afficher.
          const context = (error as { context?: unknown }).context;
          if (context instanceof Response && (context.status === 429 || context.status === 503)) {
            const payload = (await context.json().catch(() => ({}))) as EmmaChatPayload;
            pushEphemeral(
              payload.reply ??
                (context.status === 429
                  ? "J'ai besoin de souffler un peu. Réessaie dans quelques minutes. 💜"
                  : "Je rencontre une difficulté technique temporaire. Réessaie dans quelques instants. 💜")
            );
            return;
          }
          // Autre échec : repli local, comme sur mobile.
          await persistEmmaReply(conversationId, userId, localEmmaReply(text));
          return;
        }

        const reply = data?.reply?.trim();
        if (!reply) {
          await persistEmmaReply(conversationId, userId, localEmmaReply(text));
          return;
        }
        if (data?.isCrisis) set({ showCrisisBanner: true });
        await persistEmmaReply(conversationId, userId, reply, {
          emotion: data?.emotion ?? null,
          isCrisis: data?.isCrisis ?? false,
        });
      } catch (error) {
        console.error("[Emma] Envoi impossible :", error);
        // Le message n'a pas pu être enregistré : on le retire et on prévient.
        set((state) => ({
          messages: state.messages.filter((m) => m.id !== optimisticId),
          error: "Ton message n'a pas pu être envoyé. Vérifie ta connexion et réessaie.",
        }));
      } finally {
        set({ isLoading: false });
      }
    },

    /** Efface les messages de la conversation courante (elle reste dans l'historique). */
    clearMessages: async () => {
      const id = get().currentConversationId;
      if (!id) {
        set({ messages: [], showCrisisBanner: false });
        return;
      }
      const userId = await ensureUser();
      if (!userId) return;
      const { error } = await createClient().from("emma_messages").delete().eq("conversation_id", id);
      if (error) {
        set({ error: "Impossible d'effacer la conversation." });
        return;
      }
      set({ messages: [], showCrisisBanner: false, error: null });
      await persistEmmaReply(id, userId, EMMA_CLEARED_MESSAGE);
    },

    /** Supprime définitivement une conversation et ses messages (cascade). */
    deleteConversation: async (id) => {
      const { error } = await createClient().from("emma_conversations").delete().eq("id", id);
      if (error) return false;
      set((state) => ({ conversations: state.conversations.filter((c) => c.id !== id) }));
      if (get().currentConversationId === id) get().startNewSession();
      return true;
    },

    // === Réglages ===

    /** Lecture tolérante : en cas d'échec, Emma garde ses réglages par défaut. */
    loadPreferences: async () => {
      const userId = await ensureUser();
      if (!userId) {
        set({ preferencesLoaded: true });
        return;
      }
      const { data } = await createClient()
        .from("emma_preferences")
        .select("tone, avoided_topics")
        .eq("owner_id", userId)
        .maybeSingle();
      const row = data as { tone?: unknown; avoided_topics?: unknown } | null;
      set({
        preferences: row
          ? {
              tone: isEmmaTone(row.tone) ? row.tone : "natural",
              avoidedTopics: Array.isArray(row.avoided_topics)
                ? row.avoided_topics.filter((t): t is string => typeof t === "string" && t.trim().length > 0)
                : [],
            }
          : DEFAULT_EMMA_PREFERENCES,
        preferencesLoaded: true,
      });
    },

    /** Enregistre les réglages ; renvoie un message d'erreur ou null. */
    savePreferences: async (prefs) => {
      const userId = await ensureUser();
      if (!userId) return "Connecte-toi pour régler Emma.";
      const topics = [
        ...new Set(prefs.avoidedTopics.map((t) => t.trim().slice(0, EMMA_TOPIC_MAX_LENGTH)).filter(Boolean)),
      ].slice(0, EMMA_MAX_AVOIDED_TOPICS);
      const { error } = await createClient()
        .from("emma_preferences")
        .upsert(
          { owner_id: userId, tone: prefs.tone, avoided_topics: topics, updated_at: new Date().toISOString() },
          { onConflict: "owner_id" }
        );
      if (error) return "Enregistrement impossible.";
      set({ preferences: { tone: prefs.tone, avoidedTopics: topics } });
      return null;
    },
  };
});

// === Sélecteurs ===

export const useEmmaUIState = () => useEmmaStore((state) => state.uiState);
export const useEmmaIsOpen = () => useEmmaStore((state) => state.uiState === "open");
export const useEmmaLoading = () => useEmmaStore((state) => state.isLoading);
export const useEmmaMessages = () => useEmmaStore((state) => state.messages);

export const useEmmaCurrentState = () =>
  useEmmaStore(
    useShallow((state) => ({
      exercise: state.exercise,
      writingPrompts: state.writingPrompts,
      showCrisisBanner: state.showCrisisBanner,
    }))
  );

export const useEmmaActions = () =>
  useEmmaStore(
    useShallow((state) => ({
      open: state.open,
      close: state.close,
      minimize: state.minimize,
      showExercise: state.showExercise,
      showWritingPrompts: state.showWritingPrompts,
      sendMessage: state.sendMessage,
      startNewSession: state.startNewSession,
      clearMessages: state.clearMessages,
      deleteConversation: state.deleteConversation,
      dismissExercise: state.dismissExercise,
      dismissWritingPrompts: state.dismissWritingPrompts,
      dismissCrisisBanner: state.dismissCrisisBanner,
    }))
  );
