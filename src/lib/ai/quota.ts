// ============================================
// Plafond d'usage de l'IA : partie pure (sans réseau), testée par
// scripts/tests/ai-quota.test.mjs. L'appel au serveur est dans
// quota-server.ts.
//
// Même compteur que les fonctions Emma de l'app (supabase/functions/_shared/
// ai_quota.ts) : table ai_usage_counters, fonction consume_ai_quota
// (migration 20261217100400), écrite seulement avec la clé de service.
// Le plafond du jour est commun à toutes les fonctions IA d'un compte ; le
// plafond de l'heure est propre à chaque fonction.
// ============================================

/** Fonctions IA du site comptées par consume_ai_quota (bucket « hour:<nom> »). */
export type WebAiFeature = "story-gemini";

export interface QuotaResult {
  allowed: boolean;
  /** Le compteur n'a pas pu être lu : on refuse plutôt que de payer sans fin. */
  unavailable?: true;
  usedToday: number;
  dailyLimit: number;
  usedThisHour: number | null;
  hourlyLimit: number | null;
}

/** Entier positif lu dans une variable d'environnement, sinon [fallback]. */
export function intFromEnv(value: string | undefined, fallback: number): number {
  const n = Number(value ?? "");
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

/** Appels IA par compte et par jour, toutes fonctions confondues (comme l'app). */
export const DEFAULT_AI_DAILY_LIMIT = 150;
/** Questions d'Emma pour le récit de vie, par compte et par heure. */
export const DEFAULT_STORY_HOURLY_LIMIT = 30;

/** Réponse de consume_ai_quota → QuotaResult. Erreur ou ligne absente : refus. */
export function parseQuotaRow(
  data: unknown,
  error: unknown,
  dailyLimit: number,
  hourlyLimit: number | null
): QuotaResult {
  const row = (Array.isArray(data) ? data[0] : data) as Record<string, unknown> | null | undefined;
  if (error || !row || typeof row !== "object") {
    return { allowed: false, unavailable: true, usedToday: 0, dailyLimit, usedThisHour: null, hourlyLimit };
  }
  return {
    allowed: row.allowed === true,
    usedToday: Number(row.used_today ?? 0),
    dailyLimit: Number(row.daily_limit ?? dailyLimit),
    usedThisHour: row.used_this_hour == null ? null : Number(row.used_this_hour),
    hourlyLimit: row.hourly_limit == null ? null : Number(row.hourly_limit),
  };
}

/**
 * Refus à renvoyer au navigateur, ou `null` si l'appel est permis.
 * - compteur indisponible → 503 ;
 * - plafond du jour atteint → 429, retour demain ;
 * - plafond de l'heure atteint → 429, retour dans un moment.
 */
export function quotaRefusal(quota: QuotaResult): { status: 429 | 503; error: string } | null {
  if (quota.allowed) return null;
  if (quota.unavailable) {
    return { status: 503, error: "Emma n'est pas disponible pour le moment. Réessayez un peu plus tard." };
  }
  if (quota.usedToday >= quota.dailyLimit) {
    return {
      status: 429,
      error: "Vous avez atteint la limite de questions d'Emma pour aujourd'hui. Elle sera de nouveau là demain.",
    };
  }
  return {
    status: 429,
    error: "Emma a déjà beaucoup répondu cette heure-ci. Réessayez dans un moment.",
  };
}
