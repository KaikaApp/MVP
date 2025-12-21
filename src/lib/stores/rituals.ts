import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { WritingRitual, UserRitualHistory, RitualCategory, RitualType } from "@/lib/types";
import { useShallow } from "zustand/react/shallow";

interface RitualsState {
  // État
  rituals: WritingRitual[];
  dailyRitual: WritingRitual | null;
  writingIdeas: WritingRitual[];
  history: UserRitualHistory[];
  loading: boolean;
  error: string | null;

  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Fetch
  fetchRituals: () => Promise<void>;
  fetchDailyRitual: (userId?: string) => Promise<WritingRitual | null>;
  fetchWritingIdeas: (count?: number, userId?: string) => Promise<WritingRitual[]>;
  fetchHistory: () => Promise<void>;

  // Tracking
  markRitualUsed: (ritualId: string, completed?: boolean, journalEntryId?: string) => Promise<void>;
  rateRitual: (historyId: string, rating: 1 | 2 | 3 | 4 | 5) => Promise<void>;

  // Helpers
  getRitualsByCategory: (category: RitualCategory) => WritingRitual[];
  getRitualsByType: (type: RitualType) => WritingRitual[];
  getUnusedRituals: (userId: string) => Promise<WritingRitual[]>;
}

export const useRitualsStore = create<RitualsState>((set, get) => ({
  rituals: [],
  dailyRitual: null,
  writingIdeas: [],
  history: [],
  loading: false,
  error: null,

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  // Récupérer tous les rituels actifs
  fetchRituals: async () => {
    set({ loading: true, error: null });

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("writing_rituals")
        .select("*")
        .eq("is_active", true)
        .order("usage_count", { ascending: true });

      if (error) {
        // Ignorer silencieusement si la table n'existe pas (migration non exécutée)
        if (error.code === "42P01" || error.message?.includes("does not exist")) {
          console.info("[Rituals Store] Table writing_rituals non disponible - migration requise");
          set({ rituals: [], loading: false, error: null });
          return;
        }
        console.error("[Rituals Store] Erreur lors du fetch:", error);
        set({ loading: false, error: error.message });
        return;
      }

      set({ rituals: data || [], loading: false });
    } catch (err) {
      // Gérer les erreurs inattendues silencieusement
      console.info("[Rituals Store] Rituels non disponibles");
      set({ rituals: [], loading: false, error: null });
    }
  },

  // Récupérer le rituel du jour (personnalisé)
  fetchDailyRitual: async (userId?: string) => {
    const rituals = get().rituals;

    // Si pas de rituels chargés, les charger d'abord
    if (rituals.length === 0) {
      await get().fetchRituals();
    }

    const allRituals = get().rituals;
    if (allRituals.length === 0) {
      return null;
    }

    // Obtenir l'historique de l'utilisateur pour éviter les répétitions
    let usedRitualIds: string[] = [];
    if (userId) {
      try {
        const supabase = createClient();
        const { data: history } = await supabase
          .from("user_ritual_history")
          .select("ritual_id")
          .eq("user_id", userId)
          .gte("used_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

        usedRitualIds = history?.map((h) => h.ritual_id) || [];
      } catch {
        // Ignorer si la table n'existe pas
        usedRitualIds = [];
      }
    }

    // Filtrer les rituels non utilisés récemment
    let availableRituals = allRituals.filter((r) => !usedRitualIds.includes(r.id));

    // Si tous ont été utilisés, reprendre tous
    if (availableRituals.length === 0) {
      availableRituals = allRituals;
    }

    // Sélection basée sur le jour (déterministe mais varié)
    const today = new Date();
    const dayOfYear = Math.floor(
      (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
    );
    
    // Mélange pseudo-aléatoire basé sur le jour
    const shuffled = [...availableRituals].sort((a, b) => {
      const hashA = (a.id.charCodeAt(0) + dayOfYear) % 100;
      const hashB = (b.id.charCodeAt(0) + dayOfYear) % 100;
      return hashA - hashB;
    });

    // Privilégier les rituels faciles le matin, plus profonds le soir
    const hour = today.getHours();
    let preferredDifficulty = 1;
    if (hour >= 12 && hour < 18) preferredDifficulty = 2;
    if (hour >= 18) preferredDifficulty = 2;

    // Trouver un rituel avec la difficulté préférée, sinon prendre le premier
    const ritual = shuffled.find((r) => r.difficulty === preferredDifficulty) || shuffled[0];

    set({ dailyRitual: ritual });
    return ritual;
  },

  // Récupérer des idées d'écriture personnalisées
  fetchWritingIdeas: async (count = 3, userId?: string) => {
    const supabase = createClient();
    const rituals = get().rituals;

    if (rituals.length === 0) {
      await get().fetchRituals();
    }

    const allRituals = get().rituals;
    const dailyRitual = get().dailyRitual;

    // Exclure le rituel du jour
    let availableRituals = allRituals.filter((r) => r.id !== dailyRitual?.id);

    // Obtenir l'historique pour personnalisation
    let recentHistory: { ritual_id: string; completed: boolean }[] = [];
    if (userId) {
      const { data } = await supabase
        .from("user_ritual_history")
        .select("ritual_id, completed")
        .eq("user_id", userId)
        .order("used_at", { ascending: false })
        .limit(20);

      recentHistory = data || [];
    }

    // Exclure les rituels utilisés récemment (non complétés)
    const recentlyUsedIds = recentHistory
      .filter((h) => !h.completed)
      .map((h) => h.ritual_id);

    availableRituals = availableRituals.filter((r) => !recentlyUsedIds.includes(r.id));

    // Diversifier par catégorie et type
    const ideas: WritingRitual[] = [];
    const usedCategories = new Set<RitualCategory>();
    const usedTypes = new Set<RitualType>();

    // Mélanger pour variété
    const shuffled = [...availableRituals].sort(() => Math.random() - 0.5);

    for (const ritual of shuffled) {
      if (ideas.length >= count) break;

      // Favoriser la diversité
      if (!usedCategories.has(ritual.category) || !usedTypes.has(ritual.type)) {
        ideas.push(ritual);
        usedCategories.add(ritual.category);
        usedTypes.add(ritual.type);
      }
    }

    // Compléter si pas assez
    if (ideas.length < count) {
      for (const ritual of shuffled) {
        if (ideas.length >= count) break;
        if (!ideas.includes(ritual)) {
          ideas.push(ritual);
        }
      }
    }

    set({ writingIdeas: ideas });
    return ideas;
  },

  // Récupérer l'historique de l'utilisateur
  fetchHistory: async () => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      set({ loading: false });
      return;
    }

    const { data, error } = await supabase
      .from("user_ritual_history")
      .select("*")
      .eq("user_id", user.id)
      .order("used_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error("[Rituals Store] Erreur historique:", error);
      set({ loading: false, error: error.message });
      return;
    }

    set({ history: data || [], loading: false });
  },

  // Marquer un rituel comme utilisé
  markRitualUsed: async (ritualId, completed = false, journalEntryId) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      console.error("[Rituals Store] Utilisateur non connecté");
      return;
    }

    const { error } = await supabase.from("user_ritual_history").insert({
      user_id: user.id,
      ritual_id: ritualId,
      completed,
      journal_entry_id: journalEntryId,
    });

    if (error) {
      // Ignorer l'erreur de doublon (même jour)
      if (error.code !== "23505") {
        console.error("[Rituals Store] Erreur markRitualUsed:", error);
      }
    }
  },

  // Noter un rituel
  rateRitual: async (historyId, rating) => {
    const supabase = createClient();

    const { error } = await supabase
      .from("user_ritual_history")
      .update({ rating })
      .eq("id", historyId);

    if (error) {
      console.error("[Rituals Store] Erreur rateRitual:", error);
      return;
    }

    // Mettre à jour l'état local
    const history = get().history.map((h) =>
      h.id === historyId ? { ...h, rating } : h
    );
    set({ history });
  },

  // Filtrer par catégorie
  getRitualsByCategory: (category) => {
    return get().rituals.filter((r) => r.category === category);
  },

  // Filtrer par type
  getRitualsByType: (type) => {
    return get().rituals.filter((r) => r.type === type);
  },

  // Obtenir les rituels non utilisés
  getUnusedRituals: async (userId) => {
    const supabase = createClient();
    const rituals = get().rituals;

    const { data: history } = await supabase
      .from("user_ritual_history")
      .select("ritual_id")
      .eq("user_id", userId);

    const usedIds = new Set(history?.map((h) => h.ritual_id) || []);
    return rituals.filter((r) => !usedIds.has(r.id));
  },
}));

// Selectors optimisés
export const useDailyRitual = () => useRitualsStore((state) => state.dailyRitual);
export const useWritingIdeas = () => useRitualsStore((state) => state.writingIdeas);
export const useRitualsLoading = () => useRitualsStore((state) => state.loading);

// Hook pour les données principales
export const useRitualsData = () =>
  useRitualsStore(
    useShallow((state) => ({
      dailyRitual: state.dailyRitual,
      writingIdeas: state.writingIdeas,
      loading: state.loading,
    }))
  );

// Hook pour les actions
export const useRitualsActions = () =>
  useRitualsStore(
    useShallow((state) => ({
      fetchDailyRitual: state.fetchDailyRitual,
      fetchWritingIdeas: state.fetchWritingIdeas,
      markRitualUsed: state.markRitualUsed,
    }))
  );


