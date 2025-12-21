"use client";

import { motion } from "framer-motion";
import { BookOpen, PenTool, HelpCircle, Scroll, Heart, MessageSquare } from "lucide-react";
import { Fireflies } from "./illustrations/Fireflies";

const FABLES_FIREFLY_COLORS = ["bg-lilas-300", "bg-gold-300"];

export function FablesSection() {
  return (
    <section
      id="fables"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-lavender-100/40 to-lilas-50/30" />
      <Fireflies count={8} className="opacity-40" colors={FABLES_FIREFLY_COLORS} />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-lavender-100 text-lavender-400 text-xs uppercase tracking-[0.15em] font-medium mb-4">
            Création & Communauté
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
            Fables
          </h2>
          <p className="text-lg text-text-secondary max-w-lg mx-auto">
            Lisez, créez et partagez des histoires dans un flux poétique et inspirant
          </p>
        </motion.div>

        {/* Features grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {[
            {
              icon: Scroll,
              title: "Lecture en flux",
              description: "Découvrez des fables créées par la communauté dans un fil infini d'histoires touchantes.",
              gradient: "from-lavender-300 to-lilas-400",
            },
            {
              icon: PenTool,
              title: "Création libre",
              description: "Écrivez vos propres fables et partagez-les anonymement ou sous votre plume.",
              gradient: "from-rose-300 to-dusty",
            },
            {
              icon: HelpCircle,
              title: "Question de la semaine",
              description: "Répondez à une question profonde et lisez les réponses anonymes des autres.",
              gradient: "from-gold-300 to-gold-400",
            },
          ].map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <motion.div
                  className="card-feminine h-full text-center p-8"
                  whileHover={{ y: -6 }}
                >
                  <div
                    className={`w-14 h-14 mx-auto mb-5 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg`}
                  >
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-display text-text-primary mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Weekly question preview */}
        <motion.div
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <div className="p-8 rounded-3xl bg-white/80 backdrop-blur-sm border border-lavender-200/50 shadow-soft text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-200/50 text-gold-500 text-xs font-medium mb-4">
              <HelpCircle className="w-3 h-3" />
              Question de la semaine
            </div>
            <h3 className="text-xl sm:text-2xl font-display text-text-primary mb-4 italic">
              "Quel est le conseil que vous auriez aimé recevoir il y a 5 ans ?"
            </h3>
            <div className="flex items-center justify-center gap-6 text-sm text-text-muted">
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" />
                <span>342 réponses</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Heart className="w-4 h-4" />
                <span>1.2k cœurs</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

