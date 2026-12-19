import { SITE_NAME, SITE_URL } from "@/lib/seo/site";

/**
 * Données structurées (schema.org) de la page d'accueil.
 *
 * Tout ce qui est écrit ici doit être vrai et visible sur le site : Google
 * pénalise les notes, avis ou prix inventés. Pas de note moyenne tant qu'il
 * n'y a pas d'avis réels, pas d'offre payante tant que Kaika+ n'est pas en vente
 * (voir les CGU), pas de réseaux sociaux tant qu'ils ne sont pas confirmés.
 */
function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Échapper « < » évite qu'un texte ferme la balise script.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function HomeJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/logo.png`,
          width: 512,
          height: 512,
        },
        email: "contact@kaika.fr",
        contactPoint: {
          "@type": "ContactPoint",
          email: "contact@kaika.fr",
          contactType: "customer support",
          availableLanguage: ["French"],
          url: `${SITE_URL}/contact`,
        },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: "fr-FR",
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "WebApplication",
        name: SITE_NAME,
        url: SITE_URL,
        description:
          "Journal intime et écriture émotionnelle : notes, classeurs, mode Story, écriture à deux avec Complice, fables et soutien de la communauté.",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        browserRequirements: "Nécessite un navigateur récent avec JavaScript.",
        inLanguage: "fr-FR",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "EUR",
        },
        featureList: [
          "Journal et classeurs",
          "Mode Story : un récit de vie guidé",
          "Complice : écrire à deux",
          "Coédition de documents",
          "Fables et question de la semaine",
          "SOS communautaire",
          "Export des notes en PDF, texte ou JSON",
        ],
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };

  return <JsonLd data={data} />;
}
