export interface JournalEntry {
  id: string;
  user_id: string;
  title: string;
  content: string;
  mood: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  created_at: string;
}

// Journal quotidien - Une entrée par jour
export interface DailyEntry {
  id: string;
  user_id: string;
  date: string; // Format YYYY-MM-DD
  content: string;
  mood?: string;
  created_at: string;
  updated_at: string;
}

// Classeurs (Livres)
export interface Binder {
  id: string;
  user_id: string;
  name: string;
  slug: string; // URL-safe identifier (ex: "mon-classeur-a7x3")
  description?: string;
  icon?: string;
  icon_image?: string; // URL de l'image d'icône (remplace emoji)
  cover_image?: string; // URL de l'image de couverture
  color?: string;
  order: number;
  created_at: string;
  updated_at: string;
}

// Dossiers (Chapitres/Sections)
export interface BinderFolder {
  id: string;
  user_id: string;
  binder_id: string;
  parent_id?: string | null;
  title: string;
  order: number;
  created_at: string;
  updated_at: string;
}

// Notes / Entrées de journal
export interface BinderNote {
  id: string;
  user_id: string;
  binder_id: string;
  folder_id?: string | null;
  title: string;
  content: string; // Format JSON (Rich Text) ou Markdown
  emotions?: string[];
  tags?: string[];
  media?: {
    id: string;
    type: "image" | "audio" | "video";
    url: string;
    name: string;
  }[];
  date: string;
  is_favorite: boolean;
  is_archived: boolean;
  order: number;
  created_at: string;
  updated_at: string;
}

export type Mood =
  | "happy"
  | "sad"
  | "calm"
  | "excited"
  | "anxious"
  | "grateful"
  | "inspired"
  | "reflective"
  | "loved"
  | "peaceful";

export const MOODS: { value: Mood; label: string; emoji: string }[] = [
  { value: "happy", label: "Heureux", emoji: "😊" },
  { value: "sad", label: "Triste", emoji: "😢" },
  { value: "calm", label: "Calme", emoji: "😌" },
  { value: "excited", label: "Excité", emoji: "🤩" },
  { value: "anxious", label: "Anxieux", emoji: "😰" },
  { value: "grateful", label: "Reconnaissant", emoji: "🙏" },
  { value: "inspired", label: "Inspiré", emoji: "✨" },
  { value: "reflective", label: "Réfléchi", emoji: "🤔" },
  { value: "loved", label: "Aimé", emoji: "💕" },
  { value: "peaceful", label: "Paisible", emoji: "🕊️" },
];

// =====================================================
// RITUELS D'ÉCRITURE
// =====================================================

// Types de rituels disponibles
export type RitualType = "question" | "phrase" | "theme" | "starter" | "letter";

// Catégories thématiques/émotionnelles
export type RitualCategory = 
  | "emotion" 
  | "creativity" 
  | "gratitude" 
  | "reflection" 
  | "memory" 
  | "dream" 
  | "relationship" 
  | "growth";

// Niveau de difficulté (profondeur émotionnelle)
export type RitualDifficulty = 1 | 2 | 3;

// Rituel d'écriture
export interface WritingRitual {
  id: string;
  type: RitualType;
  content: string;
  category: RitualCategory;
  difficulty: RitualDifficulty;
  tags: string[];
  emoji: string;
  usage_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Historique d'utilisation des rituels par l'utilisateur
export interface UserRitualHistory {
  id: string;
  user_id: string;
  ritual_id: string;
  used_at: string;
  completed: boolean;
  journal_entry_id?: string;
  rating?: 1 | 2 | 3 | 4 | 5;
}

// Labels pour les types de rituels
export const RITUAL_TYPE_LABELS: Record<RitualType, { label: string; description: string }> = {
  question: { label: "Question", description: "Une question pour explorer tes pensées" },
  phrase: { label: "Phrase à compléter", description: "Continue cette phrase..." },
  theme: { label: "Thème", description: "Un thème pour inspirer ton écriture" },
  starter: { label: "Début de texte", description: "Un début pour lancer ton récit" },
  letter: { label: "Lettre", description: "Écris une lettre à..." },
};

// Labels pour les catégories
export const RITUAL_CATEGORY_LABELS: Record<RitualCategory, { label: string; emoji: string }> = {
  emotion: { label: "Émotions", emoji: "💭" },
  creativity: { label: "Créativité", emoji: "🎨" },
  gratitude: { label: "Gratitude", emoji: "🙏" },
  reflection: { label: "Réflexion", emoji: "🤔" },
  memory: { label: "Souvenirs", emoji: "📸" },
  dream: { label: "Rêves", emoji: "🌙" },
  relationship: { label: "Relations", emoji: "💕" },
  growth: { label: "Croissance", emoji: "🌱" },
};

// =====================================================
// ÉLAN D'ÉCRITURE (Momentum)
// =====================================================

// Données pour calculer l'élan d'écriture
export interface MomentumData {
  score: number; // 0-100
  daysWrittenThisWeek: number;
  streak: number;
  trend: "up" | "stable" | "down";
  lastWrittenAt: string | null;
}

// État de l'utilisateur basé sur son activité
export type UserActivityState = "new" | "inactive" | "active";

// Critères pour déterminer l'état
export interface UserActivityCriteria {
  totalEntries: number;
  daysSinceLastEntry: number | null;
  entriesThisWeek: number;
}

