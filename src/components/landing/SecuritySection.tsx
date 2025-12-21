"use client";

import { motion } from "framer-motion";
import { Shield, Lock, Eye, EyeOff, Server, Heart, CheckCircle } from "lucide-react";

const values = [
  {
    icon: Lock,
    title: "Chiffrement de bout en bout",
    description: "Vos écrits sont chiffrés avant même de quitter votre appareil. Personne ne peut les lire, pas même nous.",
  },
  {
    icon: EyeOff,
    title: "Rien de public par défaut",
    description: "Tout ce que vous écrivez reste privé. Vous choisissez explicitement ce que vous souhaitez partager.",
  },
  {
    icon: Server,
    title: "Données en Europe",
    description: "Vos données sont hébergées en France, protégées par le RGPD et les lois européennes.",
  },
  {
    icon: Eye,
    title: "Contrôle total",
    description: "Exportez ou supprimez toutes vos données à tout moment. Votre journal vous appartient.",
  },
];

const commitments = [
  "Aucune publicité, jamais",
  "Aucune vente de vos données",
  "Aucune lecture de vos écrits par une IA tierce",
  "Suppression réelle à la demande",
];

export function SecuritySection() {
  return (
    <section
      id="security"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(160deg, #fef2f4 0%, #fefdfb 30%, #f8f5ff 60%, #fef0f2 100%)",
        }}
      />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-green-100 text-green-600 text-xs uppercase tracking-[0.15em] font-medium mb-4">
            Sécurité & Valeurs
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
            Votre intimité est sacrée
          </h2>
          <p className="text-lg text-text-secondary max-w-lg mx-auto">
            Nous croyons profondément au respect de votre vie privée
          </p>
        </motion.div>

        {/* Shield illustration */}
        <motion.div
          className="flex justify-center mb-12"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="w-24 h-24 rounded-3xl bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center shadow-lg"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <Shield className="w-12 h-12 text-green-600" />
          </motion.div>
        </motion.div>

        {/* Values grid */}
        <div className="grid sm:grid-cols-2 gap-6 mb-12">
          {values.map((value, index) => {
            const IconComponent = value.icon;
            return (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <motion.div
                  className="card-feminine h-full"
                  whileHover={{ y: -4 }}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                      <IconComponent className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-primary mb-2">
                        {value.title}
                      </h3>
                      <p className="text-sm text-text-secondary leading-relaxed">
                        {value.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Our commitments */}
        <motion.div
          className="max-w-xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <div className="p-6 rounded-2xl bg-white/70 backdrop-blur-sm border border-rose-100/50 shadow-soft">
            <div className="flex items-center gap-3 mb-4">
              <Heart className="w-5 h-5 text-dusty" />
              <h3 className="font-display text-text-primary">Nos engagements</h3>
            </div>
            <div className="space-y-3">
              {commitments.map((commitment, index) => (
                <motion.div
                  key={index}
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                >
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  <span className="text-sm text-text-secondary">{commitment}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

