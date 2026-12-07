"use client";

import { useEffect } from "react";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.kaika.fr";

export function LandingPageJsonLd() {
  useEffect(() => {
    if (typeof document === "undefined") return;
    
    // Structured Data pour la page d'accueil
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Kaika",
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web, iOS, Android",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.8",
        ratingCount: "150",
        bestRating: "5",
        worstRating: "1",
      },
      description: "Application d'écriture émotionnelle pour mieux se comprendre et raconter son histoire",
      url: siteUrl,
      screenshot: `${siteUrl}/screenshot.png`,
      featureList: [
        "Journal émotionnel personnel",
        "Suivi d'humeur quotidien",
        "Chapitres de vie",
        "Écriture collaborative à deux",
        "Synchronisation cloud multi-appareils",
        "Export PDF et ePub",
      ],
    };

    // Créer et ajouter le script JSON-LD
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.text = JSON.stringify(jsonLd);
    script.id = "landing-page-json-ld";
    
    // Vérifier si le script existe déjà
    const existingScript = document.getElementById("landing-page-json-ld");
    if (existingScript) {
      existingScript.remove();
    }
    
    document.head.appendChild(script);

    return () => {
      const scriptToRemove = document.getElementById("landing-page-json-ld");
      if (scriptToRemove) {
        scriptToRemove.remove();
      }
    };
  }, []);

  return null;
}












