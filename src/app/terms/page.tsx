/* eslint-disable react/no-unescaped-entities */
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { 
  Sparkles, 
  ArrowLeft, 
  FileText, 
  UserCheck, 
  BookOpen,
  Shield,
  AlertTriangle,
  Scale,
  Ban,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";

const sections = [
  {
    id: "objet",
    icon: FileText,
    iconBg: "bg-kaika-lavender-100",
    iconColor: "text-kaika-lavender-600",
    title: "Objet",
    content: `Les présentes Conditions Générales d'Utilisation (CGU) ont pour objet de définir les modalités d'accès et d'utilisation de l'application Kaika.

En créant un compte ou en utilisant Kaika, vous acceptez sans réserve les présentes CGU. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser notre service.`
  },
  {
    id: "description",
    icon: BookOpen,
    iconBg: "bg-kaika-peach-100",
    iconColor: "text-kaika-peach-600",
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
    iconBg: "bg-kaika-mint-100",
    iconColor: "text-kaika-mint-600",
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
    iconBg: "bg-kaika-lavender-100",
    iconColor: "text-kaika-lavender-600",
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
    iconBg: "bg-kaika-peach-100",
    iconColor: "text-kaika-peach-600",
    title: "Propriété intellectuelle",
    content: `L'application Kaika, son design, ses fonctionnalités et son code sont la propriété exclusive de Kaika.

Vous conservez l'intégralité des droits de propriété intellectuelle sur vos écrits et contenus personnels. Kaika ne revendique aucun droit sur votre contenu.

L'utilisation de Kaika ne vous confère aucun droit de propriété intellectuelle sur le service ou son contenu.`
  },
  {
    id: "abonnement",
    icon: RefreshCw,
    iconBg: "bg-kaika-mint-100",
    iconColor: "text-kaika-mint-600",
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
    iconBg: "bg-kaika-cream-200",
    iconColor: "text-kaika-cream-700",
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
    iconBg: "bg-kaika-lavender-100",
    iconColor: "text-kaika-lavender-600",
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
    <div className="min-h-screen">
      {/* Header */}
      <motion.header
        className="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-6 flex items-center justify-between"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link href="/" className="flex items-center gap-3">
          <motion.div
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-lavender-400 via-kaika-peach-300 to-kaika-mint-400 flex items-center justify-center shadow-soft"
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <Sparkles className="w-5 h-5 text-white" />
          </motion.div>
          <span className="text-xl font-bold text-kaika-slate-800 tracking-tight">
            Kaika
          </span>
        </Link>

        <Link href="/">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Retour
          </Button>
        </Link>
      </motion.header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {/* Hero */}
          <div className="text-center mb-16">
            <motion.div
              className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-kaika-peach-100 to-kaika-lavender-100 mb-6"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              <FileText className="w-10 h-10 text-kaika-peach-600" />
            </motion.div>
            <h1 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-4">
              Conditions Générales d'Utilisation
            </h1>
            <p className="text-xl text-kaika-slate-500 max-w-2xl mx-auto">
              Les règles qui encadrent l'utilisation de Kaika pour garantir une expérience 
              agréable et sécurisée pour tous.
            </p>
          </div>

          {/* Table of Contents */}
          <motion.nav
            className="bg-kaika-slate-50 rounded-2xl p-6 mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="font-semibold text-kaika-slate-800 mb-4">Sommaire</h3>
            <ul className="grid sm:grid-cols-2 gap-2">
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a 
                    href={`#${section.id}`}
                    className="flex items-center gap-2 text-kaika-slate-600 hover:text-kaika-lavender-600 transition-colors p-2 rounded-lg hover:bg-white"
                  >
                    <span className="text-kaika-lavender-400">{index + 1}.</span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>

          {/* Content Sections */}
          <div className="space-y-8">
            {sections.map((section, index) => (
              <motion.section
                key={section.id}
                id={section.id}
                className="bg-white rounded-3xl p-8 border border-kaika-slate-100 shadow-soft scroll-mt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-12 h-12 rounded-2xl ${section.iconBg} flex items-center justify-center`}>
                    <section.icon className={`w-6 h-6 ${section.iconColor}`} />
                  </div>
                  <h2 className="text-2xl font-bold text-kaika-slate-800">{section.title}</h2>
                </div>
                <div className="text-kaika-slate-600 leading-relaxed whitespace-pre-line">
                  {section.content}
                </div>
              </motion.section>
            ))}
          </div>

          {/* Modifications Section */}
          <motion.section
            className="bg-gradient-to-br from-kaika-lavender-50 to-kaika-mint-50 rounded-3xl p-8 border border-kaika-lavender-100 mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <h2 className="text-2xl font-bold text-kaika-slate-800 mb-4">Modifications des CGU</h2>
            <p className="text-kaika-slate-600 leading-relaxed">
              Kaika se réserve le droit de modifier les présentes CGU à tout moment. 
              En cas de modification substantielle, nous vous en informerons par email ou via une notification dans l'application.
              <br /><br />
              La poursuite de l'utilisation du service après notification vaut acceptation des nouvelles conditions.
            </p>
          </motion.section>

          {/* Droit applicable */}
          <motion.section
            className="bg-white rounded-3xl p-8 border border-kaika-slate-100 shadow-soft mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
          >
            <h2 className="text-2xl font-bold text-kaika-slate-800 mb-4">Droit applicable et juridiction</h2>
            <p className="text-kaika-slate-600 leading-relaxed">
              Les présentes CGU sont soumises au droit français.
              <br /><br />
              En cas de litige, et après tentative de résolution amiable, les tribunaux français seront seuls compétents.
            </p>
          </motion.section>

          {/* Links */}
          <motion.div
            className="mt-8 flex flex-wrap gap-4 justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <Link href="/legal">
              <Button variant="ghost" size="sm" className="text-kaika-slate-500">
                Mentions légales
              </Button>
            </Link>
            <Link href="/privacy">
              <Button variant="ghost" size="sm" className="text-kaika-slate-500">
                Politique de confidentialité
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="ghost" size="sm" className="text-kaika-slate-500">
                Contact
              </Button>
            </Link>
          </motion.div>

          {/* Footer */}
          <motion.div
            className="mt-12 text-center text-sm text-kaika-slate-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85 }}
          >
            <p>Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}



