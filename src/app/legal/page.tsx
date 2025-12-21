"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Sparkles, ArrowLeft, Building2, Scale, FileText, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LegalPage() {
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
              className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-kaika-lavender-100 to-kaika-peach-100 mb-6"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              <Scale className="w-10 h-10 text-kaika-lavender-600" />
            </motion.div>
            <h1 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-4">
              Mentions Légales
            </h1>
            <p className="text-xl text-kaika-slate-500">
              Informations légales relatives à Kaika
            </p>
          </div>

          {/* Content Cards */}
          <div className="space-y-8">
            {/* Éditeur */}
            <motion.section
              className="bg-white rounded-3xl p-8 border border-kaika-slate-100 shadow-soft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-kaika-lavender-100 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-kaika-lavender-600" />
                </div>
                <h2 className="text-2xl font-bold text-kaika-slate-800">Éditeur du site</h2>
              </div>
              <div className="space-y-4 text-kaika-slate-600 leading-relaxed">
                <p>
                  <strong className="text-kaika-slate-800">Kaika</strong><br />
                  Application d'écriture émotionnelle
                </p>
                <p>
                  <strong className="text-kaika-slate-700">Siège social :</strong><br />
                  [Adresse à compléter]<br />
                  [Code postal, Ville]<br />
                  France
                </p>
                <p>
                  <strong className="text-kaika-slate-700">Contact :</strong><br />
                  Email : <a href="mailto:contact@kaika.app" className="text-kaika-lavender-600 hover:underline">contact@kaika.app</a>
                </p>
                <p>
                  <strong className="text-kaika-slate-700">Forme juridique :</strong><br />
                  [À compléter - SAS, SARL, etc.]
                </p>
                <p>
                  <strong className="text-kaika-slate-700">Numéro SIRET :</strong><br />
                  [À compléter]
                </p>
                <p>
                  <strong className="text-kaika-slate-700">Numéro de TVA intracommunautaire :</strong><br />
                  [À compléter]
                </p>
              </div>
            </motion.section>

            {/* Directeur de publication */}
            <motion.section
              className="bg-white rounded-3xl p-8 border border-kaika-slate-100 shadow-soft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-kaika-peach-100 flex items-center justify-center">
                  <User className="w-6 h-6 text-kaika-peach-600" />
                </div>
                <h2 className="text-2xl font-bold text-kaika-slate-800">Directeur de la publication</h2>
              </div>
              <div className="text-kaika-slate-600 leading-relaxed">
                <p>
                  <strong className="text-kaika-slate-700">Nom :</strong> [À compléter]<br />
                  <strong className="text-kaika-slate-700">Qualité :</strong> [Président / Gérant / etc.]
                </p>
              </div>
            </motion.section>

            {/* Hébergement */}
            <motion.section
              className="bg-white rounded-3xl p-8 border border-kaika-slate-100 shadow-soft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-kaika-mint-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-kaika-mint-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="3" width="20" height="14" rx="2" />
                    <path d="M8 21h8" />
                    <path d="M12 17v4" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-kaika-slate-800">Hébergement</h2>
              </div>
              <div className="space-y-4 text-kaika-slate-600 leading-relaxed">
                <p>
                  <strong className="text-kaika-slate-800">Vercel Inc.</strong><br />
                  340 S Lemon Ave #4133<br />
                  Walnut, CA 91789<br />
                  États-Unis
                </p>
                <p>
                  <strong className="text-kaika-slate-700">Site web :</strong>{" "}
                  <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className="text-kaika-lavender-600 hover:underline">
                    vercel.com
                  </a>
                </p>
              </div>
            </motion.section>

            {/* Propriété intellectuelle */}
            <motion.section
              className="bg-white rounded-3xl p-8 border border-kaika-slate-100 shadow-soft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-kaika-cream-200 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-kaika-cream-700" />
                </div>
                <h2 className="text-2xl font-bold text-kaika-slate-800">Propriété intellectuelle</h2>
              </div>
              <div className="space-y-4 text-kaika-slate-600 leading-relaxed">
                <p>
                  L'ensemble du contenu de ce site (textes, images, vidéos, logos, icônes, sons, logiciels, etc.) 
                  est la propriété exclusive de Kaika ou de ses partenaires et est protégé par les lois françaises 
                  et internationales relatives à la propriété intellectuelle.
                </p>
                <p>
                  Toute reproduction, représentation, modification, publication, adaptation de tout ou partie 
                  des éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite, sauf 
                  autorisation écrite préalable de Kaika.
                </p>
                <p>
                  Toute exploitation non autorisée du site ou de l'un quelconque des éléments qu'il contient 
                  sera considérée comme constitutive d'une contrefaçon et poursuivie conformément aux dispositions 
                  des articles L.335-2 et suivants du Code de Propriété Intellectuelle.
                </p>
              </div>
            </motion.section>

            {/* Liens vers autres pages */}
            <motion.div
              className="bg-gradient-to-br from-kaika-lavender-50 to-kaika-peach-50 rounded-3xl p-8 border border-kaika-lavender-100"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <h3 className="text-xl font-bold text-kaika-slate-800 mb-4">Documents associés</h3>
              <div className="flex flex-wrap gap-4">
                <Link href="/privacy">
                  <Button variant="outline" className="rounded-xl">
                    Politique de confidentialité
                  </Button>
                </Link>
                <Link href="/terms">
                  <Button variant="outline" className="rounded-xl">
                    Conditions Générales d'Utilisation
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button variant="outline" className="rounded-xl">
                    Nous contacter
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            className="mt-16 text-center text-sm text-kaika-slate-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <p>Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}






