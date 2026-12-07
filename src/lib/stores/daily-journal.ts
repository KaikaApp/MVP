"use client";

/**
 * Journal quotidien : une note par jour (`notes.journal_date`, `yyyy-MM-dd`),
 * comme sur le mobile. Remplace l'ancienne table `daily_entries`.
 *
 * Le calendrier travaille sur une vue légère (`DailyEntry`) ; la page d'un
 * jour lit et écrit directement la note complète (voir `daily/[date]`).
 */
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import type { DailyEntry } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { useNotesStore } from "@/lib/stores/notes";
import type { Note } from "@/lib/notes/model";
import { fetchJournalNote, fetchNote, trashJournalNote } from "@/lib/notes/repository";

function toEntry(note: Note): DailyEntry {
  return {
    id: note.id,
    user_id: note.ownerId,
    date: note.journalDate ?? "",
    content: note.content,
    mood: note.emotion ?? undefined,
    created_at: note.createdAt,
    updated_at: note.updatedAt,
  };
}

function journalEntries(notes: Note[]): DailyEntry[] {
  return notes
    .filter((n) => !!n.journalDate && !n.deletedAt)
    .map(toEntry)
    .sort((a, b) => b.date.localeCompare(a.date));
}

interface DailyJournalState {
  entries: DailyEntry[];
  currentEntry: DailyEntry | null;
  loading: boolean;
  saving: boolean;
  error: string | null;

  setEntries: (entries: DailyEntry[]) => void;
  setCurrentEntry: (entry: DailyEntry | null) => void;
  setLoading: (loading: boolean) => void;
  setSaving: (saving: boolean) => void;
  setError: (error: string | null) => void;

  fetchEntries: () => Promise<void>;
  fetchEntriesByMonth: (year: number, month: number) => Promise<DailyEntry[]>;
  fetchEntryByDate: (date: string) => Promise<DailyEntry | null>;
  /** Met la note du jour à la corbeille en libérant le jour. */
  deleteEntry: (id: string) => Promise<boolean>;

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
    const notes = await useNotesStore.getState().fetchAll(true);
    set({ entries: journalEntries(notes), loading: false, error: useNotesStore.getState().error });
  },

  fetchEntriesByMonth: async (year, month) => {
    // Toutes les notes sont déjà en mémoire : le mois se filtre localement.
    if (!useNotesStore.getState().loaded) await get().fetchEntries();
    else set({ entries: journalEntries(useNotesStore.getState().notes) });
    const prefix = `${year}-${String(month).padStart(2, "0")}-`;
    return get().entries.filter((e) => e.date.startsWith(prefix));
  },

  fetchEntryByDate: async (date) => {
    set({ loading: true, error: null });
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        set({ loading: false, error: "Non authentifié" });
        return null;
      }
      const note = await fetchJournalNote(supabase, data.user.id, date);
      const entry = note ? toEntry(note) : null;
      set({ currentEntry: entry, loading: false });
      return entry;
    } catch (e) {
      set({ loading: false, error: e instanceof Error ? e.message : "Chargement impossible" });
      return null;
    }
  },

  deleteEntry: async (id) => {
    set({ loading: true, error: null });
    try {
      const supabase = createClient();
      const note = useNotesStore.getState().notes.find((n) => n.id === id);
      const current = note ?? (await fetchNote(supabase, id));
      if (!current) throw new Error("Entrée introuvable");
      await trashJournalNote(supabase, current);
      await useNotesStore.getState().fetchAll(true);
      set({
        entries: journalEntries(useNotesStore.getState().notes),
        currentEntry: get().currentEntry?.id === id ? null : get().currentEntry,
        loading: false,
      });
      return true;
    } catch (e) {
      set({ loading: false, error: e instanceof Error ? e.message : "Suppression impossible" });
      return false;
    }
  },

  getEntryForDate: (date) => get().entries.find((e) => e.date === date),

  getDaysWithEntries: (year, month) => {
    const prefix = `${year}-${String(month).padStart(2, "0")}-`;
    return get()
      .entries.filter((e) => e.date.startsWith(prefix))
      .map((e) => e.date);
  },
}));

/** Les notes du jour suivent le store des notes (écritures depuis n'importe quel écran). */
useNotesStore.subscribe((state, previous) => {
  if (state.notes === previous.notes) return;
  useDailyJournalStore.setState({ entries: journalEntries(state.notes) });
});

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
      deleteEntry: state.deleteEntry,
      getEntryForDate: state.getEntryForDate,
      getDaysWithEntries: state.getDaysWithEntries,
    }))
  );
