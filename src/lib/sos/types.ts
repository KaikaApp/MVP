// Types pour la fonctionnalité SOS Communautaire

export type SOSRequestStatus = 'waiting' | 'matched' | 'closed' | 'cancelled' | 'expired';
export type SOSConversationStatus = 'active' | 'ended' | 'reported';
export type SOSReportReason = 'inappropriate' | 'harassment' | 'dangerous' | 'spam' | 'other';
export type SOSReportStatus = 'pending' | 'reviewed' | 'actioned' | 'dismissed';

// === Entités principales ===

export interface SOSListenerStatus {
  user_id: string;
  is_available: boolean;
  available_since: string | null;
  max_concurrent_chats: number;
  total_conversations: number;
  average_rating: number;
  created_at: string;
  updated_at: string;
}

export interface SOSRequest {
  id: string;
  user_id: string;
  status: SOSRequestStatus;
  charter_accepted_at: string;
  matched_at: string | null;
  closed_at: string | null;
  created_at: string;
}

export interface SOSConversation {
  id: string;
  request_id: string;
  requester_id: string;
  listener_id: string;
  requester_display_name: string | null;
  listener_display_name: string | null;
  status: SOSConversationStatus;
  audio_enabled: boolean;
  started_at: string;
  ended_at: string | null;
  ended_by: string | null;
  duration_seconds: number | null;
  created_at: string;
}

export interface SOSMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_system_message: boolean;
  created_at: string;
}

export interface SOSReport {
  id: string;
  conversation_id: string;
  reporter_id: string;
  reported_user_id: string;
  reason: SOSReportReason;
  description: string | null;
  status: SOSReportStatus;
  reviewed_at: string | null;
  reviewed_by: string | null;
  action_taken: string | null;
  created_at: string;
}

export interface SOSBlock {
  id: string;
  blocker_id: string;
  blocked_id: string;
  conversation_id: string | null;
  created_at: string;
}

export interface SOSConversationRating {
  id: string;
  conversation_id: string;
  rater_id: string;
  rating: number | null;
  was_helpful: boolean | null;
  created_at: string;
}

// === États UI ===

export type SOSUIState = 
  | 'idle'              // Pas de demande/conversation active
  | 'accepting_charter' // Affichage de la charte à accepter
  | 'waiting'           // Recherche d'un écoutant
  | 'matched'           // Mise en relation établie
  | 'in_conversation'   // Conversation en cours
  | 'ended'             // Conversation terminée
  | 'reporting'         // Signalement en cours
  | 'rating';           // Évaluation post-conversation

export type SOSListenerUIState =
  | 'offline'           // Non disponible pour écouter
  | 'available'         // Disponible et en attente
  | 'in_conversation'   // En conversation active
  | 'max_reached';      // Limite de conversations atteinte

// === Payloads API ===

export interface CreateSOSRequestPayload {
  displayName?: string;
}

export interface AcceptSOSRequestPayload {
  requestId: string;
  displayName?: string;
}

export interface SendSOSMessagePayload {
  conversationId: string;
  content: string;
}

export interface EndSOSConversationPayload {
  conversationId: string;
}

export interface CreateSOSReportPayload {
  conversationId: string;
  reportedUserId: string;
  reason: SOSReportReason;
  description?: string;
}

export interface BlockSOSUserPayload {
  blockedUserId: string;
  conversationId?: string;
}

export interface RateSOSConversationPayload {
  conversationId: string;
  rating?: number;
  wasHelpful?: boolean;
}

// === Réponses API ===

export interface SOSRequestResponse {
  success: boolean;
  data?: SOSRequest;
  error?: string;
}

export interface SOSConversationResponse {
  success: boolean;
  data?: SOSConversation;
  error?: string;
}

export interface SOSMatchResponse {
  success: boolean;
  data?: {
    conversation: SOSConversation;
    partnerDisplayName: string;
  };
  error?: string;
}

// === Configuration ===

export const SOS_CONFIG = {
  // Durée max d'attente avant expiration (en ms)
  MAX_WAITING_TIME: 15 * 60 * 1000, // 15 minutes
  
  // Intervalle de polling pour vérifier le matching (en ms)
  POLLING_INTERVAL: 3000, // 3 secondes
  
  // Nombre max de conversations simultanées pour un écoutant
  MAX_CONCURRENT_CHATS: 3,
  
  // Mots-clés qui déclenchent les ressources externes
  CRITICAL_KEYWORDS: [
    'suicide', 'suicider', 'mourir', 'me tuer', 'en finir',
    'automutilation', 'me faire du mal', 'plus envie de vivre',
    'overdose', 'médicaments', 'sauter', 'me jeter'
  ],
  
  // Ressources d'urgence
  EMERGENCY_RESOURCES: {
    title: "Ressources d'aide",
    message: "Si tu traverses un moment très difficile, des professionnels sont disponibles 24h/24 :",
    links: [
      { name: "SOS Amitié", phone: "09 72 39 40 50", description: "Écoute 24h/24" },
      { name: "Fil Santé Jeunes", phone: "0 800 235 236", description: "Gratuit et anonyme" },
      { name: "3114", phone: "3114", description: "Numéro national de prévention du suicide" },
    ]
  }
} as const;

// === Messages système ===

export const SOS_MESSAGES = {
  // Charte de bienveillance
  charter: {
    title: "Charte de bienveillance",
    points: [
      "🤝 Écoute bienveillante et non jugeante",
      "🔒 Respect de la confidentialité",
      "⚠️ Pas de conseils médicaux, juridiques ou thérapeutiques",
      "💜 Respect mutuel et anonymat partiel (prénom/pseudo)",
      "🚨 Possibilité de signaler tout comportement inapproprié"
    ],
    disclaimer: "Cet espace est un lieu d'écoute entre utilisateurs. Ce n'est pas un service médical ou d'urgence."
  },
  
  // Messages système dans le chat
  system: {
    connectionEstablished: "Tu es maintenant connecté·e avec une oreille bienveillante. Prends ton temps.",
    conversationEnded: "La conversation a été terminée.",
    partnerLeft: "L'autre personne a quitté la conversation.",
    resourcesSuggestion: "Des ressources professionnelles sont disponibles si tu en as besoin.",
  },
  
  // Messages UI
  ui: {
    waitingTitle: "Recherche en cours...",
    waitingMessage: "Nous recherchons une oreille bienveillante pour toi.",
    noListenerTitle: "Personne n'est disponible",
    noListenerMessage: "Nos écoutants sont tous occupés. Réessaie dans quelques minutes.",
    listenerModeTitle: "Mode écoute activé",
    listenerModeMessage: "Tu recevras une notification quand quelqu'un aura besoin de parler.",
  },
  
  // Raisons de signalement
  reportReasons: {
    inappropriate: "Comportement inapproprié",
    harassment: "Harcèlement",
    dangerous: "Propos dangereux",
    spam: "Spam / Publicité",
    other: "Autre"
  }
} as const;

// === Helpers ===

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function containsCriticalKeywords(text: string): boolean {
  const lowerText = text.toLowerCase();
  return SOS_CONFIG.CRITICAL_KEYWORDS.some(keyword => 
    lowerText.includes(keyword.toLowerCase())
  );
}

export function getAnonymousDisplayName(name?: string | null): string {
  if (name && name.trim()) {
    // Prendre juste le prénom ou les 2 premiers mots
    return name.trim().split(' ').slice(0, 2).join(' ');
  }
  // Générer un pseudo aléatoire doux
  const adjectives = ['Doux', 'Gentil', 'Calme', 'Serein', 'Bienveillant'];
  const nouns = ['Papillon', 'Nuage', 'Étoile', 'Fleur', 'Rayon'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  return `${adj} ${noun}`;
}




