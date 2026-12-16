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
        subtitle: "Votre compte",
        text: "Pour créer votre compte, nous collectons votre adresse email et, si vous le souhaitez, votre nom ou un pseudonyme. Vous pouvez aussi renseigner une photo de profil, une date de naissance, un numéro de téléphone et une adresse : ces champs sont facultatifs. Si vous vous connectez avec Apple ou Google, ce service nous transmet votre identifiant, votre email (avec Apple, il peut s'agir d'une adresse relais) et votre nom ; nous ne recevons jamais votre mot de passe."
      },
      {
        subtitle: "Vos contenus",
        text: "Notes, journal, humeurs, classeurs, réponses du Mode Story, fables, conversations avec Emma, journal partagé Complice et compagnons du Kaidex. Les pièces jointes que vous ajoutez (photos, vidéos, mémos vocaux) sont stockées avec vos notes, tout comme la position que vous choisissez d'ajouter à une note. Ces contenus vous appartiennent."
      },
      {
        subtitle: "Données sensibles",
        text: "Vos écrits et vos humeurs peuvent révéler des informations sur votre santé ou votre vie intime. Nous les traitons uniquement pour faire fonctionner Kaika, avec votre consentement explicite, donné en acceptant cette politique à l'inscription. Ils ne sont jamais utilisés à des fins publicitaires."
      },
      {
        subtitle: "Diagnostics de l'application",
        text: "Quand l'application plante ou rencontre une erreur, elle envoie un rapport technique à Sentry : modèle d'appareil, version du système et de l'app, trace de l'erreur et identifiant de votre compte. Le texte de vos écrits n'y figure pas."
      },
      {
        subtitle: "Notifications",
        text: "Si vous les autorisez, l'application enregistre un jeton d'appareil auprès de Firebase Cloud Messaging (Google) et d'Apple pour vous envoyer des notifications. Les rappels d'écriture sont programmés sur votre téléphone et ne passent par aucun serveur."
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
        text: "Vos données servent à vous donner accès à votre compte, à synchroniser vos contenus entre vos appareils et le site, et à afficher ce que vous choisissez de publier (fables, profil public)."
      },
      {
        subtitle: "Fonctionnalités d'IA",
        text: "Emma et les suggestions reposent sur une intelligence artificielle. Dans l'application, rien n'est envoyé sans votre accord explicite, demandé au premier usage et révocable à tout moment dans Paramètres > Données. Emma transmet à OpenAI votre message et le fil de la conversation ; les suggestions du Mode Story transmettent votre réponse et sa question ; la relecture du mois, réservée aux abonnés, transmet des extraits de vos notes. Sur le web, les suggestions du Mode Story transmettent à Google (Gemini) les derniers messages de l'échange en cours, jusqu'à 10 messages de 800 caractères au plus. Selon les conditions de son offre pour les développeurs, OpenAI n'utilise pas ces données pour entraîner ses modèles."
      },
      {
        subtitle: "Mémoire d'Emma",
        text: "Pour adapter ses réponses, Emma garde jusqu'à 30 faits courts tirés de vos conversations : prénom, situation, sujets qui reviennent. Pour les extraire, l'échange concerné est envoyé à OpenAI. Ces faits sont stockés avec votre compte et supprimés avec lui."
      },
      {
        subtitle: "Complice et signal « je pense à toi »",
        text: "Avec Complice, vous partagez un journal avec une personne que vous invitez : elle voit ce que vous y écrivez, et seulement cela. Le signal « je pense à toi » prévient votre complice par une notification et, s'il l'a accepté, par email. Il est limité à 3 envois par 24 heures."
      },
      {
        subtitle: "Page SOS",
        text: "La page SOS affiche des numéros d'urgence et des exercices de respiration. Elle ne transmet rien : appeler un numéro se fait depuis votre téléphone. Quand Emma repère un message de détresse, elle oriente vers cette page sans appeler l'IA."
      },
      {
        subtitle: "Communications",
        text: "Nous vous envoyons des emails liés à votre compte (code de confirmation, réinitialisation du mot de passe, bienvenue) et, si vous l'avez choisi, les notifications de Complice. Ils partent par notre prestataire Resend."
      },
      {
        subtitle: "Abonnement",
        text: "Aucun abonnement n'est vendu pour l'instant. Quand Kaika+ ouvrira, le paiement passera par l'App Store ou Google Play, et RevenueCat nous indiquera si votre abonnement est actif. Nous ne recevrons jamais vos coordonnées bancaires."
      }
    ]
  },
  {
    id: "prestataires",
    icon: Shield,
    title: "Prestataires et transferts",
    content: [
      {
        subtitle: "Qui traite vos données pour nous",
        text: "Supabase (base de données, fichiers et connexion, hébergés à Francfort), Vercel (site web), OpenAI (Emma et suggestions), Google (Gemini sur le web, Firebase Cloud Messaging, connexion Google), Apple (connexion Apple, notifications), Sentry (diagnostics) et Resend (emails). Chacun n'accède qu'aux données nécessaires à sa tâche."
      },
      {
        subtitle: "Transferts hors de l'Union européenne",
        text: "Certains de ces prestataires sont établis aux États-Unis. Ces transferts s'appuient sur les garanties prévues par le RGPD : décision d'adéquation (Data Privacy Framework) ou clauses contractuelles types de la Commission européenne."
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
        text: "Vos données sont chiffrées en transit (HTTPS/TLS) et au repos sur nos serveurs. Sur votre téléphone, l'application les garde dans une base chiffrée."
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
        text: "Ces cookies sont nécessaires au fonctionnement du site (authentification, préférences de session). Ils ne peuvent pas être désactivés."
      },
      {
        subtitle: "Pas de pistage",
        text: "Ni le site ni l'application n'utilisent de cookies publicitaires ou de pistage. L'application ne contient aucun outil de mesure d'audience."
      },
      {
        subtitle: "Gestion des cookies",
        text: "Vous pouvez gérer vos préférences de cookies à tout moment depuis les paramètres de votre navigateur."
      }
    ]
  },
  {
    id: "droits",
    icon: UserCheck,
    title: "Vos droits",
    content: [
      {
        subtitle: "Droit d'accès et de portabilité",
        text: "Vous pouvez exporter vos notes depuis l'application (PDF ou texte) et demander une copie de toutes les données personnelles que nous détenons à votre sujet."
      },
      {
        subtitle: "Droit de rectification",
        text: "Vous pouvez modifier vos informations personnelles à tout moment depuis votre profil et les paramètres."
      },
      {
        subtitle: "Retrait du consentement",
        text: "Vous pouvez retirer à tout moment votre accord pour l'envoi de vos textes à l'IA (Paramètres > Données > Emma et suggestions IA), ainsi que les notifications."
      },
      {
        subtitle: "Droit à l'effacement",
        text: "Vous pouvez supprimer votre compte et toutes vos données. Cette action est irréversible."
      },
      {
        subtitle: "Réclamation",
        text: "Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL (www.cnil.fr)."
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
        text: "Vous pouvez supprimer votre compte à tout moment, depuis l'application (Paramètres > Supprimer mon compte) ou le site. La suppression est immédiate : notes, pièces jointes, classeurs, conversations avec Emma, Kaidex, fables publiées et profil. Les copies de sauvegarde de la base disparaissent au plus tard sous 30 jours."
      },
      {
        subtitle: "Rétention des données",
        text: "Après suppression de votre compte, nous ne conservons aucune donnée personnelle, sauf obligation légale."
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
