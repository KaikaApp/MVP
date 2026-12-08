"use client";

import {
  FileText,
  UserCheck,
  BookOpen,
  Shield,
  AlertTriangle,
  Scale,
  Ban,
  RefreshCw,
} from "lucide-react";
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
    id: "objet",
    icon: FileText,
    title: "Objet",
    content: `Les présentes Conditions Générales d'Utilisation (CGU) ont pour objet de définir les modalités d'accès et d'utilisation de l'application Kaika.

En créant un compte ou en utilisant Kaika, vous acceptez sans réserve les présentes CGU. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser notre service.`
  },
  {
    id: "description",
    icon: BookOpen,
    title: "Description du service",
    content: `Kaika est une application d'écriture émotionnelle qui permet aux utilisateurs de :

• Tenir un journal personnel
• Suivre leurs émotions et leur bien-être
• Organiser leurs écrits en chapitres
• Partager des moments d'écriture avec leurs proches (fonctionnalité "Écriture à deux")
• Accéder à une bibliothèque de textes inspirants

Le service est accessible via le web et les applications mobiles (iOS et Android).`
  },
  {
    id: "compte",
    icon: UserCheck,
    title: "Création de compte et accès",
    content: `Pour utiliser Kaika, vous devez créer un compte en fournissant une adresse email valide. Vous êtes responsable de :

• La confidentialité de vos identifiants de connexion
• Toutes les activités effectuées depuis votre compte
• La véracité des informations fournies lors de l'inscription

Vous devez être âgé d'au moins 13 ans pour créer un compte. Les mineurs doivent avoir l'autorisation de leurs parents ou tuteurs légaux.

Nous nous réservons le droit de suspendre ou supprimer tout compte en cas de violation des présentes CGU.`
  },
  {
    id: "utilisation",
    icon: Shield,
    title: "Règles d'utilisation",
    content: `En utilisant Kaika, vous vous engagez à :

• Respecter la législation en vigueur
• Ne pas publier de contenu illégal, diffamatoire, ou portant atteinte aux droits d'autrui
• Ne pas harceler, menacer ou intimider d'autres utilisateurs
• Ne pas utiliser le service à des fins commerciales non autorisées
• Ne pas tenter de compromettre la sécurité du service
• Ne pas utiliser de robots ou scripts automatisés

Vous conservez tous les droits sur le contenu que vous créez. En publiant du contenu partagé, vous accordez à Kaika une licence limitée pour l'afficher aux utilisateurs autorisés.`
  },
  {
    id: "propriete",
    icon: Scale,
    title: "Propriété intellectuelle",
    content: `L'application Kaika, son design, ses fonctionnalités et son code sont la propriété exclusive de Kaika.

Vous conservez l'intégralité des droits de propriété intellectuelle sur vos écrits et contenus personnels. Kaika ne revendique aucun droit sur votre contenu.

L'utilisation de Kaika ne vous confère aucun droit de propriété intellectuelle sur le service ou son contenu.`
  },
  {
    id: "abonnement",
    icon: RefreshCw,
    title: "Abonnements et paiements",
    content: `Kaika propose une version gratuite et une version Premium payante.

**Version gratuite :**
• Écriture illimitée
• Journal personnel
• Suivi d'humeur basique
• Synchronisation cloud

**Version Premium (9€/mois) :**
• Toutes les fonctionnalités gratuites
• Chapitres de vie illimités
• Écriture à deux
• Statistiques émotionnelles avancées
• Thèmes exclusifs
• Export PDF & ePub
• Support prioritaire

Les abonnements sont renouvelés automatiquement. Vous pouvez annuler à tout moment depuis les paramètres de votre compte. L'annulation prend effet à la fin de la période en cours.`
  },
  {
    id: "limitation",
    icon: AlertTriangle,
    title: "Limitation de responsabilité",
    content: `Kaika est fourni "tel quel" sans garantie d'aucune sorte.

Nous ne garantissons pas :
• La disponibilité ininterrompue du service
• L'absence d'erreurs ou de bugs
• La compatibilité avec tous les appareils

Kaika ne pourra être tenu responsable :
• Des pertes de données dues à des circonstances exceptionnelles
• Des dommages indirects liés à l'utilisation du service
• Du contenu créé par les utilisateurs

Nous nous efforçons de maintenir un service de qualité et de sauvegarder régulièrement vos données.`
  },
  {
    id: "resiliation",
    icon: Ban,
    title: "Résiliation",
    content: `Vous pouvez supprimer votre compte à tout moment depuis les paramètres de l'application.

En cas de violation des CGU, Kaika se réserve le droit de :
• Suspendre temporairement votre compte
• Résilier définitivement votre compte sans préavis
• Supprimer tout contenu en infraction

Après suppression de votre compte, vos données seront définitivement effacées sous 30 jours, conformément à notre politique de confidentialité.`
  }
];

export default function TermsPage() {
  return (
    <SubpageShell>
      <div className="mx-auto max-w-4xl">
        <PageHero
          icon={FileText}
          title="Conditions Générales d'Utilisation"
          description={
            <>
              Les règles qui encadrent l'utilisation de Kaika pour garantir une expérience
              agréable et sécurisée pour tous.
            </>
          }
        />

        <DocToc items={sections.map(({ id, title }) => ({ id, title }))} />

        <div className="space-y-6">
          {sections.map((section, index) => (
            <DocSection key={section.id} id={section.id} icon={section.icon} title={section.title} tone={index}>
              <div className="whitespace-pre-line">{section.content}</div>
            </DocSection>
          ))}
        </div>

        <HighlightCard className="mt-10">
          <h2 className="type-headline-m mb-4">Modifications des CGU</h2>
          <p className="type-body-l max-w-[52ch]">
            Kaika se réserve le droit de modifier les présentes CGU à tout moment.
            En cas de modification substantielle, nous vous en informerons par email ou via une notification dans l'application.
            <br /><br />
            La poursuite de l'utilisation du service après notification vaut acceptation des nouvelles conditions.
          </p>
        </HighlightCard>

        <div className="mt-6">
          <DocSection title="Droit applicable et juridiction">
            <p>
              Les présentes CGU sont soumises au droit français.
              <br /><br />
              En cas de litige, et après tentative de résolution amiable, les tribunaux français seront seuls compétents.
            </p>
          </DocSection>
        </div>

        <DocLinks
          links={[
            { href: "/legal", label: "Mentions légales" },
            { href: "/privacy", label: "Politique de confidentialité" },
            { href: "/contact", label: "Contact" },
          ]}
        />

        <LastUpdated />
      </div>
    </SubpageShell>
  );
}
