import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { DailyEntry } from "@/lib/types";
import { useShallow } from "zustand/react/shallow";

function mapDailyError(error: { code?: string | null; message?: string | null } | null | undefined): string {
  const code = error?.code || "";
  const message = error?.message || "Une erreur est survenue.";

  // Table manquante (Postgres) ou cache PostgREST
  if (code === "42P01" || code === "PGRST205" || message.includes("schema cache")) {
    return "La table daily_entries n'existe pas. Veuillez exécuter la migration SQL create_daily_entries_table.sql dans Supabase (puis rafraîchir le cache PostgREST si besoin).";
  }

  // RLS / permissions
  if (code === "42501") {
    return "Permission refusée. Vérifiez les politiques RLS (Row Level Security) pour daily_entries dans Supabase.";
  }

  // Conflit d'upsert : contrainte unique manquante sur (user_id, date)
  if (code === "42P10" || message.toLowerCase().includes("onconflict")) {
    return "Configuration Supabase incomplète : il faut une contrainte unique sur (user_id, date). Exécutez create_daily_entries_table.sql.";
  }

  return message;
}

interface DailyJournalState {
  entries: DailyEntry[];
  currentEntry: DailyEntry | null;
  loading: boolean;
  saving: boolean;
  error: string | null;

  // Actions
  setEntries: (entries: DailyEntry[]) => void;
  setCurrentEntry: (entry: DailyEntry | null) => void;
  setLoading: (loading: boolean) => void;
  setSaving: (saving: boolean) => void;
  setError: (error: string | null) => void;

  // CRUD Operations
  fetchEntries: () => Promise<void>;
  fetchEntriesByMonth: (year: number, month: number) => Promise<DailyEntry[]>;
  fetchEntryByDate: (date: string) => Promise<DailyEntry | null>;
  saveEntry: (date: string, content: string, mood?: string) => Promise<DailyEntry | null>;
  deleteEntry: (id: string) => Promise<boolean>;

  // Helpers
  getEntryForDate: (date: string) => DailyEntry | undefined;
  getDaysWithEntries: (year: number, month: number) => string[];
}

export const useDailyJournalStore = create<DailyJournalState>((set, get) => ({
  entries: [],
  currentEntry: null,
  loading: false,
  saving: false,
  error: null,

  setEntries: (entries) => set({ entries }),
  setCurrentEntry: (entry) => set({ currentEntry: entry }),
  setLoading: (loading) => set({ loading }),
  setSaving: (saving) => set({ saving }),
  setError: (error) => set({ error }),

  fetchEntries: async () => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { data, error } = await supabase
      .from("daily_entries")
      .select("*")
      .order("date", { ascending: false });

    if (error) {
      set({ loading: false, error: mapDailyError(error) });
      return;
    }

    set({ entries: data || [], loading: false });
  },

  fetchEntriesByMonth: async (year: number, month: number) => {
    set({ loading: true, error: null });

    const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
    const endDate = `${year}-${String(month).padStart(2, "0")}-31`;

    const supabase = createClient();
    const { data, error } = await supabase
      .from("daily_entries")
      .select("*")
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: false });

    if (error) {
      set({ loading: false, error: mapDailyError(error) });
      return [];
    }

    // Merge avec les entrées existantes
    const existingEntries = get().entries;
    const newEntries = data || [];
    const mergedEntries = [
      ...existingEntries.filter((e) => e.date < startDate || e.date > endDate),
      ...newEntries,
    ];
    set({ entries: mergedEntries, loading: false });
    return newEntries;
  },

  fetchEntryByDate: async (date: string) => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { data, error } = await supabase
      .from("daily_entries")
      .select("*")
      .eq("date", date)
      .maybeSingle();

    if (error) {
      set({ loading: false, error: mapDailyError(error) });
      return null;
    }

    set({ currentEntry: data, loading: false });
    return data;
  },

  saveEntry: async (date: string, content: string, mood?: string) => {
    set({ saving: true, error: null });

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      set({ saving: false, error: "Non authentifié" });
      return null;
    }

    // Upsert: insert ou update selon si l'entrée existe
    const { data, error } = await supabase
      .from("daily_entries")
      .upsert(
        {
          user_id: user.id,
          date,
          content,
          mood,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,date" }
      )
      .select()
      .single();

    if (error) {
      set({ saving: false, error: mapDailyError(error) });
      return null;
    }

    const entries = get().entries;
    const existingIndex = entries.findIndex((e) => e.date === date);
    if (existingIndex >= 0) {
      const newEntries = [...entries];
      newEntries[existingIndex] = data;
      set({ entries: newEntries, currentEntry: data, saving: false });
    } else {
      set({ entries: [data, ...entries], currentEntry: data, saving: false });
    }
    return data;
  },

  deleteEntry: async (id: string) => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { error } = await supabase.from("daily_entries").delete().eq("id", id);

    if (error) {
      set({ loading: false, error: mapDailyError(error) });
      return false;
    }

    const entries = get().entries.filter((e) => e.id !== id);
    set({ entries, loading: false });
    return true;
  },

  getEntryForDate: (date: string) => {
    return get().entries.find((e) => e.date === date);
  },

  getDaysWithEntries: (year: number, month: number) => {
    const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
    const endDate = `${year}-${String(month).padStart(2, "0")}-31`;
    return get()
      .entries.filter((e) => e.date >= startDate && e.date <= endDate)
      .map((e) => e.date);
  },
}));

// Selectors optimisés
export const useDailyEntries = () => useDailyJournalStore((state) => state.entries);
export const useDailyLoading = () => useDailyJournalStore((state) => state.loading);
export const useDailySaving = () => useDailyJournalStore((state) => state.saving);

export const useDailyJournalData = () =>
  useDailyJournalStore(
    useShallow((state) => ({
      entries: state.entries,
      currentEntry: state.currentEntry,
      loading: state.loading,
      saving: state.saving,
      error: state.error,
    }))
  );

export const useDailyJournalActions = () =>
  useDailyJournalStore(
    useShallow((state) => ({
      fetchEntries: state.fetchEntries,
      fetchEntriesByMonth: state.fetchEntriesByMonth,
      fetchEntryByDate: state.fetchEntryByDate,
      saveEntry: state.saveEntry,
      deleteEntry: state.deleteEntry,
      getEntryForDate: state.getEntryForDate,
      getDaysWithEntries: state.getDaysWithEntries,
    }))
  );



