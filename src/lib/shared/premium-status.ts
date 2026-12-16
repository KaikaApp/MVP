/**
 * Statut Kaika+ : règle du contrat commun (PARITE_WEB_MOBILE.md, § 6) et de
 * `Entitlement.isActiveAt` (Kaika/lib/core/services/entitlement_service.dart).
 *
 * Actif si une ligne `user_entitlements` existe pour la personne et que son
 * `expires_at` est nul (accès sans fin : promo, à vie) ou dans le futur.
 * La table est en lecture seule côté client : seul le webhook du store
 * (RevenueCat) l'écrit. Le web ne vend rien.
 *
 * Module PUR (testé par `npm test`) : aucune dépendance d'exécution.
 */

export interface EntitlementRow {
  product_id: string;
  store: string;
  expires_at: string | null;
}

export function isEntitlementActive(row: EntitlementRow | null | undefined, now: Date = new Date()): boolean {
  if (!row) return false;
  if (row.expires_at == null) return true;
  const end = new Date(row.expires_at);
  // Une date illisible ne doit pas ouvrir l'accès.
  if (isNaN(end.getTime())) return false;
  return end.getTime() > now.getTime();
}

/**
 * Kaika+ est-il proposé ? Non par défaut : tant que l'abonnement n'est pas
 * en vente (App Store, Google Play), tout le contenu est ouvert à tous et
 * l'offre n'apparaît nulle part. On l'active avec `NEXT_PUBLIC_KAIKA_PLUS=true`,
 * comme `--dart-define=KAIKA_PLUS=true` sur le mobile.
 */
export function parseKaikaPlusOffered(value: string | undefined): boolean {
  return value === "true";
}

export const KAIKA_PLUS_OFFERED = parseKaikaPlusOffered(process.env.NEXT_PUBLIC_KAIKA_PLUS);

/**
 * Contenus Kaika+ (papiers, stickers, ambiances, créatures) ouverts ?
 * Toujours quand l'offre n'est pas proposée ; sinon, si l'abonnement est actif.
 */
export function isContentUnlocked(offered: boolean, entitlementActive: boolean): boolean {
  return !offered || entitlementActive;
}

/** Libellé de la boutique d'origine (affiché sur la page Kaika+). */
export function storeLabel(store: string | null | undefined): string {
  switch (store) {
    case "apple":
      return "App Store";
    case "google":
      return "Google Play";
    case "promo":
      return "offre promotionnelle";
    default:
      return "l'application mobile";
  }
}
