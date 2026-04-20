"use client";

import { Palette, Sticker, Package, Crown } from "lucide-react";
import { FloatingBlobs } from "./illustrations/FloatingBlobs";
import { AtelierPalette } from "./illustrations/AtelierPalette";

const themes = [
  { name: "Papier Crème", color: "bg-cream-100", accent: "border-cream-300" },
  { name: "Rose Poudré", color: "bg-rose-100", accent: "border-rose-300" },
  { name: "Lilas Doux", color: "bg-lilas-100", accent: "border-lilas-300" },
  { name: "Nocturne", color: "bg-slate-800", accent: "border-slate-600", dark: true },
];

const stickers = ["🌸", "✨", "🦋", "🌙", "💫", "🌿", "🎀", "💕"];

export function AtelierSection() {
  return (
    <section
      id="atelier"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-rose-50/30 via-white to-cream-50" />
      <FloatingBlobs variant="subtle" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <AtelierPalette className="w-60 mx-auto mb-6" />
          <span className="inline-block px-4 py-1.5 rounded-full bg-rose-100 text-dusty text-xs uppercase tracking-[0.15em] font-medium mb-4">
            Personnalisation
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
            L'Atelier
          </h2>
          <p className="text-lg text-text-secondary max-w-lg mx-auto">
            Faites de Kaika un espace qui vous ressemble vraiment
          </p>
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Themes and papers */}
          <div>
            <div className="card-feminine h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-400 to-dusty flex items-center justify-center">
                  <Palette className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-display text-text-primary">
                    Thèmes & Papiers
                  </h3>
                  <p className="text-sm text-text-muted">Ambiances uniques pour écrire</p>
                </div>
              </div>

              {/* Theme preview */}
              <div className="grid grid-cols-4 gap-3 mb-6">
                {themes.map((theme) => (
                  <div
                    key={theme.name}
                    className={`aspect-[3/4] rounded-xl ${theme.color} border-2 ${theme.accent} shadow-sm cursor-pointer transition-transform duration-300 hover:scale-105 hover:rotate-2`}
                  >
                    <div className="p-2 h-full flex flex-col justify-end">
                      <div className={`space-y-1 ${theme.dark ? "opacity-30" : "opacity-20"}`}>
                        <div className={`h-1 w-full rounded ${theme.dark ? "bg-white" : "bg-gray-400"}`} />
                        <div className={`h-1 w-3/4 rounded ${theme.dark ? "bg-white" : "bg-gray-400"}`} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-sm text-text-muted">
                Parchemin, kraft, floral, ciel étoilé... Plus de 20 papiers disponibles.
              </p>
            </div>
          </div>

          {/* Stickers and totems */}
          <div>
            <div className="card-feminine h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-lilas-400 to-plum-400 flex items-center justify-center">
                  <Sticker className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-display text-text-primary">
                    Stickers & Totems
                  </h3>
                  <p className="text-sm text-text-muted">Embellissez vos écrits</p>
                </div>
              </div>

              {/* Stickers preview */}
              <div className="flex flex-wrap gap-2 mb-6">
                {stickers.map((sticker, index) => (
                  <span
                    key={index}
                    className="text-2xl p-2 rounded-xl bg-cream-50 cursor-pointer transition-transform duration-300 hover:scale-125 hover:rotate-12"
                  >
                    {sticker}
                  </span>
                ))}
              </div>

              <p className="text-sm text-text-muted mb-4">
                Des centaines de stickers pour exprimer vos émotions et décorer vos pages.
              </p>

              {/* Seasonal packs teaser */}
              <div className="flex items-center gap-2 p-3 rounded-xl bg-gold-200/30 border border-gold-300/50">
                <Package className="w-4 h-4 text-gold-500" />
                <span className="text-sm text-text-secondary">
                  Packs saisonniers exclusifs chaque mois
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Kaika+ teaser */}
        <div className="mt-12 max-w-2xl mx-auto">
          <div className="relative p-6 rounded-2xl overflow-hidden">
            {/* Premium gradient background */}
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(135deg, #3d3028 0%, #4a3d35 50%, #3d3028 100%)",
              }}
            />
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold-400/10 rounded-full blur-3xl" />

            <div className="relative z-10 flex items-center justify-between gap-6 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-500 flex items-center justify-center">
                  <Crown className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-display text-white">
                    Kaika+
                  </h3>
                  <p className="text-sm text-white/60">
                    Débloquez tous les thèmes, stickers et objets totems
                  </p>
                </div>
              </div>
              <button
                className="px-5 py-2.5 rounded-full text-sm font-medium text-text-primary transition-transform duration-300 hover:scale-105"
                style={{
                  background: "linear-gradient(135deg, #f5e4c3 0%, #d4b06c 100%)",
                }}
              >
                Découvrir
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
