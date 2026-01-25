// ============================================
// TYPES ATELIER (Personnalisation) - Kaika
// ============================================

// === TYPES D'ITEMS ===
export type AtelierItemType = 
  | "theme" 
  | "paper" 
  | "frame" 
  | "ambiance" 
  | "sticker" 
  | "totem";

// === RARETÉ ===
export type ItemRarity = "common" | "rare" | "epic" | "legendary";

// === COULEURS PAR RARETÉ (réutilisation du pattern Kaidex) ===
export const ITEM_RARITIES: {
  value: ItemRarity;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
  gradientFrom: string;
  gradientTo: string;
}[] = [
  {
    value: "common",
    label: "Commun",
    color: "text-slate-600",
    bgColor: "bg-slate-100",
    borderColor: "border-slate-300",
    glowColor: "shadow-slate-200",
    gradientFrom: "from-slate-50",
    gradientTo: "to-slate-100",
  },
  {
    value: "rare",
    label: "Rare",
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    borderColor: "border-blue-300",
    glowColor: "shadow-blue-200",
    gradientFrom: "from-sky-50",
    gradientTo: "to-blue-100",
  },
  {
    value: "epic",
    label: "Épique",
    color: "text-purple-600",
    bgColor: "bg-purple-100",
    borderColor: "border-purple-300",
    glowColor: "shadow-purple-300",
    gradientFrom: "from-violet-50",
    gradientTo: "to-purple-100",
  },
  {
    value: "legendary",
    label: "Légendaire",
    color: "text-amber-600",
    bgColor: "bg-gradient-to-r from-amber-100 to-yellow-100",
    borderColor: "border-amber-400",
    glowColor: "shadow-amber-300",
    gradientFrom: "from-amber-50",
    gradientTo: "to-yellow-50",
  },
];

// === RARITY_COLORS (pour compatibilité avec le pattern existant) ===
export const RARITY_COLORS: Record<ItemRarity, {
  gradient: string;
  border: string;
  glow: string;
  text: string;
  badge: string;
}> = {
  common: {
    gradient: "from-slate-50 to-slate-100",
    border: "border-slate-200",
    glow: "shadow-slate-100/50",
    text: "text-slate-600",
    badge: "bg-slate-100 text-slate-700",
  },
  rare: {
    gradient: "from-sky-50 to-blue-100",
    border: "border-blue-200",
    glow: "shadow-blue-200/50",
    text: "text-blue-600",
    badge: "bg-blue-100 text-blue-700",
  },
  epic: {
    gradient: "from-violet-50 to-purple-100",
    border: "border-purple-300",
    glow: "shadow-purple-300/50",
    text: "text-purple-600",
    badge: "bg-purple-100 text-purple-700",
  },
  legendary: {
    gradient: "from-amber-50 via-yellow-50 to-orange-50",
    border: "border-amber-300",
    glow: "shadow-amber-300/60",
    text: "text-amber-600",
    badge: "bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-800",
  },
};

// === SAISONS ===
export type PackSeason = "winter" | "spring" | "summer" | "autumn" | "special";

export const PACK_SEASONS: {
  value: PackSeason;
  label: string;
  emoji: string;
  color: string;
}[] = [
  { value: "winter", label: "Hiver", emoji: "❄️", color: "text-blue-400" },
  { value: "spring", label: "Printemps", emoji: "🌸", color: "text-pink-400" },
  { value: "summer", label: "Été", emoji: "☀️", color: "text-amber-400" },
  { value: "autumn", label: "Automne", emoji: "🍂", color: "text-orange-400" },
  { value: "special", label: "Spécial", emoji: "✨", color: "text-purple-400" },
];

// === ÉMOTIONS LIÉES AUX TOTEMS ===
export type TotemEmotion = 
  | "creativity"
  | "peace"
  | "courage"
  | "wisdom"
  | "hope"
  | "love"
  | "mystery"
  | "growth"
  | "resilience"
  | "joy";

export const TOTEM_EMOTIONS: {
  value: TotemEmotion;
  label: string;
  emoji: string;
  color: string;
}[] = [
  { value: "creativity", label: "Créativité", emoji: "🎨", color: "text-pink-500" },
  { value: "peace", label: "Paix", emoji: "🕊️", color: "text-sky-400" },
  { value: "courage", label: "Courage", emoji: "💪", color: "text-red-500" },
  { value: "wisdom", label: "Sagesse", emoji: "🦉", color: "text-purple-500" },
  { value: "hope", label: "Espoir", emoji: "🌟", color: "text-amber-400" },
  { value: "love", label: "Amour", emoji: "💕", color: "text-rose-400" },
  { value: "mystery", label: "Mystère", emoji: "🌙", color: "text-indigo-400" },
  { value: "growth", label: "Croissance", emoji: "🌱", color: "text-green-500" },
  { value: "resilience", label: "Résilience", emoji: "🔥", color: "text-orange-500" },
  { value: "joy", label: "Joie", emoji: "😊", color: "text-yellow-400" },
];

// === POSITIONS DES STICKERS ===
export type StickerPosition = "inline" | "corner" | "header" | "footer";

export const STICKER_POSITIONS: {
  value: StickerPosition;
  label: string;
}[] = [
  { value: "inline", label: "Dans le texte" },
  { value: "corner", label: "Coin de page" },
  { value: "header", label: "En-tête" },
  { value: "footer", label: "Pied de page" },
];

// === ITEM ATELIER ===
export interface AtelierItem {
  id: string;
  type: AtelierItemType;
  slug: string;
  name: string;
  description: string | null;
  symbolism: string | null; // Pour les totems
  emotion_link: TotemEmotion | null;
  rarity: ItemRarity;
  preview_url: string | null;
  icon_svg: string | null;
  css_class: string | null;
  metadata: AtelierItemMetadata;
  is_free: boolean;
  requires_kaika_plus: boolean;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// === MÉTADONNÉES FLEXIBLES ===
export interface AtelierItemMetadata {
  // Pour les thèmes/papiers
  background?: string;
  textColor?: string;
  texture?: string;
  pattern?: string;
  opacity?: number;
  warmth?: number;
  coolness?: number;
  softness?: number;
  lines?: boolean;
  lineColor?: string;
  stars?: boolean;
  snowflakes?: boolean;
  
  // Pour les cadres
  borderColor?: string;
  borderWidth?: number;
  corners?: boolean;
  style?: string;
  
  // Pour les ambiances
  filter?: string;
  cosmic?: boolean;
  
  // Pour les stickers
  emoji?: string;
  position?: StickerPosition;
  rotation?: number;
  glow?: boolean;
  
  // Pour les totems
  color?: string;
  animated?: boolean;
  fur?: boolean;
  flames?: boolean;
  trail?: boolean;
  eyes_glow?: boolean;
  
  // Autres
  [key: string]: unknown;
}

// === PACK ATELIER ===
export interface AtelierPack {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  season: PackSeason | null;
  theme: string | null;
  rarity: ItemRarity;
  cover_url: string | null;
  banner_url: string | null;
  color_primary: string | null;
  color_secondary: string | null;
  available_from: string | null;
  available_until: string | null;
  is_limited_time: boolean;
  requires_kaika_plus: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Relations
  items?: AtelierItem[];
}

// === ITEM D'INVENTAIRE UTILISATEUR ===
export interface UserInventoryItem {
  id: string;
  user_id: string;
  item_id: string;
  acquired_at: string;
  acquisition_source: AcquisitionSource;
  source_pack_id: string | null;
  is_favorite: boolean;
  usage_count: number;
  last_used_at: string | null;
  created_at: string;
  // Relations
  item?: AtelierItem;
}

export type AcquisitionSource = 
  | "free" 
  | "pack" 
  | "kaika_plus" 
  | "gift" 
  | "event" 
  | "achievement";

// === PERSONNALISATION ACTIVE ===
export interface UserActiveCustomization {
  id: string;
  user_id: string;
  active_theme_id: string | null;
  active_paper_id: string | null;
  active_frame_id: string | null;
  active_ambiance_id: string | null;
  active_totem_id: string | null;
  active_sticker_ids: string[];
  created_at: string;
  updated_at: string;
}

// === ABONNEMENT KAIKA+ ===
export type SubscriptionPlanType = 
  | "free" 
  | "kaika_plus_monthly" 
  | "kaika_plus_yearly" 
  | "kaika_plus_lifetime";

export interface UserSubscription {
  id: string;
  user_id: string;
  plan_type: SubscriptionPlanType;
  started_at: string;
  expires_at: string | null;
  is_active: boolean;
  auto_renew: boolean;
  payment_provider: string | null;
  payment_id: string | null;
  created_at: string;
  updated_at: string;
}

export const SUBSCRIPTION_PLANS: {
  value: SubscriptionPlanType;
  label: string;
  description: string;
  price?: string;
  period?: string;
}[] = [
  { 
    value: "free", 
    label: "Gratuit", 
    description: "Accès aux fonctionnalités de base"
  },
  { 
    value: "kaika_plus_monthly", 
    label: "Kaika+ Mensuel", 
    description: "Tous les avantages Kaika+",
    price: "4,99€",
    period: "/mois"
  },
  { 
    value: "kaika_plus_yearly", 
    label: "Kaika+ Annuel", 
    description: "2 mois offerts",
    price: "49,99€",
    period: "/an"
  },
  { 
    value: "kaika_plus_lifetime", 
    label: "Kaika+ À vie", 
    description: "Un seul paiement, pour toujours",
    price: "149,99€",
    period: ""
  },
];

// === ITEM AVEC ÉTAT D'INVENTAIRE (pour affichage) ===
export interface AtelierItemWithOwnership extends AtelierItem {
  isOwned: boolean;
  isFavorite: boolean;
  acquiredAt?: string;
  usageCount?: number;
}

// === FILTRES ATELIER ===
export interface AtelierFilters {
  type?: AtelierItemType;
  rarity?: ItemRarity;
  owned?: boolean; // true = possédés, false = non possédés, undefined = tous
  favorite?: boolean;
  free?: boolean;
  kaikaPlus?: boolean;
  searchQuery?: string;
}

export type AtelierSortBy = 
  | "order" 
  | "rarity" 
  | "name" 
  | "acquired" 
  | "favorite";

export const ATELIER_SORT_OPTIONS: { value: AtelierSortBy; label: string }[] = [
  { value: "order", label: "Par défaut" },
  { value: "rarity", label: "Par rareté" },
  { value: "name", label: "Alphabétique" },
  { value: "acquired", label: "Récemment acquis" },
  { value: "favorite", label: "Favoris en premier" },
];

// === TYPES DE FILTRES PAR CATÉGORIE ===
export const ITEM_TYPE_LABELS: Record<AtelierItemType, { 
  label: string; 
  labelPlural: string;
  emoji: string;
  description: string;
}> = {
  theme: { 
    label: "Thème", 
    labelPlural: "Thèmes",
    emoji: "🎨",
    description: "Ambiance globale de l'éditeur"
  },
  paper: { 
    label: "Papier", 
    labelPlural: "Papiers",
    emoji: "📜",
    description: "Texture et fond de page"
  },
  frame: { 
    label: "Cadre", 
    labelPlural: "Cadres",
    emoji: "🖼️",
    description: "Bordure décorative"
  },
  ambiance: { 
    label: "Ambiance", 
    labelPlural: "Ambiances",
    emoji: "✨",
    description: "Filtre visuel global"
  },
  sticker: { 
    label: "Sticker", 
    labelPlural: "Stickers",
    emoji: "🏷️",
    description: "Élément décoratif"
  },
  totem: { 
    label: "Totem", 
    labelPlural: "Totems",
    emoji: "🦋",
    description: "Symbole personnel"
  },
};


