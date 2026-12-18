/**
 * Liens de téléchargement des apps mobiles, affichés sur la landing.
 *
 * Tant que l'app n'est pas publiée, les variables sont vides et les boutons
 * s'affichent en « Bientôt sur… », sans lien. Pour les activer, renseigner
 * sur Vercel (puis redéployer) :
 *   NEXT_PUBLIC_APP_STORE_URL=https://apps.apple.com/fr/app/kaika/id…
 *   NEXT_PUBLIC_PLAY_STORE_URL=https://play.google.com/store/apps/details?id=io.kaika.app
 */

export type AppStore = "apple" | "google";

const ALLOWED_HOSTS: Record<AppStore, string[]> = {
  apple: ["apps.apple.com", "testflight.apple.com"],
  google: ["play.google.com"],
};

/**
 * Garde l'URL seulement si c'est un lien https vers la bonne boutique.
 * Une valeur vide, mal formée ou vers un autre site renvoie null : le bouton
 * reste alors en « Bientôt ».
 */
export function parseStoreUrl(store: AppStore, value: string | undefined): string | null {
  const raw = value?.trim();
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (!ALLOWED_HOSTS[store].includes(url.hostname)) return null;
  return url.toString();
}

// Next n'injecte les NEXT_PUBLIC_* côté client que s'ils sont écrits en toutes lettres.
export const APP_STORE_URL = parseStoreUrl("apple", process.env.NEXT_PUBLIC_APP_STORE_URL);
export const PLAY_STORE_URL = parseStoreUrl("google", process.env.NEXT_PUBLIC_PLAY_STORE_URL);

export const STORE_URLS: Record<AppStore, string | null> = {
  apple: APP_STORE_URL,
  google: PLAY_STORE_URL,
};

/**
 * Les boutons (et leurs textes, l'entrée « L'app » du menu) sont-ils affichés ?
 * Pas en production (www.kaika.fr) tant que l'app n'est pas sortie : seulement
 * sur les déploiements de preview, dont v1.kaika.fr, et en local.
 * `NEXT_PUBLIC_STORE_BUTTONS=true` les affiche aussi en production,
 * `false` les masque partout.
 */
export function parseStoreButtonsVisible(vercelEnv: string | undefined, override: string | undefined): boolean {
  if (override === "true") return true;
  if (override === "false") return false;
  return vercelEnv !== "production";
}

// NEXT_PUBLIC_VERCEL_ENV vaut « production » sur www.kaika.fr, « preview » sur v1.kaika.fr.
export const STORE_BUTTONS_VISIBLE = parseStoreButtonsVisible(
  process.env.NEXT_PUBLIC_VERCEL_ENV,
  process.env.NEXT_PUBLIC_STORE_BUTTONS,
);
