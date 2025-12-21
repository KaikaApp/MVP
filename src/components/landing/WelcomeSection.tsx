"use client";

import { motion } from "framer-motion";
import { Sun, Flame, Zap, Sparkles, Calendar, Award } from "lucide-react";
import { FloatingBlobs } from "./illustrations/FloatingBlobs";

const features = [
  {
    icon: Sun,
    title: "Message de bienvenue",
    description: "Chaque jour, un mot doux et personnalisé pour vous accueillir et vous inspirer.",
    color: "text-gold-500",
    bgColor: "bg-gold-200/50",
  },
  {
    icon: Flame,
    title: "Jauge d'élan",
    description: "Visualisez votre momentum d'écriture avec une jauge douce qui célèbre votre régularité.",
    color: "text-rose-500",
    bgColor: "bg-rose-100",
  },
  {
    icon: Zap,
    title: "Raccourcis rapides",
    description: "Accédez en un clic à vos espaces préférés : journal, classeurs, complice...",
    color: "text-lilas-500",
    bgColor: "bg-lilas-100",
  },
  {
    icon: Sparkles,
    title: "Rituel du jour",
    description: "Une suggestion d'écriture quotidienne pour nourrir votre pratique et votre créativité.",
    color: "text-peach-400",
    bgColor: "bg-peach-100",
  },
  {
    icon: Calendar,
    title: "Suivi bienveillant",
    description: "Pas de pression, juste de la douceur. Votre streak célèbre vos efforts sans culpabiliser.",
    color: "text-dusty",
    bgColor: "bg-rose-50",
  },
  {
    icon: Award,
    title: "Petites victoires",
    description: "Des badges discrets qui reconnaissent votre cheminement et vos moments de courage.",
    color: "text-gold-400",
    bgColor: "bg-gold-200/30",
  },
];

export function WelcomeSection() {
  return (
    <section
      id="welcome"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-lilas-50/30 to-white" />
      <FloatingBlobs variant="section" />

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
            Accueil intelligent
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
            Un accueil pensé pour vous
          </h2>
          <p className="text-lg text-text-secondary max-w-lg mx-auto">
            Dès votre arrivée, Kaika vous enveloppe de douceur et vous guide vers l'écriture
          </p>
        </motion.div>

        {/* Momentum Gauge Illustration */}
        <motion.div
          className="max-w-md mx-auto mb-16"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="relative p-8 rounded-3xl bg-white/80 backdrop-blur-sm border border-rose-100/50 shadow-soft">
            <div className="text-center mb-6">
              <p className="text-sm text-text-muted mb-2">Votre élan d'écriture</p>
              <div className="flex items-center justify-center gap-2">
                <Flame className="w-5 h-5 text-rose-500" />
                <span className="text-2xl font-display text-text-primary">7 jours</span>
              </div>
            </div>
            
            {/* Gauge */}
            <div className="relative h-4 rounded-full bg-cream-200 overflow-hidden mb-4">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  background: "linear-gradient(90deg, #fbb6c4 0%, #bfa3e6 100%)",
                }}
                initial={{ width: "0%" }}
                whileInView={{ width: "70%" }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
              />
            </div>
            
            {/* Week dots */}
            <div className="flex justify-between px-2">
              {["L", "M", "M", "J", "V", "S", "D"].map((day, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <motion.div
                    className={`w-3 h-3 rounded-full ${
                      i < 5 
                        ? "bg-gradient-to-br from-rose-400 to-lilas-400" 
                        : "bg-cream-200"
                    }`}
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                  />
                  <span className="text-[10px] text-text-muted">{day}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, duration: 0.5 }}
              >
                <motion.div
                  className="flex items-start gap-4 p-5 rounded-2xl bg-white/60 backdrop-blur-sm border border-rose-100/30 hover:border-rose-200/50 transition-all duration-300"
                  whileHover={{ y: -4 }}
                >
                  <div
                    className={`w-12 h-12 rounded-xl ${feature.bgColor} flex items-center justify-center shrink-0`}
                  >
                    <IconComponent className={`w-5 h-5 ${feature.color}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

