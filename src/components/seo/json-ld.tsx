export function OrganizationJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Kaika",
    description: "Application d'écriture émotionnelle pour mieux se comprendre et raconter son histoire",
    url: "https://www.kaika.fr",
    logo: "https://www.kaika.fr/logo.png",
    sameAs: [
      "https://twitter.com/kaika_app",
      "https://instagram.com/kaika_app",
      "https://linkedin.com/company/kaika-app",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: "contact@kaika.fr",
      contactType: "customer service",
      availableLanguage: ["French"],
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function WebApplicationJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Kaika",
    description: "Journal d'écriture émotionnelle - Écrivez, ressentez, explorez votre monde intérieur",
    url: "https://www.kaika.fr",
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web, iOS, Android",
    offers: [
      {
        "@type": "Offer",
        name: "Gratuit",
        price: "0",
        priceCurrency: "EUR",
        description: "Écriture illimitée, journal personnel, suivi d'humeur basique",
      },
      {
        "@type": "Offer",
        name: "Premium",
        price: "9",
        priceCurrency: "EUR",
        priceValidUntil: "2025-12-31",
        description: "Toutes les fonctionnalités premium : chapitres, écriture à deux, statistiques avancées",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      ratingCount: "150",
      bestRating: "5",
      worstRating: "1",
    },
    featureList: [
      "Journal émotionnel personnel",
      "Suivi d'humeur quotidien",
      "Chapitres de vie",
      "Écriture collaborative à deux",
      "Synchronisation cloud multi-appareils",
      "Export PDF et ePub",
    ],
    screenshot: "https://www.kaika.fr/screenshot.png",
    softwareVersion: "1.0",
    author: {
      "@type": "Organization",
      name: "Kaika",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function FAQJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Kaika est-il gratuit ?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Oui, Kaika propose une version gratuite avec l'écriture illimitée, le journal personnel, le suivi d'humeur basique et la synchronisation cloud. Une version Premium à 9€/mois est disponible avec des fonctionnalités avancées.",
        },
      },
      {
        "@type": "Question",
        name: "Mes données sont-elles protégées ?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Absolument. Vos données sont chiffrées de bout en bout. Nous ne vendons jamais vos données, n'affichons pas de publicité, et vous donnez le contrôle total sur vos informations. Vos données vous appartiennent toujours.",
        },
      },
      {
        "@type": "Question",
        name: "Puis-je utiliser Kaika sur plusieurs appareils ?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Oui, Kaika est disponible sur le web, iOS et Android avec une synchronisation automatique entre tous vos appareils en temps réel.",
        },
      },
      {
        "@type": "Question",
        name: "Qu'est-ce que l'écriture à deux ?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "L'écriture à deux est une fonctionnalité Premium qui vous permet d'écrire avec un ami, un partenaire ou un parent. Vous pouvez partager des brouillons, répondre-vous et construire un récit commun.",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function BreadcrumbJsonLd({ items }: { items: { name: string; url: string }[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}















