"use client";

import { motion } from "framer-motion";
import { Users, Eye, EyeOff, CalendarDays, AlertCircle, Heart } from "lucide-react";

export function CompliceSection() {
  return (
    <section
      id="complice"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background - Warm gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, #3d3028 0%, #4a3d35 50%, #3d3028 100%)",
        }}
      />

      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-rose-300/30 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-lilas-300/30 to-transparent" />
      <div className="absolute top-1/4 -left-20 w-40 h-40 rounded-full bg-rose-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 -right-20 w-40 h-40 rounded-full bg-lilas-500/10 blur-3xl" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-rose-200 text-xs uppercase tracking-[0.15em] font-medium mb-4">
            Écrire à deux
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-white mb-5">
            Votre Complice d'écriture
          </h2>
          <p className="text-lg text-white/70 max-w-xl mx-auto">
            Partagez un espace d'écriture avec quelqu'un de précieux, 
            sans jamais lire ce que l'autre écrit
          </p>
        </motion.div>

        {/* Main content */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Illustration */}
          <motion.div
            className="order-2 lg:order-1"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="relative">
              {/* Two notebooks side by side */}
              <div className="flex justify-center items-end gap-4">
                {/* Notebook 1 */}
                <motion.div
                  className="w-32 h-44 rounded-xl bg-gradient-to-br from-rose-200 to-rose-300 shadow-xl p-3 relative"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <div className="absolute top-3 right-3 w-3 h-3 rounded-full bg-green-400 animate-pulse" />
                  <div className="space-y-2 mt-6">
                    <div className="h-1.5 w-full bg-white/40 rounded" />
                    <div className="h-1.5 w-4/5 bg-white/30 rounded" />
                    <div className="h-1.5 w-full bg-white/40 rounded" />
                    <div className="h-1.5 w-3/4 bg-white/30 rounded" />
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="text-xs text-white/70">Vous</span>
                  </div>
                </motion.div>

                {/* Heart connection */}
                <motion.div
                  className="flex items-center justify-center"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Heart className="w-8 h-8 text-rose-400 fill-rose-400" />
                </motion.div>

                {/* Notebook 2 */}
                <motion.div
                  className="w-32 h-44 rounded-xl bg-gradient-to-br from-lilas-200 to-lilas-300 shadow-xl p-3 relative"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, delay: 0.5 }}
                >
                  <div className="absolute top-3 right-3 w-3 h-3 rounded-full bg-amber-400 animate-pulse" />
                  <div className="space-y-2 mt-6">
                    <div className="h-1.5 w-4/5 bg-white/40 rounded" />
                    <div className="h-1.5 w-full bg-white/30 rounded" />
                    <div className="h-1.5 w-3/4 bg-white/40 rounded" />
                    <div className="h-1.5 w-full bg-white/30 rounded" />
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="text-xs text-white/70">Complice</span>
                  </div>
                </motion.div>
              </div>

              {/* Presence indicators legend */}
              <div className="flex justify-center gap-6 mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                  <span className="text-xs text-white/60">En train d'écrire</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="text-xs text-white/60">Actif récemment</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Features */}
          <motion.div
            className="order-1 lg:order-2"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="space-y-4">
              {[
                {
                  icon: EyeOff,
                  title: "Intimité préservée",
                  description: "Écrivez côte à côte sans jamais voir ce que l'autre écrit. Un lien de confiance unique.",
                },
                {
                  icon: Eye,
                  title: "Présence douce",
                  description: "Voyez quand votre complice écrit grâce à des indicateurs discrets et chaleureux.",
                },
                {
                  icon: CalendarDays,
                  title: "Récap hebdomadaire",
                  description: "Recevez un résumé de votre semaine d'écriture partagée, sans contenu révélé.",
                },
                {
                  icon: AlertCircle,
                  title: "Bouton SOS",
                  description: "En cas de moment difficile, alertez votre complice discrètement pour recevoir du soutien.",
                },
              ].map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    whileHover={{ x: 5 }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                        <IconComponent className="w-5 h-5 text-rose-300" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white mb-1">
                          {feature.title}
                        </h3>
                        <p className="text-sm text-white/60 leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

