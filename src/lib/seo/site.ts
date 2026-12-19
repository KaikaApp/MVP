import type { Metadata } from "next";

/** Adresse publique du site (sans barre finale). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.kaika.fr").replace(/\/+$/, "");

export const SITE_NAME = "Kaika";

/** Image de partage (1200×630, PNG : les réseaux sociaux ne lisent pas le SVG). */
export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Kaika, journal intime et écriture émotionnelle",
  type: "image/png",
};

/**
 * Les moteurs ne doivent indexer que la production.
 * NEXT_PUBLIC_VERCEL_ENV vaut « production » sur www.kaika.fr et « preview »
 * sur v1.kaika.fr. Sans valeur (serveur hors Vercel, build local), on indexe :
 * une erreur de config ne doit jamais retirer la prod de Google.
 */
export function parseIndexable(vercelEnv: string | undefined): boolean {
  const env = vercelEnv?.trim();
  return !env || env === "production";
}

export const SITE_INDEXABLE = parseIndexable(process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.VERCEL_ENV);

/**
 * Métadonnées d'une page publique : titre, description, adresse canonique,
 * et les mêmes informations pour les aperçus de partage.
 * (Next remplace l'objet openGraph du parent au lieu de le fusionner : sans ce
 * helper, les sous-pages perdent l'image et l'adresse de partage.)
 */
export function pageMetadata({
  title,
  description,
  path,
  shareTitle,
}: {
  title: string;
  description: string;
  path: string;
  /** Titre affiché dans les aperçus de partage, si différent de « title | Kaika ». */
  shareTitle?: string;
}): Metadata {
  const ogTitle = shareTitle ?? `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: SITE_NAME,
      url: path,
      title: ogTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
