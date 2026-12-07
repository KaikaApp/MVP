// ============================================
// TYPES EMMA - Kaika
// Modèle commun web / mobile : emma_conversations, emma_messages,
// emma_preferences et l'edge function emma-chat.
// Référence : lib/features/emma (Flutter).
// ============================================

/** Rôle affiché ; « emma » correspond à « assistant » en base. */
export type EmmaRole = "user" | "emma";

export interface EmmaMessage {
  id: string;
  role: EmmaRole;
  content: string;
  timestamp: Date;
  emotion?: string | null;
  isCrisis?: boolean;
  /** Message affiché seulement (limite de débit, service indisponible), jamais enregistré. */
  ephemeral?: boolean;
}

export interface EmmaConversation {
  id: string;
  title: string;
  lastMessagePreview: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Ligne emma_messages telle que lue en base. */
export interface EmmaMessageRow {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  emotion: string | null;
  is_crisis: boolean;
  created_at: string;
}

export const EMMA_MESSAGE_COLUMNS = "id, conversation_id, role, content, emotion, is_crisis, created_at";
export const EMMA_CONVERSATION_COLUMNS = "id, title, last_message_preview, created_at, updated_at";

// === Réglages (emma_preferences) ===

export type EmmaTone = "natural" | "gentle" | "direct" | "playful";

export const EMMA_TONES: { key: EmmaTone; label: string; description: string }[] = [
  { key: "natural", label: "Naturel", description: "Emma telle qu'elle est" },
  { key: "gentle", label: "Tout en douceur", description: "Plus posée, plus de place au silence" },
  { key: "direct", label: "Direct", description: "Va droit au but, sans détour" },
  { key: "playful", label: "Léger", description: "Plus joueuse, un peu d'humour" },
];

export interface EmmaPreferences {
  tone: EmmaTone;
  avoidedTopics: string[];
}

export const DEFAULT_EMMA_PREFERENCES: EmmaPreferences = { tone: "natural", avoidedTopics: [] };

/** Au-delà, la consigne se dilue et Emma la suit moins bien (borne serveur identique). */
export const EMMA_MAX_AVOIDED_TOPICS = 10;
export const EMMA_TOPIC_MAX_LENGTH = 60;

export function isEmmaTone(value: unknown): value is EmmaTone {
  return EMMA_TONES.some((t) => t.key === value);
}

// === État UI du widget ===

export type EmmaUIState =
  | "closed" // Widget masqué
  | "minimized" // Bouton flottant seul
  | "open" // Chat ouvert
  | "exercise" // Exercice en cours
  | "writing_prompts"; // Idées d'écriture

export type ExerciseType = "breathing" | "grounding";

export const EXERCISE_LABELS: Record<ExerciseType, { label: string; description: string }> = {
  breathing: { label: "Respiration", description: "Une respiration guidée pour t'apaiser" },
  grounding: { label: "Ancrage", description: "Un exercice sensoriel pour te recentrer" },
};

// === Limites de l'edge function emma-chat ===

export const EMMA_LIMITS = {
  MESSAGE_MAX_CHARS: 2000,
  HISTORY_MAX_ITEMS: 20,
  HISTORY_ITEM_MAX_CHARS: 1000,
  HISTORY_TOTAL_MAX_CHARS: 10000,
} as const;

// === Textes (repris du mobile) ===

export const EMMA_DEFAULT_TITLE = "Ma conversation";
export const EMMA_CLEARED_MESSAGE = "Conversation effacée. Comment puis-je t'aider ? 💜";

/** Réponse locale en cas de détresse (EmmaCrisisDetector.crisisResponse). */
export const EMMA_CRISIS_REPLY =
  "Je suis vraiment touchée que tu me confies ça, et je veux que tu saches " +
  "que tu n'es pas seul·e. 💜\n\n" +
  "Je ne suis pas un·e professionnel·le, et ce que tu ressens mérite une " +
  "écoute humaine. Si tu es en danger immédiat, appelle le 15 ou le " +
  "112. Tu peux aussi joindre le 3114 (numéro national de " +
  "prévention du suicide, 24h/24, gratuit et confidentiel).\n\n" +
  "En attendant, veux-tu que je t'ouvre la page SOS ou qu'on fasse " +
  "ensemble un exercice de respiration pour t'aider à traverser ce " +
  "moment ?";

/** Réponses rapides de l'écran d'accueil du chat (emma_page.dart). */
export const EMMA_QUICK_MESSAGES: { label: string; message: string }[] = [
  { label: "Je vais bien", message: "Je vais bien !" },
  { label: "Pas terrible", message: "Je ne me sens pas très bien" },
];

/** Idées d'écriture proposées par Emma (envoyées à l'éditeur de notes). */
export const EMMA_WRITING_PROMPTS: string[] = [
  "Qu'est-ce qui a pris le plus de place dans ta tête aujourd'hui ?",
  "Décris un moment récent où tu t'es senti·e en paix.",
  "Écris une lettre à la personne que tu étais il y a un an.",
  "Qu'aimerais-tu qu'on te dise, là, maintenant ?",
  "Trois petites choses qui t'ont fait du bien cette semaine.",
  "Qu'est-ce que tu portes en ce moment et que tu aimerais déposer ?",
  "Raconte un souvenir qui te fait sourire.",
  "Si ton émotion du jour avait une couleur et une forme, à quoi ressemblerait-elle ?",
  "De quoi as-tu besoin pour la semaine qui vient ?",
];

/** Tire `count` idées d'écriture distinctes. */
export function pickWritingPrompts(count = 3): string[] {
  const pool = [...EMMA_WRITING_PROMPTS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/** Titre d'une conversation : son premier message, sur 40 caractères. */
export function conversationTitleFrom(text: string): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean) return EMMA_DEFAULT_TITLE;
  return clean.length > 40 ? `${clean.slice(0, 40)}…` : clean;
}

export function rowToEmmaMessage(row: EmmaMessageRow): EmmaMessage {
  return {
    id: row.id,
    role: row.role === "user" ? "user" : "emma",
    content: row.content,
    timestamp: new Date(row.created_at),
    emotion: row.emotion,
    isCrisis: row.is_crisis,
  };
}

/**
 * Historique envoyé à emma-chat : 20 derniers messages au plus, chacun coupé à
 * 1000 caractères, 10 000 au total (les plus anciens sautent d'abord).
 */
export function buildEmmaHistory(
  messages: EmmaMessage[]
): { role: "user" | "assistant"; content: string; createdAt: string }[] {
  const items = messages
    .filter((m) => !m.ephemeral && m.content.trim())
    .slice(-EMMA_LIMITS.HISTORY_MAX_ITEMS)
    .map((m) => ({
      role: m.role === "user" ? ("user" as const) : ("assistant" as const),
      content: m.content.trim().slice(0, EMMA_LIMITS.HISTORY_ITEM_MAX_CHARS),
      createdAt: m.timestamp.toISOString(),
    }));
  let total = items.reduce((sum, i) => sum + i.content.length, 0);
  while (items.length > 0 && total > EMMA_LIMITS.HISTORY_TOTAL_MAX_CHARS) {
    total -= items.shift()!.content.length;
  }
  return items;
}
