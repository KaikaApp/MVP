/* eslint-disable react/no-unescaped-entities */
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { 
  Sparkles, 
  ArrowLeft, 
  Shield, 
  Eye, 
  Database, 
  Lock,
  Cookie,
  UserCheck,
  Trash2,
  Mail
} from "lucide-react";
import { Button } from "@/components/ui/button";

const sections = [
  {
    id: "collecte",
    icon: Database,
    iconBg: "bg-kaika-lavender-100",
    iconColor: "text-kaika-lavender-600",
    title: "Données collectées",
    content: [
      {
        subtitle: "Données d'identification",
        text: "Lors de votre inscription, nous collectons votre adresse email et, si vous le souhaitez, votre nom ou pseudonyme. Ces informations sont nécessaires pour créer et gérer votre compte."
      },
      {
        subtitle: "Données de contenu",
        text: "Vos entrées de journal, notes, chapitres et toute forme de contenu que vous créez sur Kaika sont stockés de manière sécurisée. Ces données vous appartiennent entièrement."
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
    iconBg: "bg-kaika-peach-100",
    iconColor: "text-kaika-peach-600",
    title: "Utilisation des données",
    content: [
      {
        subtitle: "Fonctionnement du service",
        text: "Vos données sont utilisées pour vous permettre d'accéder à votre compte, synchroniser vos contenus et vous offrir une expérience personnalisée."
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
    iconBg: "bg-kaika-mint-100",
    iconColor: "text-kaika-mint-600",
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
        subtitle: "Hébergement sécurisé",
        text: "Nos serveurs sont hébergés dans des centres de données certifiés, conformes aux normes de sécurité les plus strictes."
      }
    ]
  },
  {
    id: "cookies",
    icon: Cookie,
    iconBg: "bg-kaika-cream-200",
    iconColor: "text-kaika-cream-700",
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
    iconBg: "bg-kaika-lavender-100",
    iconColor: "text-kaika-lavender-600",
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
    iconBg: "bg-kaika-peach-100",
    iconColor: "text-kaika-peach-600",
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
              className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-kaika-lavender-100 to-kaika-mint-100 mb-6"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              <Shield className="w-10 h-10 text-kaika-lavender-600" />
            </motion.div>
            <h1 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-4">
              Politique de Confidentialité
            </h1>
            <p className="text-xl text-kaika-slate-500 max-w-2xl mx-auto">
              Chez Kaika, la protection de vos données personnelles est notre priorité absolue. 
              Voici comment nous protégeons votre vie privée.
            </p>
          </div>

          {/* Engagement Card */}
          <motion.div
            className="bg-gradient-to-br from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 rounded-3xl p-1 mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <div className="bg-white rounded-[22px] p-8 text-center">
              <h2 className="text-2xl font-bold text-kaika-slate-800 mb-4">Notre engagement</h2>
              <p className="text-kaika-slate-600 leading-relaxed max-w-2xl mx-auto">
                Vos pensées les plus intimes méritent la plus grande protection. Nous ne vendons jamais vos données, 
                nous n'affichons pas de publicité, et nous vous donnons le contrôle total sur vos informations.
                <span className="block mt-4 font-semibold text-kaika-lavender-600">
                  Vos données vous appartiennent. Toujours.
                </span>
              </p>
            </div>
          </motion.div>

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
                <div className="space-y-6">
                  {section.content.map((item, i) => (
                    <div key={i}>
                      <h3 className="font-semibold text-kaika-slate-700 mb-2">{item.subtitle}</h3>
                      <p className="text-kaika-slate-600 leading-relaxed">{item.text}</p>
                    </div>
                  ))}
                </div>
              </motion.section>
            ))}
          </div>

          {/* Contact Section */}
          <motion.section
            className="bg-gradient-to-br from-kaika-lavender-50 to-kaika-peach-50 rounded-3xl p-8 border border-kaika-lavender-100 mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-soft">
                <Mail className="w-6 h-6 text-kaika-lavender-600" />
              </div>
              <h2 className="text-2xl font-bold text-kaika-slate-800">Une question ?</h2>
            </div>
            <p className="text-kaika-slate-600 leading-relaxed mb-6">
              Pour toute question concernant cette politique de confidentialité ou pour exercer vos droits, 
              vous pouvez nous contacter :
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="mailto:privacy@kaika.app">
                <Button variant="default" className="rounded-xl gap-2">
                  <Mail className="w-4 h-4" />
                  privacy@kaika.app
                </Button>
              </a>
              <Link href="/contact">
                <Button variant="outline" className="rounded-xl">
                  Page de contact
                </Button>
              </Link>
            </div>
          </motion.section>

          {/* Links */}
          <motion.div
            className="mt-8 flex flex-wrap gap-4 justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <Link href="/legal">
              <Button variant="ghost" size="sm" className="text-kaika-slate-500">
                Mentions légales
              </Button>
            </Link>
            <Link href="/terms">
              <Button variant="ghost" size="sm" className="text-kaika-slate-500">
                Conditions d'utilisation
              </Button>
            </Link>
          </motion.div>

          {/* Footer */}
          <motion.div
            className="mt-12 text-center text-sm text-kaika-slate-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <p>Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}



