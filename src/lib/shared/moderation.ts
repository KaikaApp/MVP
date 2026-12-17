import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Modération communautaire commune au web et au mobile
 * (migration 20261109020000_community_moderation,
 * lib/features/moderation/data/moderation_repository.dart).
 */

/** Version de la charte communautaire (community_rules_version()). */
export const COMMUNITY_RULES_VERSION = 1;

/** Les règles affichées avant la première publication. */
export const COMMUNITY_RULES: Array<{ title: string; text: string }> = [
  {
    title: "Bienveillance",
    text: "On parle des histoires, jamais contre les personnes.",
  },
  {
    title: "Respect",
    text: "Pas de harcèlement, de moquerie, de propos haineux ni de contenu sexuel.",
  },
  {
    title: "Anonymat",
    text: "Pas de coordonnées : ni téléphone, ni e-mail, ni adresse, ni réseau.",
  },
  {
    title: "Pas de démarchage",
    text: "Pas de publicité, de lien commercial ni de sollicitation.",
  },
  {
    title: "Prendre soin",
    text: "Un texte qui parle de se faire du mal est accueilli, mais Kaika n'est pas un service d'urgence : en cas de danger, appelez le 3114 ou le 15.",
  },
  {
    title: "Signaler, bloquer",
    text: "Chacun peut signaler un contenu ou bloquer son auteur. Un contenu signalé plusieurs fois est masqué en attendant l'équipe Kaika.",
  },
];

export const REPORT_REASONS = [
  { key: "harassment", label: "Harcèlement ou moquerie" },
  { key: "hate_speech", label: "Propos haineux" },
  { key: "sexual", label: "Contenu sexuel" },
  { key: "self_harm", label: "Mise en danger de soi" },
  { key: "spam", label: "Publicité ou spam" },
  { key: "inappropriate", label: "Contenu inapproprié" },
  { key: "other", label: "Autre chose" },
] as const;

export type ReportReasonKey = (typeof REPORT_REASONS)[number]["key"];

export const REPORT_DETAILS_MAX = 500;

/** Ce qu'on peut signaler dans fable_reports. */
export type ReportTarget =
  | { kind: "fable"; id: string }
  | { kind: "fable_answer"; id: string }
  | { kind: "weekly_answer"; id: string };

/** Ce dont on peut bloquer l'auteur (block_author_of). */
export type BlockKind = "fable" | "fable_answer" | "weekly_answer" | "sos_room";

export type ModerationKind = "fable" | "fable_answer" | "sos_room";

export type ModerationAction =
  | "restore"
  | "hide"
  | "delete"
  | "dismiss"
  | "suspend_listener"
  | "lift_suspension";

export const MODERATION_KIND_LABELS: Record<ModerationKind, string> = {
  fable: "Fable",
  fable_answer: "Réponse",
  sos_room: "Échange SOS",
};

export const MODERATION_ACTION_LABELS: Record<ModerationAction, string> = {
  restore: "Rétablir",
  hide: "Masquer",
  delete: "Supprimer",
  dismiss: "Classer sans suite",
  suspend_listener: "Suspendre l'écoutant",
  lift_suspension: "Lever la suspension",
};

export const MODERATION_ACTIONS_BY_KIND: Record<ModerationKind, ModerationAction[]> = {
  fable: ["restore", "hide", "delete"],
  fable_answer: ["restore", "hide", "delete"],
  sos_room: ["dismiss", "suspend_listener", "lift_suspension"],
};

export function reportReasonLabel(key: string): string {
  return REPORT_REASONS.find((r) => r.key === key)?.label ?? key;
}

interface PgLikeError {
  code?: string | null;
  message?: string | null;
  details?: string | null;
  hint?: string | null;
}

function blobOf(error: unknown): { code: string; blob: string } {
  if (!error || typeof error !== "object") {
    return { code: "", blob: String(error ?? "") };
  }
  const e = error as PgLikeError;
  const code = e.code ?? "";
  return {
    code,
    blob: `${code} ${e.message ?? ""} ${e.details ?? ""} ${e.hint ?? ""}`,
  };
}

/** Vrai si l'erreur est une violation d'unicité (déjà fait = succès). */
export function isUniqueViolation(error: unknown): boolean {
  return blobOf(error).code === "23505";
}

/** Vrai si le serveur refuse faute de charte acceptée. */
export function isRulesNotAccepted(error: unknown): boolean {
  const { code, blob } = blobOf(error);
  return code === "P0010" || blob.includes("community_rules_not_accepted");
}

/**
 * Message français pour un refus des garde-fous communautaires, ou `null`
 * si l'erreur n'en vient pas.
 */
export function communityErrorMessage(error: unknown): string | null {
  const { code, blob } = blobOf(error);
  if (isRulesNotAccepted(error)) {
    return "Acceptez les règles de la communauté avant de publier.";
  }
  if (code === "P0011" || blob.includes("content_refused")) {
    return "Ce texte contient des mots que la communauté refuse. Reformulez-le avant de publier.";
  }
  if (code === "P0016" || blob.includes("cannot_block_self")) {
    return "Vous ne pouvez pas vous bloquer vous-même.";
  }
  if (blob.includes("content_not_found")) {
    return "Ce contenu n'existe plus.";
  }
  if (code === "42501" && blob.includes("forbidden")) {
    return "Action réservée à l'équipe de modération.";
  }
  return null;
}

// ---------------------------------------------------------------------------
// Charte communautaire
// ---------------------------------------------------------------------------

export async function hasAcceptedCommunityRules(
  supabase: SupabaseClient,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("community_rules_acceptances")
    .select("version")
    .eq("user_id", userId)
    .gte("version", COMMUNITY_RULES_VERSION)
    .limit(1);
  // En cas d'erreur réseau, on laisse passer : le serveur refusera de toute
  // façon une publication sans charte (comme le mobile).
  if (error) return true;
  return (data ?? []).length > 0;
}

export async function acceptCommunityRules(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("community_rules_acceptances")
    .insert({ user_id: userId, version: COMMUNITY_RULES_VERSION });
  if (error && !isUniqueViolation(error)) throw error;
}

// ---------------------------------------------------------------------------
// Signalement et blocage
// ---------------------------------------------------------------------------

export async function reportContent(
  supabase: SupabaseClient,
  userId: string,
  target: ReportTarget,
  reason: ReportReasonKey,
  details?: string
): Promise<void> {
  const trimmed = details?.trim() ?? "";
  const row: Record<string, unknown> = {
    user_id: userId,
    reason,
    details: trimmed ? trimmed.slice(0, REPORT_DETAILS_MAX) : null,
  };
  if (target.kind === "fable") row.fable_id = target.id;
  else if (target.kind === "fable_answer") row.fable_answer_id = target.id;
  else row.answer_id = target.id;

  const { error } = await supabase.from("fable_reports").insert(row);
  // Un second signalement de la même personne est refusé par l'unicité :
  // c'est déjà pris en compte.
  if (error && !isUniqueViolation(error)) throw error;
}

export async function blockAuthorOf(
  supabase: SupabaseClient,
  kind: BlockKind,
  id: string
): Promise<void> {
  const { error } = await supabase.rpc("block_author_of", {
    p_kind: kind,
    p_id: id,
  });
  if (error) throw error;
}

export async function countCommunityBlocks(supabase: SupabaseClient): Promise<number> {
  const { data, error } = await supabase.rpc("community_block_counts");
  if (error) throw error;
  // hidden_answers : réponses anonymes masquées (absent avant la migration
  // 20261216180000).
  return data.blocked_people + data.hidden_fables + (data.hidden_answers ?? 0);
}

export async function clearCommunityBlocks(supabase: SupabaseClient): Promise<void> {
  const { error } = await supabase.rpc("clear_community_blocks");
  if (error) throw error;
}
