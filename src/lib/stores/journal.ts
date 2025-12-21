import React from "react";
import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { JournalEntry, MomentumData, UserActivityState, UserActivityCriteria } from "@/lib/types";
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
  
  // Momentum & Activity
  getMomentum: () => MomentumData;
  getStreak: () => { current: number; longest: number };
  getUserActivityState: () => UserActivityState;
  getActivityCriteria: () => UserActivityCriteria;
  getLastEntry: () => JournalEntry | null;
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

  // Calculer l'élan d'écriture (momentum)
  getMomentum: (): MomentumData => {
    const entries = get().entries;
    const now = new Date();
    
    if (entries.length === 0) {
      return {
        score: 0,
        daysWrittenThisWeek: 0,
        streak: 0,
        trend: "stable",
        lastWrittenAt: null,
      };
    }

    // Dernière entrée
    const lastEntry = entries[0];
    const lastWrittenAt = lastEntry?.created_at || null;

    // Jours écrits cette semaine (lundi = début)
    const startOfWeek = new Date(now);
    const dayOfWeek = startOfWeek.getDay();
    const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    startOfWeek.setDate(startOfWeek.getDate() - diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const thisWeekEntries = entries.filter((e) => new Date(e.created_at) >= startOfWeek);
    const daysThisWeek = new Set(
      thisWeekEntries.map((e) => new Date(e.created_at).toDateString())
    );
    const daysWrittenThisWeek = daysThisWeek.size;

    // Semaine précédente pour comparaison
    const startOfLastWeek = new Date(startOfWeek);
    startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
    const lastWeekEntries = entries.filter(
      (e) => {
        const date = new Date(e.created_at);
        return date >= startOfLastWeek && date < startOfWeek;
      }
    );
    const daysLastWeek = new Set(
      lastWeekEntries.map((e) => new Date(e.created_at).toDateString())
    );

    // Tendance
    let trend: "up" | "stable" | "down" = "stable";
    if (daysWrittenThisWeek > daysLastWeek.size) trend = "up";
    if (daysWrittenThisWeek < daysLastWeek.size) trend = "down";

    // Streak
    const { current: streak } = get().getStreak();

    // Score composite (0-100)
    // 40% : jours écrits cette semaine (max 7 jours = 100%)
    // 30% : régularité (streak / 7)
    // 30% : activité récente (décroissance exponentielle depuis dernière entrée)
    
    const weekScore = (daysWrittenThisWeek / 7) * 40;
    const streakScore = Math.min(streak / 7, 1) * 30;
    
    let recencyScore = 0;
    if (lastWrittenAt) {
      const hoursSinceLast = (now.getTime() - new Date(lastWrittenAt).getTime()) / (1000 * 60 * 60);
      // Score max si < 24h, décroît exponentiellement
      recencyScore = Math.max(0, 30 * Math.exp(-hoursSinceLast / 48));
    }

    const score = Math.round(weekScore + streakScore + recencyScore);

    return {
      score: Math.min(100, score),
      daysWrittenThisWeek,
      streak,
      trend,
      lastWrittenAt,
    };
  },

  // Calculer le streak (jours consécutifs d'écriture)
  getStreak: () => {
    const entries = get().entries;
    
    if (entries.length === 0) {
      return { current: 0, longest: 0 };
    }

    // Créer un Set des dates où l'utilisateur a écrit
    const writtenDates = new Set<string>();
    entries.forEach((e) => {
      const date = new Date(e.created_at);
      writtenDates.add(date.toDateString());
    });

    // Calculer le streak actuel
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Vérifier si aujourd'hui ou hier a une entrée (permet de ne pas casser le streak si pas encore écrit aujourd'hui)
    const todayStr = today.toDateString();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    let checkDate = writtenDates.has(todayStr) ? today : (writtenDates.has(yesterdayStr) ? yesterday : null);

    if (checkDate) {
      while (writtenDates.has(checkDate.toDateString())) {
        currentStreak++;
        checkDate = new Date(checkDate);
        checkDate.setDate(checkDate.getDate() - 1);
      }
    }

    // Calculer le streak le plus long (simplifié - parcours chronologique)
    let longestStreak = currentStreak;
    let tempStreak = 0;
    const sortedDates = Array.from(writtenDates).map(d => new Date(d)).sort((a, b) => a.getTime() - b.getTime());
    
    for (let i = 0; i < sortedDates.length; i++) {
      if (i === 0) {
        tempStreak = 1;
      } else {
        const diff = (sortedDates[i].getTime() - sortedDates[i - 1].getTime()) / (1000 * 60 * 60 * 24);
        if (diff === 1) {
          tempStreak++;
        } else {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
        }
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    return { current: currentStreak, longest: longestStreak };
  },

  // Déterminer l'état d'activité de l'utilisateur
  getUserActivityState: (): UserActivityState => {
    const criteria = get().getActivityCriteria();
    
    // Nouveau : 0 entrées
    if (criteria.totalEntries === 0) {
      return "new";
    }
    
    // Inactif : plus de 7 jours sans écrire
    if (criteria.daysSinceLastEntry !== null && criteria.daysSinceLastEntry > 7) {
      return "inactive";
    }
    
    // Actif : a écrit récemment
    return "active";
  },

  // Obtenir les critères d'activité
  getActivityCriteria: (): UserActivityCriteria => {
    const entries = get().entries;
    const totalEntries = entries.length;
    
    if (totalEntries === 0) {
      return {
        totalEntries: 0,
        daysSinceLastEntry: null,
        entriesThisWeek: 0,
      };
    }

    // Jours depuis la dernière entrée
    const lastEntry = entries[0];
    const daysSinceLastEntry = Math.floor(
      (Date.now() - new Date(lastEntry.created_at).getTime()) / (1000 * 60 * 60 * 24)
    );

    // Entrées cette semaine
    const startOfWeek = new Date();
    const dayOfWeek = startOfWeek.getDay();
    const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    startOfWeek.setDate(startOfWeek.getDate() - diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const entriesThisWeek = entries.filter(
      (e) => new Date(e.created_at) >= startOfWeek
    ).length;

    return {
      totalEntries,
      daysSinceLastEntry,
      entriesThisWeek,
    };
  },

  // Obtenir la dernière entrée
  getLastEntry: () => {
    const entries = get().entries;
    return entries.length > 0 ? entries[0] : null;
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

// Hook pour le momentum
export const useMomentum = () => useJournalStore((state) => state.getMomentum());

// Hook pour le streak
export const useStreak = () => useJournalStore((state) => state.getStreak());

// Hook pour l'état d'activité
export const useUserActivityState = () => useJournalStore((state) => state.getUserActivityState());

// Hook pour la dernière entrée
export const useLastEntry = () => useJournalStore((state) => state.getLastEntry());

// Hook combiné pour le dashboard
// Note: On récupère les données brutes et on calcule les valeurs dérivées avec useMemo
// pour éviter une boucle infinie (les fonctions dans le sélecteur créaient de nouveaux objets)
export const useDashboardData = () => {
  const entries = useJournalStore((state) => state.entries);
  const loading = useJournalStore((state) => state.loading);
  
  const getMomentum = useJournalStore((state) => state.getMomentum);
  const getStreak = useJournalStore((state) => state.getStreak);
  const getUserActivityState = useJournalStore((state) => state.getUserActivityState);
  const getLastEntry = useJournalStore((state) => state.getLastEntry);
  const getStats = useJournalStore((state) => state.getStats);
  
  const momentum = React.useMemo(() => getMomentum(), [getMomentum, entries]);
  const streak = React.useMemo(() => getStreak(), [getStreak, entries]);
  const activityState = React.useMemo(() => getUserActivityState(), [getUserActivityState, entries]);
  const lastEntry = React.useMemo(() => getLastEntry(), [getLastEntry, entries]);
  const stats = React.useMemo(() => getStats(), [getStats, entries]);
  
  return {
    entries,
    loading,
    momentum,
    streak,
    activityState,
    lastEntry,
    stats,
  };
};
