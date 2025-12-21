"use client";

import { motion } from "framer-motion";
import { Users, MousePointer2, MessageSquare, History, Edit3 } from "lucide-react";

export function CoeditionSection() {
  return (
    <section
      id="coedition"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-cream-50 via-lilas-50/20 to-white" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-lilas-100 text-lilas-500 text-xs uppercase tracking-[0.15em] font-medium mb-4">
            Co-édition
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
            Écrivez ensemble, en temps réel
          </h2>
          <p className="text-lg text-text-secondary max-w-lg mx-auto">
            Créez des projets collaboratifs avec vos proches ou co-auteurs
          </p>
        </motion.div>

        {/* Editor mockup */}
        <motion.div
          className="max-w-3xl mx-auto mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="rounded-2xl overflow-hidden shadow-premium border border-rose-100/50">
            {/* Toolbar */}
            <div className="px-4 py-3 bg-white/90 border-b border-cream-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-300" />
                  <div className="w-3 h-3 rounded-full bg-gold-300" />
                  <div className="w-3 h-3 rounded-full bg-green-300" />
                </div>
                <span className="text-sm text-text-muted ml-2">Notre histoire.kaika</span>
              </div>
              <div className="flex items-center gap-2">
                {/* Avatars */}
                <div className="flex -space-x-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-rose-300 to-rose-400 border-2 border-white flex items-center justify-center text-xs text-white">
                    M
                  </div>
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-lilas-300 to-lilas-400 border-2 border-white flex items-center justify-center text-xs text-white">
                    S
                  </div>
                </div>
                <span className="text-xs text-text-muted">2 personnes</span>
              </div>
            </div>

            {/* Editor content */}
            <div className="p-6 bg-white/80 min-h-[250px] relative">
              <div className="space-y-4 text-text-secondary">
                <p className="font-display text-xl text-text-primary">
                  Chapitre 1 : Le commencement
                </p>
                <p>
                  C'était un matin de printemps, le genre de matin où tout semble possible.
                  <motion.span
                    className="inline-block w-0.5 h-5 bg-rose-400 ml-0.5"
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                </p>
                <p className="text-text-muted">
                  Le soleil filtrait à travers les rideaux, dessinant des motifs dorés sur le parquet...
                </p>
              </div>

              {/* Collaborative cursor */}
              <motion.div
                className="absolute"
                animate={{
                  top: ["40%", "45%", "42%"],
                  left: ["60%", "65%", "62%"],
                }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                <div className="relative">
                  <MousePointer2 className="w-4 h-4 text-lilas-500 fill-lilas-400" />
                  <span className="absolute -top-5 left-4 px-2 py-0.5 rounded text-xs text-white bg-lilas-500 whitespace-nowrap">
                    Sophie
                  </span>
                </div>
              </motion.div>

              {/* Comment indicator */}
              <motion.div
                className="absolute top-16 right-4"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, type: "spring" }}
              >
                <div className="w-8 h-8 rounded-full bg-gold-100 border border-gold-300 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-gold-500" />
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Features */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Edit3,
              title: "Édition temps réel",
              description: "Voyez les modifications instantanément",
            },
            {
              icon: MousePointer2,
              title: "Curseurs colorés",
              description: "Suivez où chacun écrit",
            },
            {
              icon: MessageSquare,
              title: "Commentaires",
              description: "Annotez et discutez du texte",
            },
            {
              icon: History,
              title: "Historique",
              description: "Revenez à n'importe quelle version",
            },
          ].map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <motion.div
                  className="p-5 rounded-2xl bg-white/60 backdrop-blur-sm border border-lilas-100/50 text-center hover:border-lilas-200 transition-colors"
                  whileHover={{ y: -4 }}
                >
                  <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-lilas-100 flex items-center justify-center">
                    <IconComponent className="w-5 h-5 text-lilas-500" />
                  </div>
                  <h3 className="font-semibold text-text-primary mb-1 text-sm">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-text-muted">
                    {feature.description}
                  </p>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

