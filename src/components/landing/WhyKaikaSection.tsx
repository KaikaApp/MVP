"use client";

import { motion } from "framer-motion";
import { PenLine, Heart, TrendingUp, Users } from "lucide-react";
import { FloatingBlobs } from "./illustrations/FloatingBlobs";

const pillars = [
  {
    icon: PenLine,
    title: "Écrire",
    description: "Un espace d'écriture épuré et apaisant où vos mots coulent naturellement, sans pression ni jugement.",
    color: "from-rose-400 to-dusty",
    bgLight: "bg-rose-50",
  },
  {
    icon: Heart,
    title: "Ressentir",
    description: "Explorez vos émotions en profondeur grâce à des outils doux et des guides bienveillants.",
    color: "from-lilas-400 to-plum-400",
    bgLight: "bg-lilas-50",
  },
  {
    icon: TrendingUp,
    title: "Avancer",
    description: "Observez votre évolution émotionnelle et célébrez chaque pas de votre cheminement intérieur.",
    color: "from-peach-400 to-coral-400",
    bgLight: "bg-peach-100",
  },
  {
    icon: Users,
    title: "Être accompagnée",
    description: "Partagez des moments d'écriture avec vos proches ou trouvez du soutien dans notre communauté.",
    color: "from-gold-400 to-gold-500",
    bgLight: "bg-gold-200/50",
  },
];

export function WhyKaikaSection() {
  return (
    <section
      id="why-kaika"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-cream-50 to-white" />
      <FloatingBlobs variant="subtle" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16 md:mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-rose-100 text-dusty text-xs uppercase tracking-[0.15em] font-medium mb-4">
            Notre mission
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-6">
            Pourquoi Kaika ?
          </h2>
          <p className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed">
            Parce que chaque femme mérite un espace sûr pour déposer ses pensées, 
            comprendre ses émotions et se reconnecter à elle-même. 
            <span className="text-dusty font-medium"> Kaika est ce refuge.</span>
          </p>
        </motion.div>

        {/* Emotional quote */}
        <motion.div
          className="max-w-3xl mx-auto mb-16 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <blockquote className="text-xl sm:text-2xl font-display text-text-primary italic leading-relaxed">
            "L'écriture est un acte de courage. Poser des mots sur ce que l'on ressent, 
            c'est déjà commencer à guérir."
          </blockquote>
        </motion.div>

        {/* Pillars Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar, index) => {
            const IconComponent = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <motion.div
                  className="card-feminine h-full text-center p-8"
                  whileHover={{ y: -6 }}
                >
                  {/* Icon */}
                  <div
                    className={`w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${pillar.color} flex items-center justify-center shadow-lg`}
                  >
                    <IconComponent className="w-7 h-7 text-white" />
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-display text-text-primary mb-3">
                    {pillar.title}
                  </h3>

                  {/* Description */}
                  <p className="text-text-secondary leading-relaxed text-sm">
                    {pillar.description}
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

