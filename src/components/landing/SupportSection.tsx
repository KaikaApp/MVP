"use client";

import { motion } from "framer-motion";
import { LifeBuoy, Bot, Shield, Heart, MessageCircle, Sparkles, Activity, Users } from "lucide-react";
import { FloatingBlobs } from "./illustrations/FloatingBlobs";

export function SupportSection() {
  return (
    <section
      id="support"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-cream-50 via-peach-100/30 to-white" />
      <FloatingBlobs variant="subtle" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-peach-100 text-peach-400 text-xs uppercase tracking-[0.15em] font-medium mb-4">
            Soutien émotionnel
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
            Vous n'êtes jamais seule
          </h2>
          <p className="text-lg text-text-secondary max-w-lg mx-auto">
            Du soutien humain et bienveillant quand vous en avez besoin
          </p>
        </motion.div>

        {/* Two columns */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* SOS Community */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="card-feminine h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-coral-300 to-coral-400 flex items-center justify-center">
                  <LifeBuoy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-display text-text-primary">
                    SOS Communautaire
                  </h3>
                  <p className="text-sm text-text-muted">Entraide entre utilisatrices</p>
                </div>
              </div>

              {/* Chat bubble mockup */}
              <div className="mb-6 p-4 rounded-2xl bg-cream-50/80">
                <div className="space-y-3">
                  <motion.div
                    className="flex justify-end"
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                  >
                    <div className="max-w-[80%] p-3 rounded-2xl rounded-br-sm bg-gradient-to-br from-rose-200 to-rose-300 text-text-primary text-sm">
                      J'ai besoin de parler à quelqu'un...
                    </div>
                  </motion.div>
                  <motion.div
                    className="flex justify-start"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                  >
                    <div className="max-w-[80%] p-3 rounded-2xl rounded-bl-sm bg-white border border-rose-100 text-text-secondary text-sm">
                      Je suis là pour toi. Prends ton temps 💕
                    </div>
                  </motion.div>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { icon: Users, text: "Connexion anonyme et sécurisée" },
                  { icon: Shield, text: "Modération bienveillante 24/7" },
                  { icon: Heart, text: "Aucun jugement, que de l'écoute" },
                ].map((item, index) => {
                  const IconComponent = item.icon;
                  return (
                    <div
                      key={index}
                      className="flex items-center gap-3 text-sm text-text-secondary"
                    >
                      <IconComponent className="w-4 h-4 text-coral-400 shrink-0" />
                      <span>{item.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Emma Bot */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="card-feminine h-full relative overflow-hidden">
              {/* Decorative gradient */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-lilas-100/40 rounded-full blur-2xl" />

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-lilas-400 to-lavender-400 flex items-center justify-center">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-display text-text-primary">
                      Emma
                    </h3>
                    <p className="text-sm text-text-muted">Votre compagne émotionnelle IA</p>
                  </div>
                </div>

                {/* Emma avatar and greeting */}
                <div className="mb-6 text-center py-6">
                  <motion.div
                    className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-lilas-200 via-rose-100 to-peach-100 flex items-center justify-center shadow-lg"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <span className="text-3xl">🌸</span>
                  </motion.div>
                  <p className="text-text-secondary italic text-sm">
                    "Comment te sens-tu aujourd'hui ?"
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    { icon: MessageCircle, text: "Écoute attentive et sans jugement" },
                    { icon: Activity, text: "Micro-exercices adaptés à votre humeur" },
                    { icon: Sparkles, text: "Suggestions d'écriture personnalisées" },
                  ].map((item, index) => {
                    const IconComponent = item.icon;
                    return (
                      <div
                        key={index}
                        className="flex items-center gap-3 text-sm text-text-secondary"
                      >
                        <IconComponent className="w-4 h-4 text-lilas-500 shrink-0" />
                        <span>{item.text}</span>
                      </div>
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

