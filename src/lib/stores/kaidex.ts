import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { useShallow } from "zustand/react/shallow";
import type {
  KaidexAnimal,
  UserKaidexAnimal,
  KaidexCollectionItem,
  KaidexProgress,
  KaidexFilters,
  NoteAnimalLink,
  NoteType,
  DiscoveryResult,
  UserKaidexStats,
  AnimalRarity,
} from "@/lib/kaidex/types";
import { ANIMAL_RARITIES } from "@/lib/kaidex/types";

// ============================================
// KAIDEX STORE
// ============================================

interface KaidexState {
  // === État ===
  animals: KaidexAnimal[];
  userAnimals: UserKaidexAnimal[];
  collection: KaidexCollectionItem[];
  selectedAnimal: KaidexCollectionItem | null;
  progress: KaidexProgress | null;
  stats: UserKaidexStats | null;
  noteLinks: NoteAnimalLink[];
  
  // Filtres
  filters: KaidexFilters;
  
  // Découvertes récentes (pour animations)
  recentDiscoveries: DiscoveryResult[];
  
  // UI State
  loading: boolean;
  loadingDiscovery: boolean;
  error: string | null;

  // === Actions ===
  fetchAnimals: () => Promise<void>;
  fetchUserKaidex: () => Promise<void>;
  fetchCollection: () => Promise<void>;
  fetchStats: () => Promise<void>;
  
  checkDiscoveries: () => Promise<DiscoveryResult[]>;
  clearRecentDiscoveries: () => void;
  
  linkAnimalToNote: (animalId: string, noteId: string, noteType: NoteType) => Promise<boolean>;
  unlinkAnimalFromNote: (noteId: string, noteType: NoteType) => Promise<boolean>;
  getNoteAnimal: (noteId: string, noteType: NoteType) => Promise<KaidexAnimal | null>;
  
  toggleFavorite: (animalId: string) => Promise<boolean>;
  
  selectAnimal: (slug: string | null) => void;
  
  // Filtres
  setFilters: (filters: Partial<KaidexFilters>) => void;
  resetFilters: () => void;
  
  // Helpers
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const DEFAULT_FILTERS: KaidexFilters = {
  sortBy: "order",
};

export const useKaidexStore = create<KaidexState>((set, get) => ({
  // État initial
  animals: [],
  userAnimals: [],
  collection: [],
  selectedAnimal: null,
  progress: null,
  stats: null,
  noteLinks: [],
  filters: DEFAULT_FILTERS,
  recentDiscoveries: [],
  loading: false,
  loadingDiscovery: false,
  error: null,

  // === Setters ===
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  // === Fetch tous les animaux (catalogue) ===
  fetchAnimals: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();

    const { data, error } = await supabase
      .from("kaidex_animals")
      .select("*")
      .eq("is_active", true)
      .order("order", { ascending: true });

    if (error) {
      set({ loading: false, error: error.message });
      return;
    }

    set({ animals: data || [], loading: false });
  },

  // === Fetch animaux découverts par l'utilisateur ===
  fetchUserKaidex: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      set({ loading: false, error: "Non authentifié" });
      return;
    }

    const { data, error } = await supabase
      .from("user_kaidex")
      .select(`
        *,
        animal:kaidex_animals(*)
      `)
      .eq("user_id", user.id)
      .order("discovered_at", { ascending: false });

    if (error) {
      set({ loading: false, error: error.message });
      return;
    }

    // Transformer les données
    const userAnimals: UserKaidexAnimal[] = (data || []).map((item) => ({
      ...item.animal,
      user_kaidex_id: item.id,
      discovered_at: item.discovered_at,
      discovery_trigger: item.discovery_trigger,
      times_associated: item.times_associated,
      is_favorite: item.is_favorite,
    }));

    set({ userAnimals, loading: false });
  },

  // === Fetch collection complète (tous animaux + état découverte) ===
  fetchCollection: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Fetch tous les animaux
    const { data: animals, error: animalsError } = await supabase
      .from("kaidex_animals")
      .select("*")
      .eq("is_active", true)
      .order("order", { ascending: true });

    if (animalsError) {
      set({ loading: false, error: animalsError.message });
      return;
    }

    // Si utilisateur connecté, fetch ses découvertes
    let userDiscoveries: Record<string, {
      discovered_at: string;
      times_associated: number;
      is_favorite: boolean;
    }> = {};

    if (user) {
      const { data: discoveries } = await supabase
        .from("user_kaidex")
        .select("animal_id, discovered_at, times_associated, is_favorite")
        .eq("user_id", user.id);

      if (discoveries) {
        discoveries.forEach((d) => {
          userDiscoveries[d.animal_id] = {
            discovered_at: d.discovered_at,
            times_associated: d.times_associated,
            is_favorite: d.is_favorite,
          };
        });
      }
    }

    // Construire la collection
    const collection: KaidexCollectionItem[] = (animals || []).map((animal) => {
      const discovery = userDiscoveries[animal.id];
      return {
        animal,
        isDiscovered: !!discovery,
        discoveredAt: discovery?.discovered_at,
        timesAssociated: discovery?.times_associated,
        isFavorite: discovery?.is_favorite,
      };
    });

    // Calculer la progression
    const totalAnimals = animals?.length || 0;
    const discoveredAnimals = Object.keys(userDiscoveries).length;
    
    const byRarity = ANIMAL_RARITIES.map((r) => {
      const rarityAnimals = (animals || []).filter((a) => a.rarity === r.value);
      const rarityDiscovered = rarityAnimals.filter((a) => userDiscoveries[a.id]);
      return {
        rarity: r.value as AnimalRarity,
        total: rarityAnimals.length,
        discovered: rarityDiscovered.length,
        percentage: rarityAnimals.length > 0 
          ? Math.round((rarityDiscovered.length / rarityAnimals.length) * 100) 
          : 0,
      };
    });

    const progress: KaidexProgress = {
      totalAnimals,
      discoveredAnimals,
      percentage: totalAnimals > 0 
        ? Math.round((discoveredAnimals / totalAnimals) * 100) 
        : 0,
      byRarity,
    };

    set({
      animals: animals || [],
      collection,
      progress,
      loading: false,
    });
  },

  // === Fetch stats utilisateur ===
  fetchStats: async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("user_kaidex_stats")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (!error && data) {
      set({ stats: data });
    }
  },

  // === Vérifier les nouvelles découvertes ===
  checkDiscoveries: async () => {
    set({ loadingDiscovery: true });
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      set({ loadingDiscovery: false });
      return [];
    }

    // Appeler la fonction RPC
    const { data, error } = await supabase
      .rpc("check_kaidex_discoveries", { p_user_id: user.id });

    if (error) {
      console.error("Erreur check discoveries:", error);
      set({ loadingDiscovery: false });
      return [];
    }

    const discoveries: DiscoveryResult[] = (data || []).map((d: {
      animal_id: string;
      animal_name: string;
      animal_rarity: string;
    }) => ({
      animal_id: d.animal_id,
      animal_name: d.animal_name,
      animal_rarity: d.animal_rarity as AnimalRarity,
    }));

    if (discoveries.length > 0) {
      set({ recentDiscoveries: discoveries });
      // Rafraîchir la collection
      get().fetchCollection();
    }

    set({ loadingDiscovery: false });
    return discoveries;
  },

  clearRecentDiscoveries: () => set({ recentDiscoveries: [] }),

  // === Lier un animal à une note ===
  linkAnimalToNote: async (animalId, noteId, noteType) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return false;

    // D'abord vérifier si l'utilisateur a découvert cet animal
    const { data: userAnimal } = await supabase
      .from("user_kaidex")
      .select("id")
      .eq("user_id", user.id)
      .eq("animal_id", animalId)
      .single();

    if (!userAnimal) {
      set({ error: "Vous devez d'abord découvrir cet animal" });
      return false;
    }

    // Supprimer l'ancien lien s'il existe
    await supabase
      .from("note_animal_links")
      .delete()
      .eq("note_id", noteId)
      .eq("note_type", noteType);

    // Créer le nouveau lien
    const { error } = await supabase
      .from("note_animal_links")
      .insert({
        user_id: user.id,
        animal_id: animalId,
        note_id: noteId,
        note_type: noteType,
      });

    if (error) {
      set({ error: error.message });
      return false;
    }

    // Mettre à jour la collection
    get().fetchCollection();
    return true;
  },

  // === Délier un animal d'une note ===
  unlinkAnimalFromNote: async (noteId, noteType) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return false;

    const { error } = await supabase
      .from("note_animal_links")
      .delete()
      .eq("user_id", user.id)
      .eq("note_id", noteId)
      .eq("note_type", noteType);

    if (error) {
      set({ error: error.message });
      return false;
    }

    return true;
  },

  // === Récupérer l'animal lié à une note ===
  getNoteAnimal: async (noteId, noteType) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase
      .from("note_animal_links")
      .select(`
        *,
        animal:kaidex_animals(*)
      `)
      .eq("user_id", user.id)
      .eq("note_id", noteId)
      .eq("note_type", noteType)
      .single();

    if (error || !data) return null;

    return data.animal as KaidexAnimal;
  },

  // === Toggle favori ===
  toggleFavorite: async (animalId) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return false;

    // Récupérer l'état actuel
    const { data: current } = await supabase
      .from("user_kaidex")
      .select("is_favorite")
      .eq("user_id", user.id)
      .eq("animal_id", animalId)
      .single();

    if (!current) return false;

    const newValue = !current.is_favorite;

    // Mise à jour optimiste
    set({
      collection: get().collection.map((item) =>
        item.animal.id === animalId
          ? { ...item, isFavorite: newValue }
          : item
      ),
    });

    const { error } = await supabase
      .from("user_kaidex")
      .update({ is_favorite: newValue })
      .eq("user_id", user.id)
      .eq("animal_id", animalId);

    if (error) {
      // Rollback
      set({
        collection: get().collection.map((item) =>
          item.animal.id === animalId
            ? { ...item, isFavorite: !newValue }
            : item
        ),
      });
      return false;
    }

    return true;
  },

  // === Sélectionner un animal ===
  selectAnimal: (slug) => {
    if (!slug) {
      set({ selectedAnimal: null });
      return;
    }

    const item = get().collection.find((c) => c.animal.slug === slug);
    set({ selectedAnimal: item || null });
  },

  // === Filtres ===
  setFilters: (newFilters) => {
    set({
      filters: { ...get().filters, ...newFilters },
    });
  },

  resetFilters: () => {
    set({ filters: DEFAULT_FILTERS });
  },
}));

// ============================================
// SELECTORS OPTIMISÉS
// ============================================

export const useKaidexAnimals = () => useKaidexStore((state) => state.animals);
export const useKaidexCollection = () => useKaidexStore((state) => state.collection);
export const useKaidexProgress = () => useKaidexStore((state) => state.progress);
export const useKaidexLoading = () => useKaidexStore((state) => state.loading);
export const useRecentDiscoveries = () => useKaidexStore((state) => state.recentDiscoveries);

// Collection filtrée et triée
export const useFilteredCollection = () => {
  return useKaidexStore(
    useShallow((state) => {
      const { collection, filters } = state;
      let filtered = [...collection];

      // Filtre par rareté
      if (filters.rarity) {
        filtered = filtered.filter((c) => c.animal.rarity === filters.rarity);
      }

      // Filtre découverts/non découverts
      if (filters.discovered !== undefined) {
        filtered = filtered.filter((c) => c.isDiscovered === filters.discovered);
      }

      // Filtre favoris
      if (filters.favorite) {
        filtered = filtered.filter((c) => c.isFavorite);
      }

      // Recherche
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        filtered = filtered.filter(
          (c) =>
            c.animal.name.toLowerCase().includes(query) ||
            c.animal.symbolism.toLowerCase().includes(query)
        );
      }

      // Tri
      switch (filters.sortBy) {
        case "rarity":
          const rarityOrder = { legendary: 0, epic: 1, rare: 2, common: 3 };
          filtered.sort(
            (a, b) =>
              rarityOrder[a.animal.rarity] - rarityOrder[b.animal.rarity]
          );
          break;
        case "discovered":
          filtered.sort((a, b) => {
            if (a.isDiscovered && !b.isDiscovered) return -1;
            if (!a.isDiscovered && b.isDiscovered) return 1;
            return 0;
          });
          break;
        case "name":
          filtered.sort((a, b) =>
            a.animal.name.localeCompare(b.animal.name, "fr")
          );
          break;
        case "favorite":
          filtered.sort((a, b) => {
            if (a.isFavorite && !b.isFavorite) return -1;
            if (!a.isFavorite && b.isFavorite) return 1;
            return 0;
          });
          break;
        case "order":
        default:
          filtered.sort((a, b) => a.animal.order - b.animal.order);
      }

      return filtered;
    })
  );
};

export const useKaidexData = () =>
  useKaidexStore(
    useShallow((state) => ({
      collection: state.collection,
      progress: state.progress,
      selectedAnimal: state.selectedAnimal,
      loading: state.loading,
      error: state.error,
    }))
  );

export const useKaidexFilters = () =>
  useKaidexStore(
    useShallow((state) => ({
      filters: state.filters,
      setFilters: state.setFilters,
      resetFilters: state.resetFilters,
    }))
  );

export const useKaidexActions = () =>
  useKaidexStore(
    useShallow((state) => ({
      fetchAnimals: state.fetchAnimals,
      fetchUserKaidex: state.fetchUserKaidex,
      fetchCollection: state.fetchCollection,
      fetchStats: state.fetchStats,
      checkDiscoveries: state.checkDiscoveries,
      clearRecentDiscoveries: state.clearRecentDiscoveries,
      linkAnimalToNote: state.linkAnimalToNote,
      unlinkAnimalFromNote: state.unlinkAnimalFromNote,
      getNoteAnimal: state.getNoteAnimal,
      toggleFavorite: state.toggleFavorite,
      selectAnimal: state.selectAnimal,
    }))
  );




