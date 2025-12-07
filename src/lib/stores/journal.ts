import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { JournalEntry } from "@/lib/types";
import { useShallow } from "zustand/react/shallow";

interface JournalState {
  entries: JournalEntry[];
  currentEntry: JournalEntry | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  setEntries: (entries: JournalEntry[]) => void;
  setCurrentEntry: (entry: JournalEntry | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // CRUD Operations
  fetchEntries: () => Promise<void>;
  fetchEntry: (id: string) => Promise<JournalEntry | null>;
  createEntry: (entry: Omit<JournalEntry, "id" | "user_id" | "created_at" | "updated_at">) => Promise<JournalEntry | null>;
  updateEntry: (id: string, entry: Partial<JournalEntry>) => Promise<JournalEntry | null>;
  deleteEntry: (id: string) => Promise<boolean>;
  
  // Stats
  getStats: () => { totalEntries: number; mostFrequentMood: string | null };
}

export const useJournalStore = create<JournalState>((set, get) => ({
  entries: [],
  currentEntry: null,
  loading: false,
  error: null,

  setEntries: (entries) => set({ entries }),
  setCurrentEntry: (entry) => set({ currentEntry: entry }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  fetchEntries: async () => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { data, error } = await supabase
      .from("journal_entries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      set({ loading: false, error: error.message });
      return;
    }

    set({ entries: data || [], loading: false });
  },

  fetchEntry: async (id) => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { data, error } = await supabase
      .from("journal_entries")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      set({ loading: false, error: error.message });
      return null;
    }

    set({ currentEntry: data, loading: false });
    return data;
  },

  createEntry: async (entry) => {
    set({ loading: true, error: null });

    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        const errorMsg = "Non authentifié. Veuillez vous reconnecter.";
        console.error("[Journal Store] Erreur d'authentification:", authError);
        set({ loading: false, error: errorMsg });
        return null;
      }

      console.log("[Journal Store] Création d'une entrée pour l'utilisateur:", user.id);
      console.log("[Journal Store] Données de l'entrée:", { 
        title: entry.title, 
        contentLength: entry.content?.length, 
        mood: entry.mood 
      });

      const { data, error } = await supabase
        .from("journal_entries")
        .insert({
          ...entry,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) {
        console.error("[Journal Store] Erreur lors de l'insertion:", error);
        console.error("[Journal Store] Code d'erreur:", error.code);
        console.error("[Journal Store] Détails:", error.details);
        console.error("[Journal Store] Message:", error.message);
        
        // Messages d'erreur plus explicites
        let errorMessage = "Une erreur est survenue lors de l'enregistrement.";
        if (error.code === "42P01") {
          errorMessage = "La table journal_entries n'existe pas. Veuillez exécuter la migration SQL.";
        } else if (error.code === "42501") {
          errorMessage = "Permission refusée. Vérifiez les politiques RLS dans Supabase.";
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        set({ loading: false, error: errorMessage });
        return null;
      }

      if (!data) {
        console.error("[Journal Store] Aucune donnée retournée après l'insertion");
        set({ loading: false, error: "L'entrée a été créée mais aucune donnée n'a été retournée." });
        return null;
      }

      console.log("[Journal Store] Entrée créée avec succès:", data.id);
      const entries = get().entries;
      set({ entries: [data, ...entries], loading: false });
      return data;
    } catch (unexpectedError: unknown) {
      console.error("[Journal Store] Erreur inattendue lors de la création:", unexpectedError);
      const errorMessage = unexpectedError instanceof Error 
        ? unexpectedError.message 
        : "Une erreur inattendue est survenue lors de la création de l'entrée.";
      set({ loading: false, error: errorMessage });
      return null;
    }
  },

  updateEntry: async (id, entry) => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { data, error } = await supabase
      .from("journal_entries")
      .update({
        ...entry,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      set({ loading: false, error: error.message });
      return null;
    }

    const entries = get().entries.map((e) => (e.id === id ? data : e));
    set({ entries, currentEntry: data, loading: false });
    return data;
  },

  deleteEntry: async (id) => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { error } = await supabase
      .from("journal_entries")
      .delete()
      .eq("id", id);

    if (error) {
      set({ loading: false, error: error.message });
      return false;
    }

    const entries = get().entries.filter((e) => e.id !== id);
    set({ entries, loading: false });
    return true;
  },

  getStats: () => {
    const entries = get().entries;
    const totalEntries = entries.length;
    
    if (totalEntries === 0) {
      return { totalEntries: 0, mostFrequentMood: null };
    }

    const moodCounts: Record<string, number> = {};
    entries.forEach((entry) => {
      if (entry.mood) {
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
      }
    });

    const mostFrequentMood = Object.entries(moodCounts).reduce(
      (max, [mood, count]) => (count > max.count ? { mood, count } : max),
      { mood: "", count: 0 }
    ).mood || null;

    return { totalEntries, mostFrequentMood };
  },
}));

// Selectors optimisés pour éviter les re-renders inutiles
export const useJournalEntries = () => useJournalStore((state) => state.entries);
export const useJournalLoading = () => useJournalStore((state) => state.loading);
export const useJournalError = () => useJournalStore((state) => state.error);

// Hook personnalisé pour utiliser plusieurs valeurs du store sans re-renders
export const useJournalData = () => useJournalStore(
  useShallow((state) => ({
    entries: state.entries,
    loading: state.loading,
    error: state.error,
  }))
);

// Hook pour les actions (ne change jamais, pas de re-render)
export const useJournalActions = () => useJournalStore(
  useShallow((state) => ({
    fetchEntries: state.fetchEntries,
    fetchEntry: state.fetchEntry,
    createEntry: state.createEntry,
    updateEntry: state.updateEntry,
    deleteEntry: state.deleteEntry,
    getStats: state.getStats,
  }))
);
