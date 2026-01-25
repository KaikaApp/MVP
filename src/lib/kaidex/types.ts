// ============================================
// TYPES KAIDEX (Bestiaire Symbolique) - Kaika
// ============================================

// === RARETÉ ===
export type AnimalRarity = "common" | "rare" | "epic" | "legendary";

export const ANIMAL_RARITIES: {
  value: AnimalRarity;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
}[] = [
  {
    value: "common",
    label: "Commun",
    color: "text-slate-600",
    bgColor: "bg-slate-100",
    borderColor: "border-slate-300",
    glowColor: "shadow-slate-200",
  },
  {
    value: "rare",
    label: "Rare",
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    borderColor: "border-blue-300",
    glowColor: "shadow-blue-200",
  },
  {
    value: "epic",
    label: "Épique",
    color: "text-purple-600",
    bgColor: "bg-purple-100",
    borderColor: "border-purple-300",
    glowColor: "shadow-purple-300",
  },
  {
    value: "legendary",
    label: "Légendaire",
    color: "text-amber-600",
    bgColor: "bg-gradient-to-r from-amber-100 to-yellow-100",
    borderColor: "border-amber-400",
    glowColor: "shadow-amber-300",
  },
];

// === TYPES DE RÈGLES DE DÉCOUVERTE ===
export type DiscoveryRuleType =
  | "notes_count"      // Nombre total de notes écrites
  | "emotion_streak"   // Écrire X fois avec la même émotion
  | "specific_emotion" // Écrire X notes avec une émotion spécifique
  | "daily_streak"     // X jours consécutifs d'écriture
  | "milestone";       // Événement spécial (premier mois, etc.)

export type MilestoneType =
  | "first_note"
  | "first_week"
  | "first_month"
  | "first_year"
  | "hundred_notes"
  | "anniversary";

export interface DiscoveryRule {
  type: DiscoveryRuleType;
  threshold: number;
  emotion?: string;      // Pour specific_emotion
  milestone?: MilestoneType; // Pour milestone
}

// === ANIMAL DU KAIDEX ===
export interface KaidexAnimal {
  id: string;
  name: string;
  slug: string;
  rarity: AnimalRarity;
  symbolism: string;     // Symbolique émotionnelle
  story: string;         // Légende poétique
  illustration_url?: string;
  silhouette_url?: string;
  emotion_affinity: string;
  discovery_rules: DiscoveryRule[];
  order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// === ANIMAL DÉCOUVERT PAR L'UTILISATEUR ===
export interface UserKaidexAnimal extends KaidexAnimal {
  user_kaidex_id: string;   // ID de la relation user_kaidex
  discovered_at: string;
  discovery_trigger?: string;
  times_associated: number;
  is_favorite: boolean;
}

// === DONNÉES DE COLLECTION (pour affichage) ===
export interface KaidexCollectionItem {
  animal: KaidexAnimal;
  isDiscovered: boolean;
  discoveredAt?: string;
  timesAssociated?: number;
  isFavorite?: boolean;
}

// === LIEN NOTE-ANIMAL ===
export type NoteType = "daily_entry" | "binder_note" | "journal_entry";

export interface NoteAnimalLink {
  id: string;
  user_id: string;
  animal_id: string;
  note_id: string;
  note_type: NoteType;
  linked_at: string;
  created_at: string;
  // Relations optionnelles
  animal?: KaidexAnimal;
}

// === STATISTIQUES UTILISATEUR ===
export interface UserKaidexStats {
  id: string;
  user_id: string;
  total_notes: number;
  current_streak: number;
  longest_streak: number;
  last_writing_date?: string;
  emotion_counts: Record<string, number>;
  first_note_at?: string;
  created_at: string;
  updated_at: string;
}

// === PROGRESSION ===
export interface KaidexProgress {
  totalAnimals: number;
  discoveredAnimals: number;
  percentage: number;
  byRarity: {
    rarity: AnimalRarity;
    total: number;
    discovered: number;
    percentage: number;
  }[];
}

// === DÉCOUVERTE (retour API) ===
export interface DiscoveryResult {
  animal_id: string;
  animal_name: string;
  animal_rarity: AnimalRarity;
}

// === FILTRES ===
export type KaidexSortBy = "order" | "rarity" | "discovered" | "name" | "favorite";

export interface KaidexFilters {
  rarity?: AnimalRarity;
  discovered?: boolean;    // true = découverts, false = non découverts, undefined = tous
  favorite?: boolean;
  sortBy: KaidexSortBy;
  searchQuery?: string;
}

// === ÉMOTIONS POUR AFFINITÉ ===
export const KAIDEX_EMOTIONS = [
  { value: "joy", label: "Joie", emoji: "😊" },
  { value: "sadness", label: "Tristesse", emoji: "😢" },
  { value: "courage", label: "Courage", emoji: "💪" },
  { value: "peace", label: "Paix", emoji: "🕊️" },
  { value: "hope", label: "Espoir", emoji: "🌟" },
  { value: "love", label: "Amour", emoji: "💕" },
  { value: "wisdom", label: "Sagesse", emoji: "🦉" },
  { value: "creativity", label: "Créativité", emoji: "🎨" },
  { value: "resilience", label: "Résilience", emoji: "🌱" },
  { value: "freedom", label: "Liberté", emoji: "🦋" },
  { value: "mystery", label: "Mystère", emoji: "🌙" },
  { value: "strength", label: "Force", emoji: "🦁" },
  { value: "patience", label: "Patience", emoji: "🐢" },
  { value: "curiosity", label: "Curiosité", emoji: "🦊" },
  { value: "loyalty", label: "Loyauté", emoji: "🐺" },
  { value: "transformation", label: "Transformation", emoji: "🦋" },
  { value: "intuition", label: "Intuition", emoji: "🦇" },
  { value: "playfulness", label: "Espièglerie", emoji: "🐿️" },
] as const;

export type KaidexEmotion = typeof KAIDEX_EMOTIONS[number]["value"];

// === OPTIONS DE TRI ===
export const KAIDEX_SORT_OPTIONS: { value: KaidexSortBy; label: string }[] = [
  { value: "order", label: "Par défaut" },
  { value: "rarity", label: "Par rareté" },
  { value: "discovered", label: "Découverts en premier" },
  { value: "name", label: "Alphabétique" },
  { value: "favorite", label: "Favoris en premier" },
];

// === COULEURS PAR RARETÉ (pour Tailwind) ===
export const RARITY_COLORS: Record<AnimalRarity, {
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




