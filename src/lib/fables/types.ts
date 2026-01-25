// ============================================
// TYPES FABLES - Kaika
// ============================================

// === CATÉGORIES ===
export type FableCategory = 
  | "romantic"    // Romantique
  | "fantasy"     // Fantastique
  | "real"        // Réel
  | "poetry"      // Poésie
  | "other";      // Autres

export const FABLE_CATEGORIES: { value: FableCategory; label: string; emoji: string; color: string }[] = [
  { value: "romantic", label: "Romantique", emoji: "💕", color: "rose" },
  { value: "fantasy", label: "Fantastique", emoji: "✨", color: "lilas" },
  { value: "real", label: "Réel", emoji: "🌿", color: "green" },
  { value: "poetry", label: "Poésie", emoji: "🌙", color: "gold" },
  { value: "other", label: "Autres", emoji: "📚", color: "cream" },
];

// === LONGUEUR ===
export type FableLength = "short" | "medium" | "long";

export const FABLE_LENGTHS: { value: FableLength; label: string; maxWords: number; readingTime: string }[] = [
  { value: "short", label: "Court", maxWords: 1000, readingTime: "< 5 min" },
  { value: "medium", label: "Moyen", maxWords: 5000, readingTime: "5-15 min" },
  { value: "long", label: "Long", maxWords: Infinity, readingTime: "> 15 min" },
];

// === CHAPITRES ===
export interface FableChapter {
  id: string;
  fable_id: string;
  title: string;
  content: string; // Format texte ou rich text JSON
  order: number;
  created_at: string;
  updated_at: string;
}

// === FABLE ===
export interface Fable {
  id: string;
  user_id: string;
  title: string;
  slug: string; // URL-safe identifier
  category: FableCategory;
  cover_image?: string; // URL de l'image de couverture
  excerpt?: string; // Extrait (premier paragraphe ou personnalisé)
  is_anonymous: boolean; // Auteur anonyme ou visible
  is_published: boolean; // Publié ou brouillon
  word_count: number; // Nombre de mots total
  reading_time: number; // Temps de lecture estimé (en minutes)
  likes_count: number; // Nombre de likes
  saves_count: number; // Nombre de favoris
  views_count: number; // Nombre de vues
  created_at: string;
  updated_at: string;
  published_at?: string; // Date de publication
  
  // Relations (optionnel, pour les jointures)
  chapters?: FableChapter[];
  author?: FableAuthor;
}

// === AUTEUR (vue simplifiée) ===
export interface FableAuthor {
  id: string;
  name: string;
  avatar_url?: string;
}

// === LIKE ===
export interface FableLike {
  id: string;
  user_id: string;
  fable_id: string;
  created_at: string;
}

// === FAVORIS (SAVE) ===
export interface FableSave {
  id: string;
  user_id: string;
  fable_id: string;
  created_at: string;
}

// === VUE ===
export interface FableView {
  id: string;
  user_id?: string; // Peut être null pour les vues anonymes
  fable_id: string;
  chapter_id?: string; // Optionnel : dernier chapitre lu
  reading_progress: number; // 0-100 pourcentage
  created_at: string;
  updated_at: string;
}

// === QUESTION DE LA SEMAINE ===
export interface WeeklyQuestion {
  id: string;
  question: string;
  week_start: string; // Date de début de la semaine (lundi)
  week_end: string; // Date de fin de la semaine (dimanche)
  is_active: boolean;
  created_at: string;
  answers_count: number; // Nombre de réponses
}

// === RÉPONSE À LA QUESTION ===
export interface WeeklyAnswer {
  id: string;
  user_id: string;
  question_id: string;
  content: string; // 280-500 caractères max
  is_hidden: boolean; // Masqué par modération
  reports_count: number; // Nombre de signalements
  reactions: WeeklyAnswerReactions;
  created_at: string;
  updated_at: string;
}

export interface WeeklyAnswerReactions {
  heart: number; // ❤️
  sparkle: number; // ✨
  seedling: number; // 🌱
}

export type WeeklyReactionType = "heart" | "sparkle" | "seedling";

export const WEEKLY_REACTIONS: { type: WeeklyReactionType; emoji: string; label: string }[] = [
  { type: "heart", emoji: "❤️", label: "Cœur" },
  { type: "sparkle", emoji: "✨", label: "Étincelle" },
  { type: "seedling", emoji: "🌱", label: "Pousse" },
];

// === RÉACTION UTILISATEUR ===
export interface WeeklyUserReaction {
  id: string;
  user_id: string;
  answer_id: string;
  reaction_type: WeeklyReactionType;
  created_at: string;
}

// === SIGNALEMENT ===
export interface FableReport {
  id: string;
  user_id: string;
  fable_id?: string;
  answer_id?: string;
  reason: ReportReason;
  details?: string;
  status: ReportStatus;
  created_at: string;
  resolved_at?: string;
}

export type ReportReason = 
  | "inappropriate"  // Contenu inapproprié
  | "harassment"     // Harcèlement
  | "spam"           // Spam
  | "hate_speech"    // Discours de haine
  | "other";         // Autre

export type ReportStatus = "pending" | "reviewed" | "dismissed" | "action_taken";

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "inappropriate", label: "Contenu inapproprié" },
  { value: "harassment", label: "Harcèlement" },
  { value: "spam", label: "Spam" },
  { value: "hate_speech", label: "Discours de haine" },
  { value: "other", label: "Autre" },
];

// === TRI DES FABLES ===
export type FableSortBy = 
  | "recent"      // Les plus récentes
  | "popular"     // Les plus aimées
  | "saved"       // Les plus enregistrées
  | "category"    // Par catégorie
  | "length";     // Par longueur

export const FABLE_SORT_OPTIONS: { value: FableSortBy; label: string }[] = [
  { value: "recent", label: "Les plus récentes" },
  { value: "popular", label: "Les plus aimées" },
  { value: "saved", label: "Les plus enregistrées" },
  { value: "category", label: "Par catégorie" },
  { value: "length", label: "Par longueur" },
];

// === FILTRES ===
export interface FableFilters {
  category?: FableCategory;
  length?: FableLength;
  sortBy: FableSortBy;
  searchQuery?: string;
  onlyMine?: boolean; // Uniquement mes fables
  onlyFavorites?: boolean; // Uniquement les favoris
  onlyDrafts?: boolean; // Uniquement les brouillons
}

// === ÉTAT DE CRÉATION ===
export interface FableEditorState {
  step: 1 | 2 | 3; // Étape du processus
  fable: Partial<Fable>;
  chapters: FableChapter[];
  isPreview: boolean;
  isSaving: boolean;
  errors: Record<string, string>;
}

// === POSITION DE LECTURE ===
export interface ReadingPosition {
  fableId: string;
  chapterId: string;
  scrollPosition: number;
  lastRead: string;
}

// === CARD DATA (pour le flux) ===
export interface FableCardData extends Fable {
  isLiked: boolean;
  isSaved: boolean;
  authorName: string;
  firstChapterExcerpt: string;
}




