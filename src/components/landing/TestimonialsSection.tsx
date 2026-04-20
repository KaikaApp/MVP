"use client";

import { Quote, Star } from "lucide-react";
import { FadeInWhenVisible, StaggerItem, StaggerWhenVisible } from "./illustrations/LandingMotion";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  gradient: string;
  initials: string;
}

const testimonials: Testimonial[] = [
  {
    quote:
      "Kaika est devenu mon rituel du soir. Un espace à moi, sans écran bruyant, pour poser mes pensées et respirer.",
    name: "Camille",
    role: "Utilisatrice depuis 6 mois",
    gradient: "from-rose-300 to-dusty",
    initials: "CM",
  },
  {
    quote:
      "J'écris avec ma meilleure amie via Complice. On est à 600 km mais on se sent proches, sans jamais lire ce que l'autre écrit.",
    name: "Léa",
    role: "Complice depuis 3 mois",
    gradient: "from-lilas-300 to-plum-400",
    initials: "LA",
  },
  {
    quote:
      "Ce que j'aime, c'est la douceur. Pas de notifications agressives, pas d'injonction. Juste un refuge pour se retrouver.",
    name: "Sophie",
    role: "Utilisatrice depuis 1 an",
    gradient: "from-peach-300 to-coral-400",
    initials: "SP",
  },
];

function AvatarBubble({ gradient, initials }: { gradient: string; initials: string }) {
  return (
    <div
      className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-semibold text-sm shadow-soft ring-2 ring-white`}
      aria-hidden
    >
      {initials}
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-rose-50/30 to-white" />
      <div className="absolute top-1/4 -right-20 w-60 h-60 rounded-full bg-lilas-200/20 blur-3xl" />
      <div className="absolute bottom-1/4 -left-20 w-60 h-60 rounded-full bg-rose-200/20 blur-3xl" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <FadeInWhenVisible>
            <span className="inline-block px-4 py-1.5 rounded-full bg-rose-100 text-dusty text-xs uppercase tracking-[0.15em] font-medium mb-4">
              Elles en parlent
            </span>
          </FadeInWhenVisible>
          <FadeInWhenVisible delay={0.05}>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
              Des milliers de femmes,
              <br />
              <span className="text-gradient-rose">une même douceur</span>
            </h2>
          </FadeInWhenVisible>
        </div>

        {/* Grid */}
        <StaggerWhenVisible className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <StaggerItem key={t.name}>
              <figure className="card-feminine h-full p-6 md:p-7 flex flex-col">
                <Quote className="w-6 h-6 text-dusty/60 mb-4" aria-hidden />
                <blockquote className="text-text-secondary text-[15px] leading-relaxed flex-1 mb-6">
                  {t.quote}
                </blockquote>
                <div className="flex items-center gap-3 pt-4 border-t border-rose-100/60">
                  <AvatarBubble gradient={t.gradient} initials={t.initials} />
                  <div className="flex-1 min-w-0">
                    <figcaption className="text-sm font-semibold text-text-primary truncate">
                      {t.name}
                    </figcaption>
                    <p className="text-xs text-text-muted truncate">{t.role}</p>
                  </div>
                  <div className="flex gap-0.5" aria-label="5 étoiles">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-gold-400 text-gold-400" aria-hidden />
                    ))}
                  </div>
                </div>
              </figure>
            </StaggerItem>
          ))}
        </StaggerWhenVisible>

        {/* Social proof band */}
        <FadeInWhenVisible delay={0.15}>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm text-text-muted">
            <span className="flex items-center gap-2">
              <span className="font-display text-xl text-text-primary">2 000+</span>
              utilisatrices actives
            </span>
            <span className="hidden sm:inline w-px h-5 bg-rose-200" aria-hidden />
            <span className="flex items-center gap-2">
              <span className="font-display text-xl text-text-primary">4,9</span>
              <span className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-gold-400 text-gold-400" aria-hidden />
                ))}
              </span>
              sur 5
            </span>
            <span className="hidden sm:inline w-px h-5 bg-rose-200" aria-hidden />
            <span className="flex items-center gap-2">
              <span className="font-display text-xl text-text-primary">120k</span>
              entrées écrites
            </span>
          </div>
        </FadeInWhenVisible>
      </div>
    </section>
  );
}
