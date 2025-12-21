import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { useShallow } from "zustand/react/shallow";
import type {
  CompliceDuo,
  CompliceEntry,
  CompliceEntryDecrypted,
  CompliceSOSRequest,
  CompliceWeeklyStats,
  CompliceUIState,
  PartnerPresence,
  PartnerInfo,
  CurrentWeekStats,
  CreateEntryPayload,
  CompliceNotificationPreferences,
} from "@/lib/complice/types";
import {
  getEncryptionInstance,
  countWords,
} from "@/lib/complice/encryption";
import {
  calculateCurrentWeekStats,
  daysSince,
  formatDateYMD,
} from "@/lib/complice/utils";

interface CompliceState {
  // État principal
  duo: CompliceDuo | null;
  uiState: CompliceUIState;
  loading: boolean;
  error: string | null;

  // Entrées (déchiffrées localement)
  entries: CompliceEntryDecrypted[];
  currentEntry: CompliceEntryDecrypted | null;

  // Présence partenaire (sans contenu)
  partnerPresence: PartnerPresence[];
  partnerInfo: PartnerInfo | null;

  // Stats
  currentWeekStats: CurrentWeekStats | null;
  weeklyRecaps: CompliceWeeklyStats[];

  // SOS
  sosRequests: CompliceSOSRequest[];
  canSendSOS: boolean;
  hasUnreadSOS: boolean;

  // Préférences
  notificationPrefs: CompliceNotificationPreferences | null;

  // Écriture en cours
  draftContent: string;
  draftMood: string | null;
  writingStartTime: number | null;
  isSaving: boolean;
  lastSavedAt: Date | null;

  // Actions - Initialisation
  initialize: () => Promise<void>;
  reset: () => void;

  // Actions - Duo
  createDuo: () => Promise<string | null>;
  joinDuo: (code: string) => Promise<boolean>;
  leaveDuo: () => Promise<boolean>;
  refreshDuo: () => Promise<void>;

  // Actions - Entrées
  fetchEntries: (month?: number, year?: number) => Promise<void>;
  fetchEntryByDate: (date: string) => Promise<CompliceEntryDecrypted | null>;
  saveEntry: (payload: CreateEntryPayload) => Promise<boolean>;
  setDraft: (content: string, mood?: string | null) => void;
  startWriting: () => void;

  // Actions - Présence
  fetchPartnerPresence: () => Promise<void>;
  subscribeToPresence: () => () => void;

  // Actions - SOS
  sendSOS: () => Promise<boolean>;
  acknowledgeSOS: (sosId: string) => Promise<void>;
  fetchSOSRequests: () => Promise<void>;
  checkCanSendSOS: () => Promise<void>;

  // Actions - Stats
  fetchWeeklyRecaps: () => Promise<void>;
  calculateCurrentStats: () => void;

  // Actions - Préférences
  fetchNotificationPrefs: () => Promise<void>;
  updateNotificationPrefs: (prefs: Partial<CompliceNotificationPreferences>) => Promise<void>;

  // Helpers
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setUIState: (state: CompliceUIState) => void;
}

export const useCompliceStore = create<CompliceState>((set, get) => ({
  // État initial
  duo: null,
  uiState: "loading",
  loading: true,
  error: null,

  entries: [],
  currentEntry: null,

  partnerPresence: [],
  partnerInfo: null,

  currentWeekStats: null,
  weeklyRecaps: [],

  sosRequests: [],
  canSendSOS: true,
  hasUnreadSOS: false,

  notificationPrefs: null,

  draftContent: "",
  draftMood: null,
  writingStartTime: null,
  isSaving: false,
  lastSavedAt: null,

  // Setters
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setUIState: (uiState) => set({ uiState }),

  // Initialisation
  initialize: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ uiState: "no_duo", loading: false });
        return;
      }

      // Chercher un duo actif
      const { data: duos, error: duoError } = await supabase
        .from("complice_duos")
        .select("*")
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
        .in("status", ["pending", "active"])
        .order("created_at", { ascending: false })
        .limit(1);

      if (duoError) throw duoError;

      if (!duos || duos.length === 0) {
        set({ duo: null, uiState: "no_duo", loading: false });
        return;
      }

      const duo = duos[0] as CompliceDuo;
      set({ duo });

      // Déterminer l'état UI
      if (duo.status === "pending") {
        set({ uiState: "pending", loading: false });
        return;
      }

      if (duo.status === "dissolved") {
        set({ uiState: "dissolved", loading: false });
        return;
      }

      // Duo actif - charger les données
      await get().fetchPartnerPresence();
      await get().fetchSOSRequests();
      await get().checkCanSendSOS();
      get().calculateCurrentStats();

      // Vérifier si SOS non lu
      const unreadSOS = get().sosRequests.some(
        (sos) => sos.sender_id !== user.id && !sos.acknowledged_at
      );

      set({
        uiState: unreadSOS ? "sos_received" : "active",
        hasUnreadSOS: unreadSOS,
        loading: false,
      });
    } catch (error) {
      console.error("Failed to initialize Complice:", error);
      set({
        error: error instanceof Error ? error.message : "Erreur d'initialisation",
        loading: false,
      });
    }
  },

  reset: () => {
    getEncryptionInstance().clearKey();
    set({
      duo: null,
      uiState: "no_duo",
      loading: false,
      error: null,
      entries: [],
      currentEntry: null,
      partnerPresence: [],
      partnerInfo: null,
      currentWeekStats: null,
      weeklyRecaps: [],
      sosRequests: [],
      canSendSOS: true,
      hasUnreadSOS: false,
      draftContent: "",
      draftMood: null,
      writingStartTime: null,
      isSaving: false,
      lastSavedAt: null,
    });
  },

  // === DUO ===

  createDuo: async () => {
    set({ loading: true, error: null });

    try {
      // Utiliser l'API route pour créer le duo
      const response = await fetch("/api/complice/duo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Erreur de création du duo");
      }

      set({
        duo: result.data as CompliceDuo,
        uiState: "pending",
        loading: false,
      });

      return result.data.code;
    } catch (error) {
      console.error("Failed to create duo:", error);
      set({
        error: error instanceof Error ? error.message : "Erreur de création",
        loading: false,
      });
      return null;
    }
  },

  joinDuo: async (code: string) => {
    set({ loading: true, error: null });

    try {
      // Utiliser l'API route pour rejoindre le duo
      const response = await fetch("/api/complice/duo", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code: code.toUpperCase() }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Erreur pour rejoindre le duo");
      }

      set({
        duo: result.data as CompliceDuo,
        uiState: "active",
        loading: false,
      });

      // Initialiser les données
      await get().fetchPartnerPresence();
      get().calculateCurrentStats();

      return true;
    } catch (error) {
      console.error("Failed to join duo:", error);
      set({
        error: error instanceof Error ? error.message : "Erreur pour rejoindre",
        loading: false,
      });
      return false;
    }
  },

  leaveDuo: async () => {
    set({ loading: true, error: null });
    const { duo } = get();

    if (!duo) {
      set({ loading: false });
      return false;
    }

    try {
      const response = await fetch(`/api/complice/duo?duo_id=${duo.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Erreur pour quitter le duo");
      }

      get().reset();
      return true;
    } catch (error) {
      console.error("Failed to leave duo:", error);
      set({
        error: error instanceof Error ? error.message : "Erreur pour quitter",
        loading: false,
      });
      return false;
    }
  },

  refreshDuo: async () => {
    const supabase = createClient();
    const { duo } = get();

    if (!duo) return;

    const { data, error } = await supabase
      .from("complice_duos")
      .select("*")
      .eq("id", duo.id)
      .single();

    if (!error && data) {
      set({ duo: data as CompliceDuo });
    }
  },

  // === ENTRÉES ===

  fetchEntries: async (month?: number, year?: number) => {
    const supabase = createClient();
    const { duo } = get();

    if (!duo) return;

    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1;
    const targetYear = year ?? now.getFullYear();

    const startDate = `${targetYear}-${String(targetMonth).padStart(2, "0")}-01`;
    const endDate = `${targetYear}-${String(targetMonth).padStart(2, "0")}-31`;

    try {
      const { data, error } = await supabase
        .from("complice_entries")
        .select("*")
        .eq("duo_id", duo.id)
        .gte("date", startDate)
        .lte("date", endDate)
        .order("date", { ascending: false });

      if (error) throw error;

      // Déchiffrer les entrées
      const encryption = getEncryptionInstance();
      const decrypted: CompliceEntryDecrypted[] = [];

      for (const entry of data || []) {
        try {
          const content = await encryption.decrypt(
            entry.encrypted_content,
            entry.encryption_iv
          );
          decrypted.push({
            ...entry,
            content,
          });
        } catch {
          console.error("Failed to decrypt entry:", entry.id);
        }
      }

      set({ entries: decrypted });
    } catch (error) {
      console.error("Failed to fetch entries:", error);
    }
  },

  fetchEntryByDate: async (date: string) => {
    const supabase = createClient();
    const { duo } = get();
    const { data: { user } } = await supabase.auth.getUser();

    if (!duo || !user) return null;

    try {
      const { data, error } = await supabase
        .from("complice_entries")
        .select("*")
        .eq("duo_id", duo.id)
        .eq("user_id", user.id)
        .eq("date", date)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      if (!data) return null;

      const encryption = getEncryptionInstance();
      const content = await encryption.decrypt(
        data.encrypted_content,
        data.encryption_iv
      );

      const decrypted: CompliceEntryDecrypted = {
        ...data,
        content,
      };

      set({ currentEntry: decrypted, draftContent: content, draftMood: data.mood });
      return decrypted;
    } catch (error) {
      console.error("Failed to fetch entry:", error);
      return null;
    }
  },

  saveEntry: async (payload: CreateEntryPayload) => {
    set({ isSaving: true });
    const supabase = createClient();
    const { duo, writingStartTime, currentEntry } = get();
    const { data: { user } } = await supabase.auth.getUser();

    console.log("[Complice] saveEntry - duo:", duo?.id, "user:", user?.id);

    if (!duo) {
      console.error("[Complice] saveEntry failed: no duo");
      set({ isSaving: false });
      return false;
    }

    if (!user) {
      console.error("[Complice] saveEntry failed: no user");
      set({ isSaving: false });
      return false;
    }

    try {
      const encryption = getEncryptionInstance();
      console.log("[Complice] Encrypting content...");
      const { encrypted, iv } = await encryption.encrypt(payload.content);
      console.log("[Complice] Content encrypted successfully");

      const wordCount = countWords(payload.content);
      const writingDuration = writingStartTime
        ? Math.round((Date.now() - writingStartTime) / 1000)
        : payload.writing_duration_seconds ?? 0;

      const today = formatDateYMD(new Date());

      const entryData = {
        duo_id: duo.id,
        user_id: user.id,
        date: today,
        encrypted_content: encrypted,
        encryption_iv: iv,
        word_count: wordCount,
        writing_duration_seconds: currentEntry
          ? currentEntry.writing_duration_seconds + writingDuration
          : writingDuration,
        mood: payload.mood,
      };

      console.log("[Complice] Upserting entry:", { duo_id: duo.id, user_id: user.id, date: today });
      
      const { data, error } = await supabase
        .from("complice_entries")
        .upsert(entryData, { onConflict: "duo_id,user_id,date" })
        .select()
        .single();

      if (error) {
        console.error("[Complice] Database error:", error);
        throw error;
      }
      
      console.log("[Complice] Entry saved successfully:", data.id);

      // Mettre à jour l'état local
      const decryptedEntry: CompliceEntryDecrypted = {
        ...data,
        content: payload.content,
      };

      set((state) => ({
        currentEntry: decryptedEntry,
        entries: state.entries.some((e) => e.id === data.id)
          ? state.entries.map((e) => (e.id === data.id ? decryptedEntry : e))
          : [decryptedEntry, ...state.entries],
        isSaving: false,
        lastSavedAt: new Date(),
        writingStartTime: null,
      }));

      return true;
    } catch (error) {
      console.error("Failed to save entry:", error);
      set({ isSaving: false });
      return false;
    }
  },

  setDraft: (content: string, mood?: string | null) => {
    set({ draftContent: content, draftMood: mood ?? null });
  },

  startWriting: () => {
    set({ writingStartTime: Date.now() });
  },

  // === PRÉSENCE ===

  fetchPartnerPresence: async () => {
    const supabase = createClient();
    const { duo } = get();
    const { data: { user } } = await supabase.auth.getUser();

    if (!duo || !user) return;

    try {
      // Utiliser la vue pour la présence
      const { data, error } = await supabase
        .from("complice_partner_presence")
        .select("*")
        .eq("duo_id", duo.id)
        .neq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(30);

      if (error) throw error;

      const presence = (data || []) as PartnerPresence[];
      const today = formatDateYMD(new Date());
      const hasWrittenToday = presence.some((p) => p.date === today);
      const lastWrittenDate = presence.length > 0 ? presence[0].date : null;

      set({
        partnerPresence: presence,
        partnerInfo: {
          hasWrittenToday,
          lastWrittenDate,
          daysSinceLastWrite: daysSince(lastWrittenDate),
        },
      });
    } catch (error) {
      console.error("Failed to fetch partner presence:", error);
    }
  },

  subscribeToPresence: () => {
    const supabase = createClient();
    const { duo } = get();

    if (!duo) return () => {};

    const channel = supabase
      .channel(`complice-presence-${duo.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "complice_entries",
          filter: `duo_id=eq.${duo.id}`,
        },
        () => {
          // Rafraîchir la présence quand une nouvelle entrée est créée
          get().fetchPartnerPresence();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  // === SOS ===

  sendSOS: async () => {
    const supabase = createClient();
    const { duo, canSendSOS } = get();
    const { data: { user } } = await supabase.auth.getUser();

    if (!duo || !user || !canSendSOS) return false;

    try {
      const { error } = await supabase.from("complice_sos_requests").insert({
        duo_id: duo.id,
        sender_id: user.id,
      });

      if (error) throw error;

      set({ canSendSOS: false });
      await get().fetchSOSRequests();
      return true;
    } catch (error) {
      console.error("Failed to send SOS:", error);
      return false;
    }
  },

  acknowledgeSOS: async (sosId: string) => {
    const supabase = createClient();

    try {
      const { error } = await supabase
        .from("complice_sos_requests")
        .update({ acknowledged_at: new Date().toISOString() })
        .eq("id", sosId);

      if (error) throw error;

      set((state) => ({
        sosRequests: state.sosRequests.map((sos) =>
          sos.id === sosId
            ? { ...sos, acknowledged_at: new Date().toISOString() }
            : sos
        ),
        hasUnreadSOS: false,
        uiState: "active",
      }));
    } catch (error) {
      console.error("Failed to acknowledge SOS:", error);
    }
  },

  fetchSOSRequests: async () => {
    const supabase = createClient();
    const { duo } = get();

    if (!duo) return;

    try {
      // Limiter à 4 semaines
      const fourWeeksAgo = new Date();
      fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

      const { data, error } = await supabase
        .from("complice_sos_requests")
        .select("*")
        .eq("duo_id", duo.id)
        .gte("created_at", fourWeeksAgo.toISOString())
        .order("created_at", { ascending: false });

      if (error) throw error;

      set({ sosRequests: (data || []) as CompliceSOSRequest[] });
    } catch (error) {
      console.error("Failed to fetch SOS requests:", error);
    }
  },

  checkCanSendSOS: async () => {
    const supabase = createClient();
    const { duo } = get();

    if (!duo) return;

    try {
      const { data, error } = await supabase.rpc("can_send_complice_sos", {
        p_duo_id: duo.id,
      });

      if (!error) {
        set({ canSendSOS: data as boolean });
      }
    } catch (error) {
      console.error("Failed to check SOS cooldown:", error);
    }
  },

  // === STATS ===

  fetchWeeklyRecaps: async () => {
    const supabase = createClient();
    const { duo } = get();

    if (!duo) return;

    try {
      const { data, error } = await supabase
        .from("complice_weekly_stats")
        .select("*")
        .eq("duo_id", duo.id)
        .order("week_start", { ascending: false })
        .limit(12); // 3 mois d'historique

      if (error) throw error;

      set({ weeklyRecaps: (data || []) as CompliceWeeklyStats[] });
    } catch (error) {
      console.error("Failed to fetch weekly recaps:", error);
    }
  },

  calculateCurrentStats: () => {
    const { entries, partnerPresence, duo } = get();

    if (!duo) return;

    const stats = calculateCurrentWeekStats(
      entries,
      partnerPresence,
      duo.week_start_day
    );

    set({ currentWeekStats: stats });
  },

  // === PRÉFÉRENCES ===

  fetchNotificationPrefs: async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("complice_notification_preferences")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") throw error;

      set({ notificationPrefs: data as CompliceNotificationPreferences | null });
    } catch (error) {
      console.error("Failed to fetch notification prefs:", error);
    }
  },

  updateNotificationPrefs: async (prefs) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("complice_notification_preferences")
        .upsert(
          {
            user_id: user.id,
            ...prefs,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        )
        .select()
        .single();

      if (error) throw error;

      set({ notificationPrefs: data as CompliceNotificationPreferences });
    } catch (error) {
      console.error("Failed to update notification prefs:", error);
    }
  },
}));

// Selectors optimisés
export const useCompliceDuo = () => useCompliceStore((state) => state.duo);
export const useCompliceUIState = () => useCompliceStore((state) => state.uiState);
export const useCompliceLoading = () => useCompliceStore((state) => state.loading);

export const useCompliceData = () =>
  useCompliceStore(
    useShallow((state) => ({
      duo: state.duo,
      uiState: state.uiState,
      loading: state.loading,
      error: state.error,
      partnerInfo: state.partnerInfo,
      currentWeekStats: state.currentWeekStats,
      hasUnreadSOS: state.hasUnreadSOS,
    }))
  );

export const useCompliceActions = () =>
  useCompliceStore(
    useShallow((state) => ({
      initialize: state.initialize,
      createDuo: state.createDuo,
      joinDuo: state.joinDuo,
      leaveDuo: state.leaveDuo,
      saveEntry: state.saveEntry,
      setDraft: state.setDraft,
      startWriting: state.startWriting,
      sendSOS: state.sendSOS,
      acknowledgeSOS: state.acknowledgeSOS,
      subscribeToPresence: state.subscribeToPresence,
    }))
  );

export const useCompliceEditor = () =>
  useCompliceStore(
    useShallow((state) => ({
      currentEntry: state.currentEntry,
      draftContent: state.draftContent,
      draftMood: state.draftMood,
      isSaving: state.isSaving,
      lastSavedAt: state.lastSavedAt,
      setDraft: state.setDraft,
      saveEntry: state.saveEntry,
      startWriting: state.startWriting,
      fetchEntryByDate: state.fetchEntryByDate,
    }))
  );

