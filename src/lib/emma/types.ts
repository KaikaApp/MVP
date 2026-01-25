// Types pour Emma - Bot émotionnel bienveillant

// === Émotions ===

export type EmotionPrimary = 
  | "tristesse" 
  | "stress" 
  | "colère" 
  | "joie" 
  | "vide" 
  | "confusion"
  | "peur"
  | "fatigue"
  | "espoir"
  | "gratitude";

export type EmotionIntensity = 1 | 2 | 3 | 4 | 5;

export type RiskLevel = "low" | "medium" | "high";

// === Exercices ===

export type ExerciseType = "breathing" | "grounding" | "reframing";

export interface EmmaExercise {
  exercise_type: ExerciseType;
  instruction: string;
  duration_seconds?: number;
}

// === Analyse émotionnelle ===

export interface EmotionalAnalysis {
  emotion_primary: EmotionPrimary;
  emotion_intensity: EmotionIntensity;
  keywords: string[];
  risk_level: RiskLevel;
  suggest_exercise: boolean;
  suggest_sos: boolean;
}

// === Messages ===

export interface EmmaMessage {
  id: string;
  role: "user" | "emma";
  content: string;
  timestamp: Date;
  analysis?: EmotionalAnalysis;
  exercise?: EmmaExercise;
  writing_prompts?: string[];
}

// === État utilisateur ===

export type UserState = "writing" | "idle" | "blocked";

// === Contexte de requête ===

export interface EmmaRequestContext {
  feature: "Emma";
  user_state: UserState;
  history_summary: string;
}

export interface EmmaRequest {
  user_text: string;
  declared_mood?: string;
  context: EmmaRequestContext;
}

// === Réponse Gemini structurée ===

export interface EmmaGeminiResponse {
  response: string;
  analysis: EmotionalAnalysis;
  exercise?: EmmaExercise;
  writing_prompts?: string[];
}

// === Résumé émotionnel (stocké en base) ===

export interface EmmaEmotionalSummary {
  id: string;
  user_id: string;
  session_id: string;
  emotion_primary: EmotionPrimary | null;
  emotion_intensity: EmotionIntensity | null;
  keywords: string[];
  risk_level: RiskLevel | null;
  exercises_suggested: number;
  writing_prompts_generated: number;
  sos_suggested: boolean;
  created_at: string;
}

// === État UI ===

export type EmmaUIState = 
  | "closed"           // Widget fermé
  | "minimized"        // Widget visible mais chat fermé
  | "open"             // Chat ouvert
  | "exercise"         // Exercice en cours
  | "writing_prompts"; // Suggestions d'écriture affichées

// === Configuration ===

export const EMMA_CONFIG = {
  // Nombre max de messages en mémoire pour le résumé
  MAX_HISTORY_MESSAGES: 10,
  
  // Durée d'une session Emma (en ms) - 30 minutes
  SESSION_DURATION: 30 * 60 * 1000,
  
  // Délai avant suggestion proactive (en ms) - désactivé pour l'instant
  PROACTIVE_DELAY: null,
  
  // Durées des exercices de respiration (en secondes)
  BREATHING_DURATIONS: {
    inhale: 4,
    hold: 4,
    exhale: 6,
  },
  
  // Mots-clés critiques pour détection de détresse
  CRITICAL_KEYWORDS: [
    "suicide", "suicider", "mourir", "me tuer", "en finir",
    "automutilation", "me faire du mal", "plus envie de vivre",
    "désespoir", "sans issue", "tout arrêter"
  ],
  
  // Ressources d'urgence (réutilise la config SOS)
  EMERGENCY_RESOURCES: {
    title: "Tu n'es pas seul(e)",
    message: "Si tu traverses un moment très difficile, des professionnels sont disponibles 24h/24 :",
    links: [
      { name: "SOS Amitié", phone: "09 72 39 40 50", description: "Écoute 24h/24" },
      { name: "Fil Santé Jeunes", phone: "0 800 235 236", description: "Gratuit et anonyme" },
      { name: "3114", phone: "3114", description: "Numéro national de prévention du suicide" },
    ]
  }
} as const;

// === Labels ===

export const EMOTION_LABELS: Record<EmotionPrimary, { label: string; emoji: string }> = {
  tristesse: { label: "Tristesse", emoji: "😢" },
  stress: { label: "Stress", emoji: "😰" },
  colère: { label: "Colère", emoji: "😤" },
  joie: { label: "Joie", emoji: "😊" },
  vide: { label: "Vide", emoji: "😶" },
  confusion: { label: "Confusion", emoji: "😵‍💫" },
  peur: { label: "Peur", emoji: "😨" },
  fatigue: { label: "Fatigue", emoji: "😴" },
  espoir: { label: "Espoir", emoji: "🌱" },
  gratitude: { label: "Gratitude", emoji: "🙏" },
};

export const EXERCISE_LABELS: Record<ExerciseType, { label: string; emoji: string; description: string }> = {
  breathing: { 
    label: "Respiration", 
    emoji: "🌬️", 
    description: "Un exercice de respiration guidée pour t'apaiser" 
  },
  grounding: { 
    label: "Ancrage", 
    emoji: "🌿", 
    description: "Un exercice sensoriel pour te recentrer" 
  },
  reframing: { 
    label: "Recadrage", 
    emoji: "💭", 
    description: "Une question douce pour changer de perspective" 
  },
};

// === Helpers ===

export function containsCriticalKeywords(text: string): boolean {
  const lowerText = text.toLowerCase();
  return EMMA_CONFIG.CRITICAL_KEYWORDS.some(keyword => 
    lowerText.includes(keyword.toLowerCase())
  );
}

export function generateSessionId(): string {
  return `emma_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function summarizeHistory(messages: EmmaMessage[]): string {
  if (messages.length === 0) return "Début de la conversation";
  
  const lastMessages = messages.slice(-5);
  const emotions = lastMessages
    .filter(m => m.analysis?.emotion_primary)
    .map(m => m.analysis!.emotion_primary);
  
  const uniqueEmotions = [...new Set(emotions)];
  
  if (uniqueEmotions.length === 0) {
    return "Conversation en cours, émotions non encore identifiées";
  }
  
  return `Émotions détectées : ${uniqueEmotions.join(", ")}. ${messages.length} messages échangés.`;
}


