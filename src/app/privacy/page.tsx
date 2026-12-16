"use client";

import {
  Shield,
  Eye,
  Database,
  Lock,
  Cookie,
  UserCheck,
  Trash2,
  Mail,
} from "lucide-react";
import { Button } from "@/components/landing/m3/Button";
import { SubpageShell } from "@/components/landing/site/SubpageShell";
import {
  DocLinks,
  DocSection,
  DocToc,
  HighlightCard,
  LastUpdated,
  PageHero,
} from "@/components/landing/site/DocBlocks";

const sections = [
  {
    id: "collecte",
    icon: Database,
    title: "Données collectées",
    content: [
      {
        subtitle: "Données d'identification",
        text: "Lors de votre inscription, nous collectons votre adresse email et, si vous le souhaitez, votre nom ou pseudonyme. Ces informations sont nécessaires pour créer et gérer votre compte."
      },
      {
        subtitle: "Données de contenu",
        text: "Vos entrées de journal, notes, classeurs, réponses du Mode Story et toute forme de contenu que vous créez sur Kaika sont stockés de manière sécurisée. Ces données vous appartiennent entièrement."
      },
      {
        subtitle: "Données d'utilisation",
        text: "Nous collectons des données anonymisées sur l'utilisation de l'application (pages visitées, fonctionnalités utilisées) pour améliorer nos services."
      }
    ]
  },
  {
    id: "utilisation",
    icon: Eye,
    title: "Utilisation des données",
    content: [
      {
        subtitle: "Fonctionnement du service",
        text: "Vos données sont utilisées pour vous permettre d'accéder à votre compte, synchroniser vos contenus et vous offrir une expérience personnalisée."
      },
      {
        subtitle: "Fonctionnalités d'IA",
        text: "Certaines fonctions envoient des extraits à un service d'IA pour générer une réponse. Emma transmet à OpenAI les messages de la conversation et, pour la relecture premium, les extraits d'écrits utilisés. Sur le web, les suggestions du Mode Story transmettent à Google (Gemini) les derniers messages de l'échange en cours, jusqu'à 10 messages de 800 caractères au plus."
      },
      {
        subtitle: "Mémoire d'Emma",
        text: "Pour adapter ses réponses, Emma garde jusqu'à 30 faits courts tirés de vos conversations : prénom, situation, sujets qui reviennent. Pour les extraire, l'échange concerné est envoyé à OpenAI. Ces faits sont stockés avec votre compte et supprimés avec lui."
      },
      {
        subtitle: "Amélioration du service",
        text: "Les données d'utilisation anonymisées nous aident à comprendre comment améliorer Kaika et développer de nouvelles fonctionnalités."
      },
      {
        subtitle: "Communications",
        text: "Avec votre consentement, nous pouvons vous envoyer des emails concernant votre compte, des mises à jour importantes ou des conseils d'écriture."
      }
    ]
  },
  {
    id: "protection",
    icon: Lock,
    title: "Protection des données",
    content: [
      {
        subtitle: "Chiffrement",
        text: "Toutes vos données sont chiffrées en transit (HTTPS/TLS) et au repos. Vos écrits les plus personnels sont protégés par des standards de sécurité élevés."
      },
      {
        subtitle: "Accès limité",
        text: "Seuls les membres de notre équipe technique ayant besoin d'accéder aux données pour maintenir le service y ont accès, et uniquement dans des cas exceptionnels."
      },
      {
        subtitle: "Hébergement de la base principale",
        text: "La base de données principale de Kaika est hébergée par Supabase à Francfort, en Allemagne."
      }
    ]
  },
  {
    id: "cookies",
    icon: Cookie,
    title: "Cookies",
    content: [
      {
        subtitle: "Cookies essentiels",
        text: "Ces cookies sont nécessaires au fonctionnement de Kaika (authentification, préférences de session). Ils ne peuvent pas être désactivés."
      },
      {
        subtitle: "Cookies analytiques",
        text: "Avec votre consentement, nous utilisons des cookies pour analyser l'utilisation du site et améliorer nos services. Vous pouvez les refuser à tout moment."
      },
      {
        subtitle: "Gestion des cookies",
        text: "Vous pouvez gérer vos préférences de cookies à tout moment depuis les paramètres de votre navigateur ou via notre bannière de consentement."
      }
    ]
  },
  {
    id: "droits",
    icon: UserCheck,
    title: "Vos droits",
    content: [
      {
        subtitle: "Droit d'accès",
        text: "Vous pouvez demander une copie de toutes les données personnelles que nous détenons à votre sujet."
      },
      {
        subtitle: "Droit de rectification",
        text: "Vous pouvez modifier vos informations personnelles à tout moment depuis les paramètres de votre compte."
      },
      {
        subtitle: "Droit à l'effacement",
        text: "Vous pouvez demander la suppression de votre compte et de toutes vos données. Cette action est irréversible."
      },
      {
        subtitle: "Droit à la portabilité",
        text: "Vous pouvez exporter vos données dans un format standard pour les utiliser avec un autre service."
      }
    ]
  },
  {
    id: "suppression",
    icon: Trash2,
    title: "Suppression des données",
    content: [
      {
        subtitle: "Suppression du compte",
        text: "Vous pouvez supprimer votre compte à tout moment depuis les paramètres. Toutes vos données seront définitivement effacées sous 30 jours."
      },
      {
        subtitle: "Rétention des données",
        text: "Après suppression de votre compte, nous ne conservons aucune donnée personnelle, sauf obligation légale (facturation, etc.)."
      }
    ]
  }
];

export default function PrivacyPage() {
  return (
    <SubpageShell>
      <div className="mx-auto max-w-4xl">
        <PageHero
          icon={Shield}
          title="Politique de Confidentialité"
          description={
            <>
              Chez Kaika, la protection de vos données personnelles est notre priorité absolue.
              Voici comment nous protégeons votre vie privée.
            </>
          }
        />

        {/* Engagement */}
        <HighlightCard className="mb-10 text-center">
          <h2 className="type-headline-m mb-4">Notre engagement</h2>
          <p className="type-body-l mx-auto max-w-2xl">
            Vos pensées les plus intimes méritent la plus grande protection. Nous ne vendons jamais vos données,
            nous n'affichons pas de publicité, et nous vous donnons le contrôle total sur vos informations.
            <span className="mt-4 block font-serif text-xl italic text-m3-primary">
              Vos données vous appartiennent. Toujours.
            </span>
          </p>
        </HighlightCard>

        <DocToc items={sections.map(({ id, title }) => ({ id, title }))} />

        <div className="space-y-6">
          {sections.map((section, index) => (
            <DocSection key={section.id} id={section.id} icon={section.icon} title={section.title} tone={index}>
              <div className="space-y-6">
                {section.content.map((item, i) => (
                  <div key={i}>
                    <h3 className="type-title-m mb-2 text-m3-on-surface">{item.subtitle}</h3>
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>
            </DocSection>
          ))}
        </div>

        {/* Contact */}
        <HighlightCard className="mt-10">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-m3-l bg-m3-surface-container-lowest text-m3-primary">
              <Mail className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="type-headline-m">Une question ?</h2>
          </div>
          <p className="type-body-l mb-6">
            Pour toute question concernant cette politique de confidentialité ou pour exercer vos droits,
            vous pouvez nous contacter :
          </p>
          <div className="flex flex-wrap gap-2">
            <Button href="mailto:contact@kaika.fr" size="m" icon={Mail}>
              contact@kaika.fr
            </Button>
            <Button href="/contact" variant="elevated" size="m">
              Page de contact
            </Button>
          </div>
        </HighlightCard>

        <DocLinks
          links={[
            { href: "/legal", label: "Mentions légales" },
            { href: "/terms", label: "Conditions d'utilisation" },
          ]}
        />

        <LastUpdated date="16 décembre 2026" />
      </div>
    </SubpageShell>
  );
}
