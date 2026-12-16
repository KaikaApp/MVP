// ============================================
// TYPES SOS - Kaika
// Modèle commun web / mobile (sos_rooms, sos_messages, sos_listeners,
// sos_reports, sos_suspensions, sos_room_ratings ; RPC sos_my_room,
// sos_waiting_requests, sos_room_messages, claim_sos_room et close_sos_room).
// Référence : lib/features/sos/ (sos_repository.dart, sos_room.dart).
// Aucun identifiant de personne : seulement des rôles dans le salon.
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

/**
 * Place d'une personne dans un salon : c'est tout ce que le site sait d'elle.
 * Le serveur ne transmet plus `owner_id` ni `listener_id`
 * (migrations 20261217100000 et 20261217110000).
 */
export type SOSRole = "requester" | "listener";

export interface SOSRoom {
  id: string;
  intent: SOSIntent | null;
  status: SOSRoomStatus;
  created_at: string;
  opened_at: string | null;
  closed_at: string | null;
  /**
   * Rôle de l'utilisateur dans ce salon (sos_my_room). `null` pour une
   * demande en attente vue par un écoutant, et dans les mises à jour du
   * temps réel (voir inheritRole).
   */
  my_role: SOSRole | null;
}

/**
 * Seules colonnes de sos_rooms lisibles par un compte après le verrouillage.
 * Jamais owner_id ni listener_id : le serveur répond 42501.
 */
export const SOS_ROOM_COLUMNS = "id, intent, status, created_at, opened_at, closed_at";

export interface SOSMessage {
  id: string;
  room_id: string;
  content: string;
  created_at: string;
  /** Rôle de l'auteur dans le salon, rempli par le serveur. */
  author_role: SOSRole;
  /** Écrit par l'utilisateur. */
  is_mine: boolean;
}

/** Seules colonnes de sos_messages lisibles par un compte après le verrouillage. */
export const SOS_MESSAGE_COLUMNS = "id, room_id, content, created_at, author_role";

export function parseRole(value: unknown): SOSRole | null {
  return value === "requester" || value === "listener" ? value : null;
}

function parseStatus(value: unknown): SOSRoomStatus {
  return value === "active" || value === "closed" ? value : "waiting";
}

function parseIntent(value: unknown): SOSIntent | null {
  return SOS_INTENTS.find((i) => i.key === value)?.key ?? null;
}

/**
 * Ligne de salon (sos_my_room, sos_waiting_requests, insertion, temps réel)
 * → SOSRoom. Ne garde que les champs connus : un identifiant reçu par erreur
 * n'est jamais conservé. `null` si la ligne est illisible.
 */
export function toSOSRoom(row: unknown, role: SOSRole | null = null): SOSRoom | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  if (typeof r.id !== "string" || typeof r.created_at !== "string") return null;
  return {
    id: r.id,
    intent: parseIntent(r.intent),
    status: parseStatus(r.status),
    created_at: r.created_at,
    opened_at: typeof r.opened_at === "string" ? r.opened_at : null,
    closed_at: typeof r.closed_at === "string" ? r.closed_at : null,
    my_role: parseRole(r.my_role) ?? role,
  };
}

/** Garde le rôle déjà connu : une ligne reçue par le temps réel ne le contient pas. */
export function inheritRole(updated: SOSRoom, previous: SOSRoom | null): SOSRoom {
  if (updated.my_role || !previous || previous.id !== updated.id) return updated;
  return { ...updated, my_role: previous.my_role };
}

/**
 * Ligne de message (sos_room_messages, insertion, temps réel) → SOSMessage.
 * `is_mine` vient du serveur quand il le donne (sos_room_messages), sinon du
 * rôle de l'auteur comparé à celui de l'utilisateur. `null` si la ligne est
 * illisible (rôle de l'auteur inconnu).
 */
export function toSOSMessage(row: unknown, myRole: SOSRole | null): SOSMessage | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const authorRole = parseRole(r.author_role);
  if (!authorRole || typeof r.id !== "string" || typeof r.room_id !== "string") return null;
  if (typeof r.created_at !== "string") return null;
  return {
    id: r.id,
    room_id: r.room_id,
    content: typeof r.content === "string" ? r.content : "",
    created_at: r.created_at,
    author_role: authorRole,
    is_mine: typeof r.is_mine === "boolean" ? r.is_mine : myRole !== null && authorRole === myRole,
  };
}

/** L'utilisateur est la personne qui a demandé du soutien. */
export function iAmRequester(room: Pick<SOSRoom, "my_role">): boolean {
  return room.my_role === "requester";
}

/**
 * Un écoutant a pris le salon en charge : il y a quelqu'un à noter, signaler
 * ou bloquer. Le serveur n'accepte un signalement que dans ce cas
 * (sos_room_was_opened, migration 20261217100100).
 */
export function roomWasOpened(room: Pick<SOSRoom, "opened_at">): boolean {
  return !!room.opened_at;
}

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
