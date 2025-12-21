// ============================================
// STORE ATELIER - Zustand
// ============================================

import { useMemo } from "react";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import type {
  AtelierItem,
  AtelierPack,
  UserInventoryItem,
  UserActiveCustomization,
  UserSubscription,
  AtelierItemType,
  ItemRarity,
  AtelierFilters,
  AtelierSortBy,
  AtelierItemWithOwnership,
} from "@/lib/atelier/types";
import {
  fetchAllItems,
  fetchAllPacks,
  fetchUserInventory,
  fetchUserCustomization,
  fetchUserSubscription,
  checkKaikaPlusStatus,
  acquireFreeItem,
  acquirePackItems,
  toggleItemFavorite,
  updateUserCustomization,
  activateItem,
  toggleActiveSticker,
} from "@/lib/atelier/api";
import { RARITY_ORDER, TYPE_ORDER } from "@/lib/atelier/constants";

// Constante pour éviter les boucles infinies avec les tableaux vides
const EMPTY_STICKER_IDS: string[] = [];

// === STATE ===
interface AtelierState {
  // Données
  items: AtelierItem[];
  packs: AtelierPack[];
  inventory: UserInventoryItem[];
  customization: UserActiveCustomization | null;
  subscription: UserSubscription | null;
  hasKaikaPlus: boolean;
  
  // UI State
  loading: boolean;
  error: string | null;
  initialized: boolean;
  
  // Filtres et tri
  filters: AtelierFilters;
  sortBy: AtelierSortBy;
  
  // Actions - Chargement
  initialize: (userId: string) => Promise<void>;
  refreshItems: () => Promise<void>;
  refreshInventory: (userId: string) => Promise<void>;
  refreshCustomization: (userId: string) => Promise<void>;
  
  // Actions - Acquisition
  acquireItem: (userId: string, itemId: string) => Promise<boolean>;
  acquirePack: (userId: string, packId: string) => Promise<number>;
  
  // Actions - Favoris
  toggleFavorite: (userId: string, itemId: string) => Promise<boolean>;
  
  // Actions - Personnalisation
  setActiveItem: (userId: string, itemType: AtelierItemType, itemId: string | null) => Promise<boolean>;
  addActiveSticker: (userId: string, stickerId: string) => Promise<boolean>;
  removeActiveSticker: (userId: string, stickerId: string) => Promise<boolean>;
  
  // Actions - Filtres
  setFilters: (filters: Partial<AtelierFilters>) => void;
  setSortBy: (sortBy: AtelierSortBy) => void;
  resetFilters: () => void;
  
  // Actions - État
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

// === STORE ===
export const useAtelierStore = create<AtelierState>((set, get) => ({
  // État initial
  items: [],
  packs: [],
  inventory: [],
  customization: null,
  subscription: null,
  hasKaikaPlus: false,
  loading: false,
  error: null,
  initialized: false,
  filters: {},
  sortBy: "order",
  
  // === CHARGEMENT ===
  
  initialize: async (userId: string) => {
    const { initialized, loading } = get();
    if (initialized || loading) return;
    
    set({ loading: true, error: null });
    
    try {
      // Charger tout en parallèle
      const [
        itemsResult,
        packsResult,
        inventoryResult,
        customizationResult,
        subscriptionResult,
        kaikaPlusResult,
      ] = await Promise.all([
        fetchAllItems(),
        fetchAllPacks(),
        fetchUserInventory(userId),
        fetchUserCustomization(userId),
        fetchUserSubscription(userId),
        checkKaikaPlusStatus(userId),
      ]);
      
      set({
        items: itemsResult.data || [],
        packs: packsResult.data || [],
        inventory: inventoryResult.data || [],
        customization: customizationResult.data,
        subscription: subscriptionResult.data,
        hasKaikaPlus: kaikaPlusResult,
        loading: false,
        initialized: true,
      });
    } catch (error) {
      console.error("Erreur initialize Atelier:", error);
      set({ 
        loading: false, 
        error: "Erreur lors du chargement de l'Atelier",
        initialized: true,
      });
    }
  },
  
  refreshItems: async () => {
    const result = await fetchAllItems();
    if (result.data) {
      set({ items: result.data });
    } else if (result.error) {
      set({ error: result.error });
    }
  },
  
  refreshInventory: async (userId: string) => {
    const result = await fetchUserInventory(userId);
    if (result.data) {
      set({ inventory: result.data });
    } else if (result.error) {
      set({ error: result.error });
    }
  },
  
  refreshCustomization: async (userId: string) => {
    const result = await fetchUserCustomization(userId);
    if (!result.error) {
      set({ customization: result.data });
    }
  },
  
  // === ACQUISITION ===
  
  acquireItem: async (userId: string, itemId: string) => {
    set({ loading: true, error: null });
    
    const result = await acquireFreeItem(userId, itemId);
    
    if (result.data) {
      // Rafraîchir l'inventaire
      await get().refreshInventory(userId);
      set({ loading: false });
      return true;
    } else {
      set({ loading: false, error: result.error || "Erreur lors de l'acquisition" });
      return false;
    }
  },
  
  acquirePack: async (userId: string, packId: string) => {
    set({ loading: true, error: null });
    
    const result = await acquirePackItems(userId, packId);
    
    if (result.data && result.data > 0) {
      await get().refreshInventory(userId);
      set({ loading: false });
      return result.data;
    } else {
      set({ loading: false, error: result.error || "Erreur lors de l'acquisition du pack" });
      return 0;
    }
  },
  
  // === FAVORIS ===
  
  toggleFavorite: async (userId: string, itemId: string) => {
    const { inventory } = get();
    const item = inventory.find(i => i.item_id === itemId);
    if (!item) return false;
    
    const newFavorite = !item.is_favorite;
    
    // Optimistic update
    set({
      inventory: inventory.map(i => 
        i.item_id === itemId ? { ...i, is_favorite: newFavorite } : i
      ),
    });
    
    const result = await toggleItemFavorite(userId, itemId, newFavorite);
    
    if (!result.data) {
      // Revert
      set({
        inventory: inventory.map(i => 
          i.item_id === itemId ? { ...i, is_favorite: !newFavorite } : i
        ),
        error: result.error,
      });
      return false;
    }
    
    return true;
  },
  
  // === PERSONNALISATION ===
  
  setActiveItem: async (userId: string, itemType: AtelierItemType, itemId: string | null) => {
    const result = await activateItem(userId, itemType, itemId);
    
    if (result.data) {
      await get().refreshCustomization(userId);
      return true;
    } else {
      set({ error: result.error });
      return false;
    }
  },
  
  addActiveSticker: async (userId: string, stickerId: string) => {
    const result = await toggleActiveSticker(userId, stickerId, true);
    
    if (result.data) {
      await get().refreshCustomization(userId);
      return true;
    } else {
      set({ error: result.error });
      return false;
    }
  },
  
  removeActiveSticker: async (userId: string, stickerId: string) => {
    const result = await toggleActiveSticker(userId, stickerId, false);
    
    if (result.data) {
      await get().refreshCustomization(userId);
      return true;
    } else {
      set({ error: result.error });
      return false;
    }
  },
  
  // === FILTRES ===
  
  setFilters: (filters: Partial<AtelierFilters>) => {
    set({ filters: { ...get().filters, ...filters } });
  },
  
  setSortBy: (sortBy: AtelierSortBy) => {
    set({ sortBy });
  },
  
  resetFilters: () => {
    set({ filters: {}, sortBy: "order" });
  },
  
  // === ÉTAT ===
  
  setLoading: (loading: boolean) => set({ loading }),
  setError: (error: string | null) => set({ error }),
  clearError: () => set({ error: null }),
}));

// === SELECTORS ===

/**
 * Récupère les items avec leur état de possession
 */
export function useItemsWithOwnership(): AtelierItemWithOwnership[] {
  const items = useAtelierStore((state) => state.items);
  const inventory = useAtelierStore((state) => state.inventory);
  
  return useMemo(() => {
    const ownedIds = new Set(inventory.map(i => i.item_id));
    const favoriteIds = new Set(
      inventory.filter(i => i.is_favorite).map(i => i.item_id)
    );
    const usageCounts = Object.fromEntries(
      inventory.map(i => [i.item_id, i.usage_count])
    );
    const acquiredDates = Object.fromEntries(
      inventory.map(i => [i.item_id, i.acquired_at])
    );
    
    return items.map(item => ({
      ...item,
      isOwned: ownedIds.has(item.id),
      isFavorite: favoriteIds.has(item.id),
      usageCount: usageCounts[item.id] || 0,
      acquiredAt: acquiredDates[item.id],
    }));
  }, [items, inventory]);
}

/**
 * Récupère les items filtrés et triés
 */
export function useFilteredItems(): AtelierItemWithOwnership[] {
  const items = useItemsWithOwnership();
  const filters = useAtelierStore((state) => state.filters);
  const sortBy = useAtelierStore((state) => state.sortBy);
  
  return useMemo(() => {
    let filtered = [...items];
    
    // Appliquer les filtres
    if (filters.type) {
      filtered = filtered.filter(i => i.type === filters.type);
    }
    if (filters.rarity) {
      filtered = filtered.filter(i => i.rarity === filters.rarity);
    }
    if (filters.owned !== undefined) {
      filtered = filtered.filter(i => i.isOwned === filters.owned);
    }
    if (filters.favorite) {
      filtered = filtered.filter(i => i.isFavorite);
    }
    if (filters.free) {
      filtered = filtered.filter(i => i.is_free);
    }
    if (filters.kaikaPlus) {
      filtered = filtered.filter(i => i.requires_kaika_plus);
    }
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(i => 
        i.name.toLowerCase().includes(query) ||
        i.description?.toLowerCase().includes(query) ||
        i.symbolism?.toLowerCase().includes(query)
      );
    }
    
    // Appliquer le tri
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "rarity":
          return RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity];
        case "name":
          return a.name.localeCompare(b.name, "fr");
        case "acquired":
          if (!a.acquiredAt && !b.acquiredAt) return 0;
          if (!a.acquiredAt) return 1;
          if (!b.acquiredAt) return -1;
          return new Date(b.acquiredAt).getTime() - new Date(a.acquiredAt).getTime();
        case "favorite":
          if (a.isFavorite && !b.isFavorite) return -1;
          if (!a.isFavorite && b.isFavorite) return 1;
          return a.display_order - b.display_order;
        case "order":
        default:
          return a.display_order - b.display_order;
      }
    });
    
    return filtered;
  }, [items, filters, sortBy]);
}

/**
 * Récupère les items par type
 */
export function useItemsByType(type: AtelierItemType): AtelierItemWithOwnership[] {
  const items = useItemsWithOwnership();
  return useMemo(() => items.filter(i => i.type === type), [items, type]);
}

/**
 * Récupère l'item actif pour un type donné
 */
export function useActiveItem(type: AtelierItemType): AtelierItem | null {
  const items = useAtelierStore((state) => state.items);
  const customization = useAtelierStore((state) => state.customization);
  
  return useMemo(() => {
    if (!customization) return null;
    
    const fieldMap: Record<AtelierItemType, string | null> = {
      theme: customization.active_theme_id,
      paper: customization.active_paper_id,
      frame: customization.active_frame_id,
      ambiance: customization.active_ambiance_id,
      totem: customization.active_totem_id,
      sticker: null, // Stickers gérés différemment
    };
    
    const activeId = fieldMap[type];
    if (!activeId) return null;
    
    return items.find(i => i.id === activeId) || null;
  }, [items, customization, type]);
}

/**
 * Récupère les stickers actifs
 */
export function useActiveStickers(): AtelierItem[] {
  const items = useAtelierStore((state) => state.items);
  const stickerIds = useAtelierStore((state) => state.customization?.active_sticker_ids ?? EMPTY_STICKER_IDS);
  
  return useMemo(() => {
    return items.filter(i => stickerIds.includes(i.id));
  }, [items, stickerIds]);
}

/**
 * Récupère les packs disponibles
 */
export function useAvailablePacks(): AtelierPack[] {
  const packs = useAtelierStore((state) => state.packs);
  
  return useMemo(() => {
    const now = new Date();
    return packs.filter(pack => {
      if (!pack.is_active) return false;
      if (pack.available_from && new Date(pack.available_from) > now) return false;
      if (pack.available_until && new Date(pack.available_until) < now) return false;
      return true;
    });
  }, [packs]);
}

/**
 * Vérifie si un pack est acquis (tous ses items possédés)
 */
export function useIsPackOwned(packId: string): boolean {
  // Note: Nécessiterait de charger les items du pack pour vérifier
  // Pour l'instant, on considère que le pack n'est pas possédé
  return false;
}

/**
 * Hook pour les données d'état de base
 */
export function useAtelierState() {
  const loading = useAtelierStore((state) => state.loading);
  const error = useAtelierStore((state) => state.error);
  const initialized = useAtelierStore((state) => state.initialized);
  const hasKaikaPlus = useAtelierStore((state) => state.hasKaikaPlus);
  
  return useMemo(() => ({
    loading,
    error,
    initialized,
    hasKaikaPlus,
  }), [loading, error, initialized, hasKaikaPlus]);
}

/**
 * Hook pour les actions (stable references)
 */
export function useAtelierActions() {
  return useAtelierStore(
    useShallow((state) => ({
      initialize: state.initialize,
      acquireItem: state.acquireItem,
      acquirePack: state.acquirePack,
      toggleFavorite: state.toggleFavorite,
      setActiveItem: state.setActiveItem,
      addActiveSticker: state.addActiveSticker,
      removeActiveSticker: state.removeActiveSticker,
      setFilters: state.setFilters,
      setSortBy: state.setSortBy,
      resetFilters: state.resetFilters,
      clearError: state.clearError,
    }))
  );
}

/**
 * Hook pour les statistiques de collection
 */
export function useCollectionStats() {
  const itemsLength = useAtelierStore((state) => state.items.length);
  const inventoryLength = useAtelierStore((state) => state.inventory.length);
  
  return useMemo(() => {
    const percentage = itemsLength > 0 ? Math.round((inventoryLength / itemsLength) * 100) : 0;
    return {
      totalItems: itemsLength,
      ownedItems: inventoryLength,
      percentage,
    };
  }, [itemsLength, inventoryLength]);
}

