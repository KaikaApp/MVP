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
import { calculateCurrentWeekStats, countWords } from "@/lib/complice/utils";
import { addDays, daysBetween, localDay, mondayOf, parseLocalDay } from "@/lib/shared/local-day";
import { fetchPublicProfiles } from "@/lib/shared/public-profiles";

// ============================================
// COMPLICE STORE
// Même modèle que le mobile (complice_repository.dart) : duos, duo_members,
// duo_entries (+ mood), duo_signals, RPC create_duo / join_duo.
// Plus de chiffrement dans le navigateur : la RLS de duo_entries ne révèle
// l'entrée du complice qu'une fois que l'on a soi-même écrit ce jour-là.
// ============================================

interface DuoEntryRow {
  id: string;
  duo_id: string;
  owner_id: string;
  day: string;
  content: string;
  mood: string | null;
  created_at: string;
  updated_at: string;
}

interface DuoSignalRow {
  id: string;
  duo_id: string;
  sender_id: string;
  kind: "sos" | "thinking_of_you";
  message: string | null;
  created_at: string;
}

const ENTRY_COLUMNS = "id, duo_id, owner_id, day, content, mood, created_at, updated_at";
const SIGNAL_COLUMNS = "id, duo_id, sender_id, kind, message, created_at";
/** Limite du trigger duo_signal_guard_and_notify. */
const SIGNALS_PER_DAY = 3;
const ACK_STORAGE_KEY = "kaika_complice_acknowledged_signals";
const HISTORY_DAYS = 120;

function toEntry(row: DuoEntryRow): CompliceEntry {
  return {
    id: row.id,
    duo_id: row.duo_id,
    user_id: row.owner_id,
    date: row.day,
    content: row.content,
    mood: row.mood ?? undefined,
    word_count: countWords(row.content),
    writing_duration_seconds: 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/** Signaux déjà lus sur cet appareil (duo_signals n'a pas d'état « lu »). */
function readAcknowledged(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(ACK_STORAGE_KEY) || "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

function writeAcknowledged(value: Record<string, string>) {
  try {
    localStorage.setItem(ACK_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Stockage indisponible (navigation privée) : sans conséquence.
  }
}

function errorText(error: unknown, fallback: string): string {
  const e = (error ?? {}) as { message?: string; code?: string };
  const blob = `${e.code ?? ""} ${e.message ?? ""}`;
  // duo_members_one_duo_per_user : index unique (migration 20261217100300)
  // qui arrête deux create_duo / join_duo simultanés.
  if (blob.includes("already_in_duo") || blob.includes("duo_members_one_duo_per_user")) {
    return "Tu fais déjà partie d'un duo.";
  }
  if (blob.includes("invalid_code")) return "Ce code ne correspond à aucun duo.";
  if (blob.includes("duo_full")) return "Ce duo est déjà complet.";
  if (blob.includes("duo_signal_rate_limited") || e.code === "P0020") {
    return "Tu as déjà envoyé plusieurs signaux aujourd'hui.";
  }
  return fallback;
}

interface CompliceState {
  // État principal
  duo: CompliceDuo | null;
  /** Utilisateur connecté (sert à savoir s'il est user1 ou user2 du duo) */
  currentUserId: string | null;
  uiState: CompliceUIState;
  loading: boolean;
  error: string | null;

  /** Mes entrées (historique, export). */
  entries: CompliceEntryDecrypted[];
  /** Entrées du complice que la RLS m'a déjà révélées. */
  partnerEntries: CompliceEntry[];
  currentEntry: CompliceEntryDecrypted | null;

  // Présence partenaire (jours d'écriture, sans contenu)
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
  /** Mon entrée et celle du complice (si révélée) pour un jour donné. */
  fetchDay: (date: string) => Promise<{ mine: CompliceEntry | null; partner: CompliceEntry | null; partnerWrote: boolean }>;
  saveEntry: (payload: CreateEntryPayload) => Promise<boolean>;
  setDraft: (content: string, mood?: string | null) => void;
  startWriting: () => void;

  // Actions - Présence
  fetchPartnerPresence: () => Promise<void>;
  subscribeToPresence: () => () => void;

  // Actions - SOS
  sendSOS: (message?: string) => Promise<boolean>;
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

const INITIAL = {
  duo: null,
  uiState: "loading" as CompliceUIState,
  loading: true,
  error: null,
  entries: [],
  partnerEntries: [],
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
};

export const useCompliceStore = create<CompliceState>((set, get) => ({
  ...INITIAL,
  currentUserId: null,

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setUIState: (uiState) => set({ uiState }),

  initialize: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        set({ currentUserId: null, uiState: "no_duo", loading: false });
        return;
      }
      set({ currentUserId: user.id });
      await get().refreshDuo();

      const { duo } = get();
      if (duo?.status === "active") {
        await Promise.all([
          get().fetchEntries(),
          get().fetchPartnerPresence(),
          get().fetchSOSRequests(),
          get().checkCanSendSOS(),
        ]);
        get().calculateCurrentStats();
      }
      set({ loading: false });
    } catch (error) {
      console.error("Complice: initialisation impossible", error);
      set({ loading: false, error: "Impossible de charger l'espace Complice.", uiState: "no_duo" });
    }
  },

  reset: () => set({ ...INITIAL, loading: false, uiState: "no_duo" }),

  refreshDuo: async () => {
    const supabase = createClient();
    const userId = get().currentUserId;
    if (!userId) return;

    const { data: membership } = await supabase
      .from("duo_members")
      .select("duo_id")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle();

    if (!membership) {
      set({ duo: null, uiState: "no_duo" });
      return;
    }

    const [duoRes, membersRes] = await Promise.all([
      supabase
        .from("duos")
        .select("id, invite_code, created_by, created_at")
        .eq("id", membership.duo_id)
        .single(),
      supabase
        .from("duo_members")
        .select("user_id, joined_at")
        .eq("duo_id", membership.duo_id)
        .order("joined_at", { ascending: true }),
    ]);

    const duoRow = duoRes.data as { id: string; invite_code: string | null; created_by: string | null; created_at: string } | null;
    if (!duoRow) {
      set({ duo: null, uiState: "no_duo" });
      return;
    }
    const members = (membersRes.data ?? []) as { user_id: string; joined_at: string }[];
    const partner = members.find((m) => m.user_id !== userId) ?? null;
    const creator = duoRow.created_by ?? members[0]?.user_id ?? userId;
    const other = members.find((m) => m.user_id !== creator)?.user_id ?? null;

    let partnerName: string | null = null;
    if (partner) {
      const profiles = await fetchPublicProfiles(supabase, [partner.user_id]);
      partnerName = profiles.get(partner.user_id)?.firstName ?? null;
    }

    const duo: CompliceDuo = {
      id: duoRow.id,
      code: duoRow.invite_code,
      user1_id: creator,
      user2_id: other,
      status: partner ? "active" : "pending",
      week_start_day: 1,
      created_at: duoRow.created_at,
      activated_at: partner?.joined_at ?? null,
      partnerName,
    };

    const previous = get().uiState;
    set({
      duo,
      uiState: duo.status === "active" ? (previous === "sos_received" ? previous : "active") : "pending",
    });
  },

  createDuo: async () => {
    set({ loading: true, error: null });
    const { data, error } = await createClient().rpc("create_duo");
    if (error) {
      set({ loading: false, error: errorText(error, "Impossible de créer le duo.") });
      return null;
    }
    const row = (Array.isArray(data) ? data[0] : data) as { duo_id: string; invite_code: string } | null;
    await get().refreshDuo();
    set({ loading: false });
    return row?.invite_code ?? get().duo?.code ?? null;
  },

  joinDuo: async (code) => {
    set({ loading: true, error: null });
    const { error } = await createClient().rpc("join_duo", { p_code: code.trim().toUpperCase() });
    if (error) {
      set({ loading: false, error: errorText(error, "Impossible de rejoindre ce duo.") });
      return false;
    }
    await get().initialize();
    return true;
  },

  leaveDuo: async () => {
    const userId = get().currentUserId;
    if (!userId) return false;
    set({ loading: true });
    const { error } = await createClient().from("duo_members").delete().eq("user_id", userId);
    if (error) {
      set({ loading: false, error: "Impossible de quitter le duo." });
      return false;
    }
    set({ ...INITIAL, loading: false, uiState: "no_duo" });
    return true;
  },

  fetchEntries: async () => {
    const { duo, currentUserId } = get();
    if (!duo || !currentUserId) return;
    const since = addDays(localDay(), -HISTORY_DAYS);
    // La RLS renvoie mes entrées et, pour les jours où j'ai écrit, celles
    // de mon complice.
    const { data, error } = await createClient()
      .from("duo_entries")
      .select(ENTRY_COLUMNS)
      .eq("duo_id", duo.id)
      .gte("day", since)
      .order("day", { ascending: false });
    if (error) {
      set({ error: "Impossible de charger les écrits." });
      return;
    }
    const all = ((data ?? []) as DuoEntryRow[]).map(toEntry).filter((e) => e.content.trim().length > 0);
    const entries = all.filter((e) => e.user_id === currentUserId);
    const partnerEntries = all.filter((e) => e.user_id !== currentUserId);
    const today = localDay();
    const todayEntry = entries.find((e) => e.date === today) ?? null;
    set({
      entries,
      partnerEntries,
      currentEntry: todayEntry,
      draftContent: get().draftContent || todayEntry?.content || "",
      draftMood: get().draftMood ?? todayEntry?.mood ?? null,
    });
  },

  fetchEntryByDate: async (date) => {
    const result = await get().fetchDay(date);
    if (date === localDay()) {
      set({
        currentEntry: result.mine,
        draftContent: result.mine?.content ?? "",
        draftMood: result.mine?.mood ?? null,
      });
    }
    return result.mine;
  },

  fetchDay: async (date) => {
    const { duo, currentUserId } = get();
    if (!duo || !currentUserId) return { mine: null, partner: null, partnerWrote: false };
    const supabase = createClient();
    const [entriesRes, daysRes] = await Promise.all([
      supabase.from("duo_entries").select(ENTRY_COLUMNS).eq("duo_id", duo.id).eq("day", date),
      supabase.rpc("duo_partner_days", { p_from: date, p_to: date }),
    ]);
    const rows = ((entriesRes.data ?? []) as DuoEntryRow[]).map(toEntry);
    const mine = rows.find((r) => r.user_id === currentUserId) ?? null;
    const partner = rows.find((r) => r.user_id !== currentUserId && r.content.trim()) ?? null;
    const partnerWrote = Array.isArray(daysRes.data) && (daysRes.data as string[]).length > 0;
    return { mine, partner, partnerWrote };
  },

  saveEntry: async (payload) => {
    const { duo, currentUserId } = get();
    if (!duo || !currentUserId) return false;
    set({ isSaving: true });
    const today = localDay();
    const { data, error } = await createClient()
      .from("duo_entries")
      .upsert(
        {
          duo_id: duo.id,
          owner_id: currentUserId,
          day: today,
          content: payload.content,
          mood: payload.mood ?? null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "duo_id,owner_id,day" }
      )
      .select(ENTRY_COLUMNS)
      .single();
    if (error || !data) {
      set({ isSaving: false, error: "Impossible d'enregistrer ton écrit." });
      return false;
    }
    const entry = toEntry(data as DuoEntryRow);
    set({
      isSaving: false,
      lastSavedAt: new Date(),
      currentEntry: entry,
      entries: [entry, ...get().entries.filter((e) => e.date !== today)],
    });
    get().calculateCurrentStats();
    // Le texte du complice devient lisible dès que j'ai écrit.
    void get().fetchEntries();
    return true;
  },

  setDraft: (content, mood) => {
    set({ draftContent: content, ...(mood !== undefined ? { draftMood: mood } : {}) });
  },

  startWriting: () => {
    if (!get().writingStartTime) set({ writingStartTime: Date.now() });
  },

  fetchPartnerPresence: async () => {
    const { duo } = get();
    if (!duo || duo.status !== "active") return;
    const today = localDay();
    const { data } = await createClient().rpc("duo_partner_days", {
      p_from: addDays(today, -HISTORY_DAYS),
      p_to: today,
    });
    const days = ((data ?? []) as string[]).sort();
    const last = days.length ? days[days.length - 1] : null;
    set({
      partnerPresence: days.map((date) => ({ date, has_written: true })),
      partnerInfo: {
        hasWrittenToday: last === today,
        lastWrittenDate: last,
        daysSinceLastWrite: last ? daysBetween(last, today) : null,
      },
    });
  },

  subscribeToPresence: () => {
    const { duo } = get();
    if (!duo) return () => {};
    const supabase = createClient();
    const channel = supabase
      .channel(`complice-${duo.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "duo_entries", filter: `duo_id=eq.${duo.id}` },
        () => {
          void get().fetchPartnerPresence().then(() => get().calculateCurrentStats());
          void get().fetchEntries();
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "duo_signals", filter: `duo_id=eq.${duo.id}` },
        () => {
          void get().fetchSOSRequests();
        }
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  },

  sendSOS: async (message) => {
    const { duo, currentUserId } = get();
    if (!duo || !currentUserId) return false;
    // Le trigger limite à 3 signaux par 24 h et envoie le push au complice.
    const { error } = await createClient()
      .from("duo_signals")
      .insert({
        duo_id: duo.id,
        sender_id: currentUserId,
        kind: "sos",
        message: message?.trim() ? message.trim().slice(0, 280) : null,
      });
    if (error) {
      set({ error: errorText(error, "Impossible d'envoyer le signal.") });
      await get().checkCanSendSOS();
      return false;
    }
    // E-mail au complice (préférence email_sos), au mieux.
    void fetch("/api/complice/sos", { method: "POST" }).catch(() => undefined);
    await Promise.all([get().fetchSOSRequests(), get().checkCanSendSOS()]);
    return true;
  },

  acknowledgeSOS: async (sosId) => {
    const acknowledged = readAcknowledged();
    acknowledged[sosId] = new Date().toISOString();
    writeAcknowledged(acknowledged);
    const sosRequests = get().sosRequests.map((s) =>
      s.id === sosId ? { ...s, acknowledged_at: acknowledged[sosId] } : s
    );
    const userId = get().currentUserId;
    const hasUnreadSOS = sosRequests.some((s) => s.sender_id !== userId && !s.acknowledged_at);
    set({
      sosRequests,
      hasUnreadSOS,
      uiState: get().uiState === "sos_received" && !hasUnreadSOS ? "active" : get().uiState,
    });
  },

  fetchSOSRequests: async () => {
    const { duo, currentUserId } = get();
    if (!duo || !currentUserId) return;
    const since = new Date(Date.now() - 7 * 86_400_000).toISOString();
    const { data } = await createClient()
      .from("duo_signals")
      .select(SIGNAL_COLUMNS)
      .eq("duo_id", duo.id)
      .gte("created_at", since)
      .order("created_at", { ascending: false });
    const acknowledged = readAcknowledged();
    const sosRequests: CompliceSOSRequest[] = ((data ?? []) as DuoSignalRow[]).map((s) => ({
      ...s,
      acknowledged_at: acknowledged[s.id] ?? null,
    }));
    const hasUnreadSOS = sosRequests.some((s) => s.sender_id !== currentUserId && !s.acknowledged_at);
    set({
      sosRequests,
      hasUnreadSOS,
      uiState: hasUnreadSOS && get().duo?.status === "active" ? "sos_received" : get().uiState === "sos_received" ? "active" : get().uiState,
    });
  },

  checkCanSendSOS: async () => {
    const { duo, currentUserId } = get();
    if (!duo || !currentUserId) return;
    const since = new Date(Date.now() - 86_400_000).toISOString();
    const { count } = await createClient()
      .from("duo_signals")
      .select("id", { count: "exact", head: true })
      .eq("duo_id", duo.id)
      .eq("sender_id", currentUserId)
      .gte("created_at", since);
    set({ canSendSOS: (count ?? 0) < SIGNALS_PER_DAY });
  },

  fetchWeeklyRecaps: async () => {
    const { duo, currentUserId } = get();
    if (!duo || !currentUserId) return;
    if (get().entries.length === 0) await get().fetchEntries();
    if (get().partnerPresence.length === 0) await get().fetchPartnerPresence();

    const { entries, partnerPresence } = get();
    const thisMonday = mondayOf();
    const firstDay = duo.activated_at ? localDay(new Date(duo.activated_at)) : localDay(new Date(duo.created_at));
    const iAmUser1 = duo.user1_id === currentUserId;

    // Semaines terminées depuis la formation du duo (12 au plus).
    const recaps: CompliceWeeklyStats[] = [];
    for (let i = 1; i <= 12; i++) {
      const weekStart = addDays(thisMonday, -7 * i);
      const weekEnd = addDays(weekStart, 6);
      if (weekEnd < firstDay) break;
      const mine = entries.filter((e) => e.date >= weekStart && e.date <= weekEnd);
      const partnerDays = partnerPresence.filter((p) => p.date >= weekStart && p.date <= weekEnd).length;
      if (mine.length === 0 && partnerDays === 0) continue;
      const myDays = new Set(mine.map((e) => e.date)).size;
      const myWords = mine.reduce((sum, e) => sum + e.word_count, 0);
      recaps.push({
        id: `${duo.id}-${weekStart}`,
        duo_id: duo.id,
        week_start: weekStart,
        week_end: weekEnd,
        user1_days_written: iAmUser1 ? myDays : partnerDays,
        user1_total_words: iAmUser1 ? myWords : 0,
        user1_total_duration: 0,
        user2_days_written: iAmUser1 ? partnerDays : myDays,
        user2_total_words: iAmUser1 ? 0 : myWords,
        user2_total_duration: 0,
        email_sent_at: null,
        created_at: parseLocalDay(weekEnd).toISOString(),
      });
    }
    set({ weeklyRecaps: recaps });
  },

  calculateCurrentStats: () => {
    const { entries, partnerPresence, duo } = get();
    if (!duo) return;
    set({ currentWeekStats: calculateCurrentWeekStats(entries, partnerPresence, duo.week_start_day) });
  },

  fetchNotificationPrefs: async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("complice_notification_preferences")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();
    set({ notificationPrefs: (data as CompliceNotificationPreferences | null) ?? null });
  },

  updateNotificationPrefs: async (prefs) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase
      .from("complice_notification_preferences")
      .upsert({ user_id: user.id, ...prefs, updated_at: new Date().toISOString() }, { onConflict: "user_id" })
      .select()
      .single();
    if (error) {
      console.error("Failed to update notification prefs:", error);
      return;
    }
    set({ notificationPrefs: data as CompliceNotificationPreferences });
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
