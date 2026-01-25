// ============================================
// CONSTANTES ATELIER - Kaika
// ============================================

import type { AtelierItemType, ItemRarity } from "./types";

// === ITEMS PAR DÉFAUT (utilisés avant le chargement depuis Supabase) ===

// Thèmes de base (gratuits)
export const DEFAULT_THEMES = [
  {
    slug: "papier-cream",
    name: "Papier Crème",
    cssClass: "journal-theme-paper-cream",
    isDefault: true,
  },
  {
    slug: "papier-rose",
    name: "Papier Rose",
    cssClass: "journal-theme-paper-rose",
  },
  {
    slug: "papier-lilas",
    name: "Papier Lilas",
    cssClass: "journal-theme-paper-lilas",
  },
  {
    slug: "minimal",
    name: "Minimal",
    cssClass: "journal-theme-minimal",
  },
] as const;

// Cadres de base (gratuits)
export const DEFAULT_FRAMES = [
  {
    slug: "none",
    name: "Sans Cadre",
    cssClass: "journal-frame-none",
    isDefault: true,
  },
  {
    slug: "simple-rose",
    name: "Cadre Rose",
    cssClass: "journal-frame-rose",
  },
  {
    slug: "simple-gold",
    name: "Cadre Doré",
    cssClass: "journal-frame-gold",
  },
] as const;

// Stickers emoji de base (gratuits)
export const DEFAULT_EMOJI_STICKERS = [
  "🌸", "✨", "🫶", "☕️", "🌙", "🌿", 
  "📌", "💛", "🕯️", "🎀", "🧠", "📝"
] as const;

// === ORDRE DE RARETÉ (pour le tri) ===
export const RARITY_ORDER: Record<ItemRarity, number> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
};

// === ORDRE DES TYPES (pour le tri et la navigation) ===
export const TYPE_ORDER: Record<AtelierItemType, number> = {
  theme: 1,
  paper: 2,
  frame: 3,
  ambiance: 4,
  sticker: 5,
  totem: 6,
};

// === COULEURS PAR SAISON ===
export const SEASON_COLORS = {
  winter: {
    primary: "#e8f4fc",
    secondary: "#b8d4e8",
    accent: "#5c9dc0",
  },
  spring: {
    primary: "#f8fff5",
    secondary: "#c8e6c9",
    accent: "#66bb6a",
  },
  summer: {
    primary: "#fffde7",
    secondary: "#fff59d",
    accent: "#fbc02d",
  },
  autumn: {
    primary: "#fff3e0",
    secondary: "#ffcc80",
    accent: "#ef6c00",
  },
  special: {
    primary: "#f3e5f5",
    secondary: "#ce93d8",
    accent: "#9c27b0",
  },
} as const;

// === ANIMATION DURATIONS ===
export const ANIMATION_DURATIONS = {
  fast: 0.15,
  normal: 0.3,
  slow: 0.5,
  verySlow: 0.8,
} as const;

// === CACHE KEYS ===
export const CACHE_KEYS = {
  allItems: "atelier_all_items",
  userInventory: "atelier_user_inventory",
  userCustomization: "atelier_user_customization",
  allPacks: "atelier_all_packs",
  kaikaPlusStatus: "atelier_kaika_plus",
} as const;

// === STORAGE KEYS (localStorage) ===
export const STORAGE_KEYS = {
  lastViewedTab: "atelier_last_tab",
  filters: "atelier_filters",
  sortBy: "atelier_sort_by",
} as const;

// === PAGINATION ===
export const PAGINATION = {
  itemsPerPage: 24,
  packsPerPage: 12,
} as const;

// === MESSAGES ===
export const MESSAGES = {
  // Succès
  itemAcquired: "Élément ajouté à votre collection !",
  packAcquired: "Pack débloqué avec succès !",
  customizationSaved: "Personnalisation enregistrée",
  favoriteAdded: "Ajouté aux favoris",
  favoriteRemoved: "Retiré des favoris",
  
  // Erreurs
  notEnoughPermission: "Cet élément nécessite Kaika+",
  packNotAvailable: "Ce pack n'est plus disponible",
  itemAlreadyOwned: "Vous possédez déjà cet élément",
  errorLoading: "Erreur lors du chargement",
  errorSaving: "Erreur lors de la sauvegarde",
  
  // Info
  freeItem: "Gratuit",
  kaikaPlusRequired: "Kaika+ requis",
  limitedTime: "Durée limitée",
  exclusive: "Exclusif",
} as const;

// === TOTEM DESCRIPTIONS POÉTIQUES ===
export const TOTEM_QUOTES: Record<string, string> = {
  "totem-plume": "« L'encre coule comme les pensées, libre et fluide. »",
  "totem-pierre-lune": "« Dans la nuit, l'intuition éclaire les chemins cachés. »",
  "totem-flamme": "« La passion consume les doutes et forge la volonté. »",
  "totem-graine": "« Chaque fin est un nouveau commencement. »",
  "totem-etoile-filante": "« Les vœux murmurés aux étoiles touchent l'infini. »",
  "totem-lotus": "« La beauté émerge des eaux troubles de l'existence. »",
  "totem-renard-hiver": "« L'adaptabilité est la plus grande des forces. »",
  "totem-phenix": "« Des cendres du passé naît un avenir radieux. »",
  "totem-hibou": "« La sagesse se trouve dans le silence de la nuit. »",
};

// === NOMBRES POUR L'AFFICHAGE ===
export const DISPLAY_NUMBERS = {
  maxStickersActive: 5,
  maxFavorites: 50,
  previewAnimationDelay: 0.05,
  gridColumns: {
    mobile: 2,
    tablet: 3,
    desktop: 4,
    wide: 5,
  },
} as const;

// === BREAKPOINTS (cohérents avec Tailwind) ===
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;


