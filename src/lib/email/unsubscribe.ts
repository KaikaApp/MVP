import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Liens de désabonnement signés : ils coupent un envoi sans connexion, et ne
 * peuvent pas être fabriqués pour le compte de quelqu'un d'autre.
 *
 * Signature HMAC-SHA256 de « <liste>:<user_id> ». La clé vient de
 * EMAIL_LINK_SECRET, ou à défaut de CRON_SECRET (déjà présent sur Vercel) ;
 * le préfixe « kaika-email-link » sépare cet usage de celui du cron.
 *
 * Module pur (aucun import d'alias) : les tests le chargent directement.
 */

export const UNSUBSCRIBE_LISTS = ["complice-weekly"] as const;
export type UnsubscribeList = (typeof UNSUBSCRIBE_LISTS)[number];

export function emailLinkSecret(env: Record<string, string | undefined> = process.env): string {
  const secret = env.EMAIL_LINK_SECRET || env.CRON_SECRET;
  if (!secret) throw new Error("EMAIL_LINK_SECRET (ou CRON_SECRET) n'est pas configuré.");
  return secret;
}

export function signUnsubscribe(list: UnsubscribeList, userId: string, secret: string): string {
  return createHmac("sha256", `kaika-email-link:${secret}`).update(`${list}:${userId}`).digest("base64url");
}

export function verifyUnsubscribe(list: string, userId: string, signature: string, secret: string): boolean {
  if (!(UNSUBSCRIBE_LISTS as readonly string[]).includes(list)) return false;
  if (!/^[0-9a-f-]{36}$/i.test(userId)) return false;
  const expected = Buffer.from(signUnsubscribe(list as UnsubscribeList, userId, secret));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function unsubscribeUrl(origin: string, list: UnsubscribeList, userId: string, secret: string): string {
  const url = new URL("/api/email/unsubscribe", origin);
  url.searchParams.set("l", list);
  url.searchParams.set("u", userId);
  url.searchParams.set("s", signUnsubscribe(list, userId, secret));
  return url.href;
}
