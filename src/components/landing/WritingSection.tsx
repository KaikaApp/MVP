"use client";

import { motion } from "framer-motion";
import { BookOpen, FolderOpen, Search, TreePine, MessageCircle, FileText, Download } from "lucide-react";
import { TreeOfLife } from "./illustrations/TreeOfLife";
import { NotebookIllustration } from "./illustrations/NotebookIllustration";

export function WritingSection() {
  return (
    <section
      id="writing"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-rose-50/40 to-cream-50" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16 md:mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-rose-100 text-dusty text-xs uppercase tracking-[0.15em] font-medium mb-4">
            Écriture & Introspection
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
            Votre espace d'écriture intime
          </h2>
          <p className="text-lg text-text-secondary max-w-lg mx-auto">
            Journal, classeurs, ou exploration guidée de votre histoire personnelle
          </p>
        </motion.div>

        {/* Two columns layout */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Journal & Classeurs */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="card-feminine h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-400 to-dusty flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-display text-text-primary">
                    Journal & Classeurs
                  </h3>
                  <p className="text-sm text-text-muted">Organisez vos écrits comme vous le souhaitez</p>
                </div>
              </div>

              {/* Notebook illustration */}
              <div className="mb-6">
                <NotebookIllustration variant="stack" className="w-32 h-24 mx-auto" />
              </div>

              {/* Features list */}
              <div className="space-y-3">
                {[
                  { icon: BookOpen, text: "Livres personnalisés avec couvertures uniques" },
                  { icon: FolderOpen, text: "Intercalaires pour structurer vos pensées" },
                  { icon: Search, text: "Recherche puissante dans tous vos écrits" },
                ].map((item, index) => {
                  const IconComponent = item.icon;
                  return (
                    <motion.div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-xl bg-cream-50/50"
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                    >
                      <IconComponent className="w-4 h-4 text-dusty shrink-0" />
                      <span className="text-sm text-text-secondary">{item.text}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Story Mode - Tree of Life */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="card-feminine h-full relative overflow-hidden">
              {/* Decorative gradient */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-lilas-100/30 rounded-full blur-3xl" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-lilas-400 to-plum-400 flex items-center justify-center">
                    <TreePine className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-display text-text-primary">
                      Mode Story
                    </h3>
                    <p className="text-sm text-text-muted">L'Arbre de Vie</p>
                  </div>
                </div>

                {/* Tree illustration */}
                <div className="mb-6 flex justify-center">
                  <TreeOfLife className="w-40 h-56" />
                </div>

                {/* Description */}
                <p className="text-text-secondary text-sm mb-6 leading-relaxed">
                  Explorez votre histoire personnelle à travers un dialogue guidé. 
                  Construisez votre arbre de vie, branche par branche, en revisitant 
                  vos souvenirs avec douceur.
                </p>

                {/* Features */}
                <div className="space-y-3">
                  {[
                    { icon: MessageCircle, text: "Dialogue guidé bienveillant" },
                    { icon: FileText, text: "Synthèse narrative de votre parcours" },
                    { icon: Download, text: "Export en PDF ou ePub" },
                  ].map((item, index) => {
                    const IconComponent = item.icon;
                    return (
                      <motion.div
                        key={index}
                        className="flex items-center gap-3 p-3 rounded-xl bg-lilas-50/50"
                        initial={{ opacity: 0, x: 10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 + index * 0.1 }}
                      >
                        <IconComponent className="w-4 h-4 text-lilas-500 shrink-0" />
                        <span className="text-sm text-text-secondary">{item.text}</span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

