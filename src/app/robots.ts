import type { MetadataRoute } from "next";
import { SITE_INDEXABLE, SITE_URL } from "@/lib/seo/site";

/**
 * Espaces de l'app réservés aux comptes connectés : rien à indexer.
 * Les pages de connexion et d'inscription restent accessibles aux robots
 * pour qu'ils y lisent leur balise noindex (une page bloquée ici peut quand
 * même apparaître dans Google si beaucoup de liens y mènent).
 * Ne pas bloquer /_next/ : Google a besoin du CSS et du JS pour voir les pages.
 */
const PRIVATE_PATHS = [
  "/admin",
  "/album",
  "/atelier",
  "/binders",
  "/coedition",
  "/complice",
  "/daily",
  "/dashboard",
  "/emma",
  "/fables",
  "/ideas",
  "/journal",
  "/kaidex",
  "/kaika-plus",
  "/mot-du-jour",
  "/notes",
  "/recap",
  "/settings",
  "/sos",
  "/story",
  "/u/",
  "/api/",
  "/auth/callback",
  "/auth/confirm",
];

export default function robots(): MetadataRoute.Robots {
  // Préprod (v1.kaika.fr) : pas de sitemap, et les pages restent lisibles
  // par les robots pour qu'ils voient le noindex et les retirent de l'index.
  if (!SITE_INDEXABLE) {
    return { rules: [{ userAgent: "*", allow: "/", disallow: PRIVATE_PATHS }] };
  }

  return {
    rules: [{ userAgent: "*", allow: "/", disallow: PRIVATE_PATHS }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
