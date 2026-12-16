// ============================================
// Plafond d'usage de l'IA : appel au serveur. À n'utiliser que dans une
// route API : la clé de service ne doit jamais atteindre le navigateur.
// Variables d'environnement :
//   • AI_DAILY_LIMIT    : appels IA par compte et par jour, toutes fonctions
//                         confondues, app comprise (défaut 150, comme l'app)
//   • STORY_RATE_LIMIT  : questions d'Emma pour le récit de vie, par heure
//                         (défaut 30)
// ============================================
import { createClient } from "@supabase/supabase-js";
import { DEFAULT_AI_DAILY_LIMIT, intFromEnv, parseQuotaRow, type QuotaResult, type WebAiFeature } from "./quota";

/** Consomme une unité du quota de [userId] pour [feature], de façon atomique. */
export async function consumeAiQuota(
  userId: string,
  feature: WebAiFeature,
  hourlyLimit: number | null
): Promise<QuotaResult> {
  const dailyLimit = intFromEnv(process.env.AI_DAILY_LIMIT, DEFAULT_AI_DAILY_LIMIT);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.warn(`[${feature}] quota indisponible : configuration absente`);
    return parseQuotaRow(null, "config", dailyLimit, hourlyLimit);
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await admin.rpc("consume_ai_quota", {
    p_user: userId,
    p_feature: feature,
    p_daily_limit: dailyLimit,
    p_hourly_limit: hourlyLimit,
  });
  if (error) console.warn(`[${feature}] quota indisponible : ${error.code ?? "erreur"}`);
  return parseQuotaRow(data, error, dailyLimit, hourlyLimit);
}
