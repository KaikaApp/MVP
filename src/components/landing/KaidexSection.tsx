"use client";

import { motion } from "framer-motion";
import { Sparkles, Star, TrendingUp, Lock } from "lucide-react";

const creatures = [
  { emoji: "🦋", name: "Papillon", rarity: "Commun", color: "from-rose-200 to-rose-300", unlocked: true },
  { emoji: "🦊", name: "Renard", rarity: "Rare", color: "from-peach-200 to-peach-300", unlocked: true },
  { emoji: "🦉", name: "Hibou", rarity: "Épique", color: "from-lilas-200 to-lilas-300", unlocked: true },
  { emoji: "🦄", name: "Licorne", rarity: "Légendaire", color: "from-gold-200 to-gold-300", unlocked: false },
  { emoji: "🐉", name: "Dragon", rarity: "Légendaire", color: "from-lavender-200 to-lavender-300", unlocked: false },
  { emoji: "🦢", name: "Cygne", rarity: "Rare", color: "from-cream-200 to-cream-300", unlocked: true },
];

const rarityColors: Record<string, string> = {
  "Commun": "text-slate-500 bg-slate-100",
  "Rare": "text-blue-500 bg-blue-100",
  "Épique": "text-purple-500 bg-purple-100",
  "Légendaire": "text-amber-600 bg-amber-100",
};

export function KaidexSection() {
  return (
    <section
      id="kaidex"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-lilas-50/30 via-white to-rose-50/30" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-gold-200/50 text-gold-500 text-xs uppercase tracking-[0.15em] font-medium mb-4">
            Gamification douce
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
            Le Kaidex
          </h2>
          <p className="text-lg text-text-secondary max-w-lg mx-auto">
            Collectionnez des créatures symboliques au fil de votre cheminement émotionnel
          </p>
        </motion.div>

        {/* Creatures grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
          {creatures.map((creature, index) => (
            <motion.div
              key={creature.name}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08, duration: 0.4 }}
            >
              <motion.div
                className={`relative p-4 rounded-2xl bg-gradient-to-br ${creature.color} ${
                  !creature.unlocked ? "opacity-50 grayscale" : ""
                } ${creature.rarity === "Légendaire" && creature.unlocked ? "kaidex-legendary-glow" : ""}`}
                whileHover={creature.unlocked ? { scale: 1.05, rotate: 2 } : {}}
              >
                {!creature.unlocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/10 rounded-2xl">
                    <Lock className="w-6 h-6 text-white/70" />
                  </div>
                )}
                <div className="text-center">
                  <motion.span
                    className="text-4xl block mb-2"
                    animate={creature.unlocked ? { y: [0, -3, 0] } : {}}
                    transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                  >
                    {creature.emoji}
                  </motion.span>
                  <p className="text-xs font-medium text-text-primary mb-1">
                    {creature.name}
                  </p>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${
                      rarityColors[creature.rarity]
                    }`}
                  >
                    {creature.rarity}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Progress and features */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Progress card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="card-feminine">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400 to-dusty flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary">Votre progression</h3>
                  <p className="text-xs text-text-muted">4 créatures sur 24 débloquées</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-text-muted mb-2">
                  <span>Niveau 3</span>
                  <span>17%</span>
                </div>
                <div className="h-3 rounded-full bg-cream-200 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-rose-400 to-lilas-400"
                    initial={{ width: "0%" }}
                    whileInView={{ width: "17%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.3 }}
                  />
                </div>
              </div>

              <p className="text-sm text-text-secondary">
                Continuez votre cheminement pour débloquer de nouvelles créatures magiques.
              </p>
            </div>
          </motion.div>

          {/* How it works */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="card-feminine">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-500 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-text-primary">Comment ça marche ?</h3>
              </div>

              <div className="space-y-4">
                {[
                  { icon: "✍️", text: "Écrivez régulièrement pour progresser" },
                  { icon: "🎁", text: "Débloquez des créatures à chaque palier" },
                  { icon: "⭐", text: "Les légendaires récompensent les grandes étapes" },
                  { icon: "🏆", text: "Chaque créature symbolise une émotion explorée" },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: 10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="text-sm text-text-secondary">{item.text}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

