// ============================================
// TYPES SOS - Kaika
// Modèle commun web / mobile (sos_rooms, sos_messages, sos_listeners,
// sos_reports, sos_suspensions, sos_room_ratings ; RPC claim_sos_room et
// close_sos_room). Référence : lib/features/sos/data/sos_repository.dart.
// ============================================

export type SOSIntent = "talk" | "listen" | "calm" | "company";

export const SOS_INTENTS: { key: SOSIntent; label: string; emoji: string }[] = [
  { key: "talk", label: "J'ai besoin de parler", emoji: "💬" },
  { key: "listen", label: "Je veux juste être écouté", emoji: "👂" },
  { key: "calm", label: "J'ai besoin de me calmer", emoji: "🌊" },
  { key: "company", label: "Je ne veux pas rester seul", emoji: "🤝" },
];

export function intentLabel(intent: string | null | undefined): string {
  return SOS_INTENTS.find((i) => i.key === intent)?.label ?? "Besoin de parler";
}

export function intentEmoji(intent: string | null | undefined): string {
  return SOS_INTENTS.find((i) => i.key === intent)?.emoji ?? "💬";
}

export type SOSRoomStatus = "waiting" | "active" | "closed";

export interface SOSRoom {
  id: string;
  owner_id: string;
  listener_id: string | null;
  intent: SOSIntent | null;
  status: SOSRoomStatus;
  created_at: string;
  opened_at: string | null;
  closed_at?: string | null;
}

export const SOS_ROOM_COLUMNS = "id, owner_id, listener_id, intent, status, created_at, opened_at, closed_at";

export interface SOSMessage {
  id: string;
  room_id: string;
  owner_id: string;
  content: string;
  created_at: string;
}

export const SOS_MESSAGE_COLUMNS = "id, room_id, owner_id, content, created_at";

export interface SOSListener {
  charter_accepted_at: string;
  is_available: boolean;
  charter_version: number;
}

/** Version courante de la charte écoutant (sos_charter_version()). */
export const SOS_CHARTER_VERSION = 2;

/** Durée d'un échange (sos_room_expires_at). */
export const SOS_SESSION_MINUTES = 30;
export const SOS_MESSAGE_MAX_LENGTH = 2000;

/** Charte écoutant v2 (sos_room.dart). */
export const SOS_LISTENER_CHARTER: { title: string; text: string; emoji: string }[] = [
  {
    emoji: "👂",
    title: "Écouter sans juger",
    text: "Accueillir ce que l'autre vit, sans conseil imposé ni jugement.",
  },
  {
    emoji: "🔒",
    title: "Respecter l'anonymat",
    text: "Ne jamais demander ni donner de nom, de numéro, d'adresse ou de réseau.",
  },
  {
    emoji: "🩺",
    title: "Ne pas se substituer à un professionnel",
    text: "Vous êtes une présence bienveillante, pas un thérapeute ni un médecin.",
  },
  {
    emoji: "🚨",
    title: "Orienter en cas de danger",
    text: "Si la personne est en danger : 3114 (prévention du suicide), 15 (SAMU), 112, 119 (enfance en danger).",
  },
  {
    emoji: "🚩",
    title: "Signaler ce qui ne va pas",
    text: "Un comportement déplacé se signale ; l'équipe Kaika examine chaque signalement.",
  },
  {
    emoji: "💜",
    title: "Prendre soin de vous",
    text: "Vous pouvez terminer un échange à tout moment, et faire une pause quand il le faut.",
  },
];

/** Moment où l'échange se ferme (opened_at + 30 min). */
export function roomExpiresAt(room: Pick<SOSRoom, "opened_at">): number | null {
  if (!room.opened_at) return null;
  return new Date(room.opened_at).getTime() + SOS_SESSION_MINUTES * 60_000;
}

/** Secondes restantes avant la fermeture (0 si expiré). */
export function secondsLeft(room: Pick<SOSRoom, "opened_at">, now = Date.now()): number {
  const end = roomExpiresAt(room);
  if (end === null) return SOS_SESSION_MINUTES * 60;
  return Math.max(0, Math.floor((end - now) / 1000));
}

export function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Erreurs des garde-fous SOS → messages (sos_repository.dart). */
export function sosErrorMessage(error: unknown): string {
  const e = (error ?? {}) as { code?: string; message?: string; details?: string };
  const blob = `${e.code ?? ""} ${e.message ?? ""} ${e.details ?? ""}`;
  if (blob.includes("not_a_listener")) return "Seuls les écoutants engagés peuvent répondre à une demande.";
  if (blob.includes("room_taken")) return "Quelqu'un vient de prendre cette demande.";
  if (blob.includes("room_not_found")) return "Cette demande n'existe plus.";
  if (blob.includes("cannot_support_self")) return "Vous ne pouvez pas répondre à votre propre demande.";
  if (blob.includes("not_a_participant")) return "Vous ne participez pas à cet échange.";
  if (blob.includes("listener_suspended")) {
    return "Votre écoute est suspendue après des signalements. L'équipe Kaika revient vers vous.";
  }
  if (blob.includes("sos_room_already_open")) return "Vous avez déjà une demande en cours.";
  if (blob.includes("sos_daily_limit")) {
    return "Vous avez fait plusieurs demandes aujourd'hui. Si c'est urgent, le 3114 répond jour et nuit, ou appelez le 15.";
  }
  if (blob.includes("sos_contact_details")) {
    return "Pas de numéro ni d'e-mail dans un échange : l'anonymat protège tout le monde.";
  }
  if (e.code === "42501") return "Cet échange est terminé.";
  if (blob.includes("cannot_block_self")) return "Vous ne pouvez pas vous bloquer vous-même.";
  return "Une erreur est survenue. Réessayez.";
}
