// ============================================
// API ATELIER - Fonctions Supabase
// ============================================

import { createClient } from "@/lib/supabase/client";
import type { 
  AtelierItem, 
  AtelierPack, 
  UserInventoryItem, 
  UserActiveCustomization,
  UserSubscription,
  AtelierItemType,
  ItemRarity,
  AcquisitionSource,
} from "./types";

// === TYPES DE RETOUR ===
interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

// === ITEMS ===

/**
 * Récupère tous les items actifs de l'Atelier
 */
export async function fetchAllItems(): Promise<ApiResponse<AtelierItem[]>> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("atelier_items")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });
  
  if (error) {
    console.error("Erreur fetchAllItems:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as AtelierItem[], error: null };
}

/**
 * Récupère les items par type
 */
export async function fetchItemsByType(type: AtelierItemType): Promise<ApiResponse<AtelierItem[]>> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("atelier_items")
    .select("*")
    .eq("type", type)
    .eq("is_active", true)
    .order("display_order", { ascending: true });
  
  if (error) {
    console.error("Erreur fetchItemsByType:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as AtelierItem[], error: null };
}

/**
 * Récupère un item par son slug
 */
export async function fetchItemBySlug(slug: string): Promise<ApiResponse<AtelierItem>> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("atelier_items")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();
  
  if (error) {
    console.error("Erreur fetchItemBySlug:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as AtelierItem, error: null };
}

/**
 * Récupère les items gratuits
 */
export async function fetchFreeItems(): Promise<ApiResponse<AtelierItem[]>> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("atelier_items")
    .select("*")
    .eq("is_free", true)
    .eq("is_active", true)
    .order("display_order", { ascending: true });
  
  if (error) {
    console.error("Erreur fetchFreeItems:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as AtelierItem[], error: null };
}

// === PACKS ===

/**
 * Récupère tous les packs actifs
 */
export async function fetchAllPacks(): Promise<ApiResponse<AtelierPack[]>> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("atelier_packs")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  
  if (error) {
    console.error("Erreur fetchAllPacks:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as AtelierPack[], error: null };
}

/**
 * Récupère les packs disponibles actuellement
 */
export async function fetchAvailablePacks(): Promise<ApiResponse<AtelierPack[]>> {
  const supabase = createClient();
  const now = new Date().toISOString();
  
  const { data, error } = await supabase
    .from("atelier_packs")
    .select("*")
    .eq("is_active", true)
    .or(`available_from.is.null,available_from.lte.${now}`)
    .or(`available_until.is.null,available_until.gte.${now}`)
    .order("created_at", { ascending: false });
  
  if (error) {
    console.error("Erreur fetchAvailablePacks:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as AtelierPack[], error: null };
}

/**
 * Récupère un pack avec ses items
 */
export async function fetchPackWithItems(packId: string): Promise<ApiResponse<AtelierPack & { items: AtelierItem[] }>> {
  const supabase = createClient();
  
  // Récupérer le pack
  const { data: pack, error: packError } = await supabase
    .from("atelier_packs")
    .select("*")
    .eq("id", packId)
    .eq("is_active", true)
    .single();
  
  if (packError) {
    console.error("Erreur fetchPackWithItems (pack):", packError);
    return { data: null, error: packError.message };
  }
  
  // Récupérer les items du pack
  const { data: packItems, error: itemsError } = await supabase
    .from("pack_items")
    .select(`
      item_id,
      is_exclusive,
      atelier_items (*)
    `)
    .eq("pack_id", packId);
  
  if (itemsError) {
    console.error("Erreur fetchPackWithItems (items):", itemsError);
    return { data: null, error: itemsError.message };
  }
  
  const items = packItems
    ?.map((pi) => (pi as unknown as { atelier_items: AtelierItem }).atelier_items)
    .filter(Boolean) as AtelierItem[] || [];
  
  return { 
    data: { ...pack, items } as AtelierPack & { items: AtelierItem[] }, 
    error: null 
  };
}

// === INVENTAIRE UTILISATEUR ===

/**
 * Récupère l'inventaire de l'utilisateur
 */
export async function fetchUserInventory(userId: string): Promise<ApiResponse<UserInventoryItem[]>> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("user_inventory")
    .select(`
      *,
      item:atelier_items (*)
    `)
    .eq("user_id", userId)
    .order("acquired_at", { ascending: false });
  
  if (error) {
    console.error("Erreur fetchUserInventory:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as UserInventoryItem[], error: null };
}

/**
 * Vérifie si l'utilisateur possède un item
 */
export async function checkItemOwnership(userId: string, itemId: string): Promise<boolean> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("user_inventory")
    .select("id")
    .eq("user_id", userId)
    .eq("item_id", itemId)
    .single();
  
  if (error) {
    return false;
  }
  
  return !!data;
}

/**
 * Acquiert un item gratuit
 */
export async function acquireFreeItem(userId: string, itemId: string): Promise<ApiResponse<boolean>> {
  const supabase = createClient();
  
  const { data, error } = await supabase.rpc("acquire_free_item", {
    p_user_id: userId,
    p_item_id: itemId,
  });
  
  if (error) {
    console.error("Erreur acquireFreeItem:", error);
    return { data: false, error: error.message };
  }
  
  return { data: data as boolean, error: null };
}

/**
 * Acquiert tous les items d'un pack
 */
export async function acquirePackItems(userId: string, packId: string): Promise<ApiResponse<number>> {
  const supabase = createClient();
  
  const { data, error } = await supabase.rpc("acquire_pack_items", {
    p_user_id: userId,
    p_pack_id: packId,
  });
  
  if (error) {
    console.error("Erreur acquirePackItems:", error);
    return { data: 0, error: error.message };
  }
  
  return { data: data as number, error: null };
}

/**
 * Ajoute un item manuellement à l'inventaire
 */
export async function addItemToInventory(
  userId: string, 
  itemId: string, 
  source: AcquisitionSource = "free",
  sourcePackId?: string
): Promise<ApiResponse<UserInventoryItem>> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("user_inventory")
    .insert({
      user_id: userId,
      item_id: itemId,
      acquisition_source: source,
      source_pack_id: sourcePackId,
    })
    .select(`
      *,
      item:atelier_items (*)
    `)
    .single();
  
  if (error) {
    console.error("Erreur addItemToInventory:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as UserInventoryItem, error: null };
}

/**
 * Met à jour le statut favori d'un item
 */
export async function toggleItemFavorite(userId: string, itemId: string, isFavorite: boolean): Promise<ApiResponse<boolean>> {
  const supabase = createClient();
  
  const { error } = await supabase
    .from("user_inventory")
    .update({ is_favorite: isFavorite })
    .eq("user_id", userId)
    .eq("item_id", itemId);
  
  if (error) {
    console.error("Erreur toggleItemFavorite:", error);
    return { data: false, error: error.message };
  }
  
  return { data: true, error: null };
}

/**
 * Incrémente le compteur d'utilisation d'un item
 */
export async function incrementItemUsage(userId: string, itemId: string): Promise<ApiResponse<boolean>> {
  const supabase = createClient();
  
  const { error } = await supabase
    .from("user_inventory")
    .update({ 
      usage_count: supabase.rpc("increment_counter", { row_id: itemId }),
      last_used_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("item_id", itemId);
  
  if (error) {
    // Fallback: update sans RPC
    const { error: fallbackError } = await supabase
      .from("user_inventory")
      .update({ last_used_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("item_id", itemId);
    
    if (fallbackError) {
      console.error("Erreur incrementItemUsage:", fallbackError);
      return { data: false, error: fallbackError.message };
    }
  }
  
  return { data: true, error: null };
}

// === PERSONNALISATION ACTIVE ===

/**
 * Récupère la personnalisation active de l'utilisateur
 */
export async function fetchUserCustomization(userId: string): Promise<ApiResponse<UserActiveCustomization>> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("user_active_customization")
    .select("*")
    .eq("user_id", userId)
    .single();
  
  if (error && error.code !== "PGRST116") { // PGRST116 = no rows found
    console.error("Erreur fetchUserCustomization:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as UserActiveCustomization | null, error: null };
}

/**
 * Met à jour la personnalisation active
 */
export async function updateUserCustomization(
  userId: string, 
  updates: Partial<Omit<UserActiveCustomization, "id" | "user_id" | "created_at" | "updated_at">>
): Promise<ApiResponse<UserActiveCustomization>> {
  const supabase = createClient();
  
  // Upsert pour créer ou mettre à jour
  const { data, error } = await supabase
    .from("user_active_customization")
    .upsert({
      user_id: userId,
      ...updates,
    }, {
      onConflict: "user_id",
    })
    .select()
    .single();
  
  if (error) {
    console.error("Erreur updateUserCustomization:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as UserActiveCustomization, error: null };
}

/**
 * Active un item spécifique
 */
export async function activateItem(
  userId: string, 
  itemType: AtelierItemType, 
  itemId: string | null
): Promise<ApiResponse<boolean>> {
  const fieldMap: Record<AtelierItemType, string> = {
    theme: "active_theme_id",
    paper: "active_paper_id",
    frame: "active_frame_id",
    ambiance: "active_ambiance_id",
    totem: "active_totem_id",
    sticker: "active_sticker_ids", // Géré différemment
  };
  
  const field = fieldMap[itemType];
  if (!field || itemType === "sticker") {
    return { data: false, error: "Type d'item non supporté" };
  }
  
  const result = await updateUserCustomization(userId, { [field]: itemId });
  return { data: !result.error, error: result.error };
}

/**
 * Ajoute ou retire un sticker actif
 */
export async function toggleActiveSticker(
  userId: string, 
  stickerId: string, 
  add: boolean
): Promise<ApiResponse<boolean>> {
  const supabase = createClient();
  
  // Récupérer les stickers actuels
  const { data: current } = await fetchUserCustomization(userId);
  const currentStickers = current?.active_sticker_ids || [];
  
  let newStickers: string[];
  if (add) {
    if (currentStickers.includes(stickerId)) {
      return { data: true, error: null }; // Déjà présent
    }
    newStickers = [...currentStickers, stickerId];
  } else {
    newStickers = currentStickers.filter((id: string) => id !== stickerId);
  }
  
  const result = await updateUserCustomization(userId, { active_sticker_ids: newStickers });
  return { data: !result.error, error: result.error };
}

// === ABONNEMENT KAIKA+ ===

/**
 * Récupère l'abonnement de l'utilisateur
 */
export async function fetchUserSubscription(userId: string): Promise<ApiResponse<UserSubscription>> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("user_subscriptions")
    .select("*")
    .eq("user_id", userId)
    .single();
  
  if (error && error.code !== "PGRST116") {
    console.error("Erreur fetchUserSubscription:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as UserSubscription | null, error: null };
}

/**
 * Vérifie si l'utilisateur a Kaika+
 */
export async function checkKaikaPlusStatus(userId: string): Promise<boolean> {
  const supabase = createClient();
  
  const { data, error } = await supabase.rpc("check_kaika_plus_status", {
    p_user_id: userId,
  });
  
  if (error) {
    console.error("Erreur checkKaikaPlusStatus:", error);
    return false;
  }
  
  return data as boolean;
}

/**
 * Crée ou met à jour l'abonnement (pour tests/dev)
 */
export async function upsertSubscription(
  userId: string,
  subscription: Partial<Omit<UserSubscription, "id" | "user_id" | "created_at" | "updated_at">>
): Promise<ApiResponse<UserSubscription>> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from("user_subscriptions")
    .upsert({
      user_id: userId,
      ...subscription,
    }, {
      onConflict: "user_id",
    })
    .select()
    .single();
  
  if (error) {
    console.error("Erreur upsertSubscription:", error);
    return { data: null, error: error.message };
  }
  
  return { data: data as UserSubscription, error: null };
}

// === STATISTIQUES ===

/**
 * Récupère les statistiques de collection de l'utilisateur
 */
export async function fetchCollectionStats(userId: string): Promise<ApiResponse<{
  totalItems: number;
  ownedItems: number;
  percentage: number;
  byType: Record<AtelierItemType, { total: number; owned: number }>;
  byRarity: Record<ItemRarity, { total: number; owned: number }>;
}>> {
  const supabase = createClient();
  
  // Récupérer tous les items
  const { data: allItems, error: itemsError } = await supabase
    .from("atelier_items")
    .select("id, type, rarity")
    .eq("is_active", true);
  
  if (itemsError) {
    return { data: null, error: itemsError.message };
  }
  
  // Récupérer l'inventaire
  const { data: inventory, error: invError } = await supabase
    .from("user_inventory")
    .select("item_id")
    .eq("user_id", userId);
  
  if (invError) {
    return { data: null, error: invError.message };
  }
  
  const ownedIds = new Set(inventory?.map((i: { item_id: string }) => i.item_id) || []);
  
  const byType: Record<AtelierItemType, { total: number; owned: number }> = {
    theme: { total: 0, owned: 0 },
    paper: { total: 0, owned: 0 },
    frame: { total: 0, owned: 0 },
    ambiance: { total: 0, owned: 0 },
    sticker: { total: 0, owned: 0 },
    totem: { total: 0, owned: 0 },
  };
  
  const byRarity: Record<ItemRarity, { total: number; owned: number }> = {
    common: { total: 0, owned: 0 },
    rare: { total: 0, owned: 0 },
    epic: { total: 0, owned: 0 },
    legendary: { total: 0, owned: 0 },
  };
  
  let ownedCount = 0;
  
  for (const item of allItems || []) {
    const type = item.type as AtelierItemType;
    const rarity = item.rarity as ItemRarity;
    const isOwned = ownedIds.has(item.id);
    
    byType[type].total++;
    byRarity[rarity].total++;
    
    if (isOwned) {
      byType[type].owned++;
      byRarity[rarity].owned++;
      ownedCount++;
    }
  }
  
  const totalItems = allItems?.length || 0;
  
  return {
    data: {
      totalItems,
      ownedItems: ownedCount,
      percentage: totalItems > 0 ? Math.round((ownedCount / totalItems) * 100) : 0,
      byType,
      byRarity,
    },
    error: null,
  };
}

