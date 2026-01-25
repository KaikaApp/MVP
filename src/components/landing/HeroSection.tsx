"use client";

import Link from "next/link";
import { Heart, ArrowRight, ChevronDown } from "lucide-react";
import { FloatingBlobs } from "./illustrations/FloatingBlobs";

interface HeroSectionProps {
  onScrollToSection: (id: string) => void;
}

export function HeroSection({ onScrollToSection }: HeroSectionProps) {
  return (
    <section
      className="relative min-h-screen flex flex-col pt-20 overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-kaika-hero" />
      <FloatingBlobs variant="hero" />

      <div className="flex-1 flex flex-col items-center justify-center px-5 sm:px-8 py-16 md:py-20">
        <div className="text-center max-w-3xl mx-auto relative z-10">
          {/* Badge */}
          <div className="mb-8">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 backdrop-blur-sm border border-rose-200/50 text-text-secondary text-sm shadow-soft">
              <span className="font-medium">Votre journal émotionnel</span>
            </span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-display mb-8 leading-[1.1] tracking-tight">
            <span className="block text-text-primary mb-2">
              Votre refuge pour
            </span>
            <span className="block text-gradient-rose">
              écrire, ressentir, grandir
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-text-secondary mb-12 max-w-xl mx-auto leading-relaxed font-light">
            Un espace doux et bienveillant pour explorer vos émotions, 
            cultiver votre bien-être intérieur et vous sentir accompagnée, 
            seule ou avec ceux qui comptent.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/auth/register">
              <button
                className="group flex items-center gap-3 px-8 py-4 rounded-full font-medium text-base text-white shadow-rose transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5"
                style={{
                  background:
                    "linear-gradient(135deg, #c9a3ab 0%, #b38b94 50%, #a584d6 100%)",
                  backgroundSize: "200% 200%",
                }}
              >
                <Heart className="w-5 h-5" />
                Commencer à écrire gratuitement
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </Link>
            <button
              onClick={() => onScrollToSection("why-kaika")}
              className="flex items-center gap-2 px-6 py-4 text-text-secondary font-medium hover:text-dusty transition-all duration-300"
            >
              Découvrir Kaika
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Mockup Illustration */}
          <div className="relative max-w-xs mx-auto">
            {/* Phone mockup */}
            <div className="relative">
              <div className="w-48 h-96 mx-auto rounded-[2.5rem] bg-gradient-to-b from-gray-800 to-gray-900 p-2 shadow-premium">
                <div className="w-full h-full rounded-[2rem] bg-gradient-to-b from-cream-50 via-rose-50/50 to-lilas-50/30 overflow-hidden relative">
                  {/* Screen content mockup */}
                  <div className="absolute inset-0 p-4">
                    <div className="w-12 h-12 rounded-2xl bg-rose-100 mb-4 flex items-center justify-center">
                      <Heart className="w-6 h-6 text-dusty" />
                    </div>
                    <div className="space-y-2 mb-6">
                      <div className="h-3 w-24 bg-rose-200/50 rounded-full" />
                      <div className="h-2 w-32 bg-lilas-200/30 rounded-full" />
                    </div>
                    <div className="space-y-3">
                      <div className="h-16 w-full bg-white/60 rounded-xl shadow-soft" />
                      <div className="h-16 w-full bg-white/60 rounded-xl shadow-soft" />
                      <div className="h-16 w-full bg-white/60 rounded-xl shadow-soft" />
                    </div>
                  </div>
                </div>
              </div>
              {/* Notch */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-5 bg-gray-900 rounded-full" />
            </div>

            {/* Floating decorative elements */}
            <div className="absolute -top-4 -right-8 w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-200 to-rose-300 shadow-lg flex items-center justify-center">
              <span className="text-2xl">✨</span>
            </div>
            <div className="absolute -bottom-4 -left-8 w-14 h-14 rounded-2xl bg-gradient-to-br from-lilas-200 to-lilas-300 shadow-lg flex items-center justify-center">
              <span className="text-xl">🌸</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <button
          onClick={() => onScrollToSection("why-kaika")}
          className="flex flex-col items-center gap-2 text-dusty-light hover:text-dusty transition-colors duration-300"
          aria-label="Défiler vers le bas"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
