"use client";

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
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-green-100 text-green-600 text-xs uppercase tracking-[0.15em] font-medium mb-4">
            Sécurité & Valeurs
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
            Votre intimité est sacrée
          </h2>
          <p className="text-lg text-text-secondary max-w-lg mx-auto">
            Nous croyons profondément au respect de votre vie privée
          </p>
        </div>

        {/* Shield illustration */}
        <div className="flex justify-center mb-12">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center shadow-lg">
            <Shield className="w-12 h-12 text-green-600" />
          </div>
        </div>

        {/* Values grid */}
        <div className="grid sm:grid-cols-2 gap-6 mb-12">
          {values.map((value) => {
            const IconComponent = value.icon;
            return (
              <div key={value.title}>
                <div className="card-feminine h-full transition-transform duration-300 hover:-translate-y-1">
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
                </div>
              </div>
            );
          })}
        </div>

        {/* Our commitments */}
        <div className="max-w-xl mx-auto">
          <div className="p-6 rounded-2xl bg-white/70 backdrop-blur-sm border border-rose-100/50 shadow-soft">
            <div className="flex items-center gap-3 mb-4">
              <Heart className="w-5 h-5 text-dusty" />
              <h3 className="font-display text-text-primary">Nos engagements</h3>
            </div>
            <div className="space-y-3">
              {commitments.map((commitment, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3"
                >
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  <span className="text-sm text-text-secondary">{commitment}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
