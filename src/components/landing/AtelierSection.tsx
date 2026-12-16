"use client";

import { useState } from "react";
import { LayoutGroup, motion } from "framer-motion";
import { Palette, Sticker, Package, Crown, Check } from "lucide-react";
import { KAIKA_PLUS_OFFERED } from "@/lib/shared/premium-status";
import {
  Button,
  Card,
  MorphShape,
  SectionHeader,
  ShapeIcon,
  effectsSlow,
  inViewOnce,
  spatialDefault,
  spatialFast,
  spatialSlow,
} from "./m3";

// Papiers de l'app (Kaika/lib/features/atelier/data/paper_theme.dart).
const themes = [
  { name: "Crème", paper: "#ffffff", line: "rgba(61,48,40,0.18)" },
  { name: "Rose poudré", paper: "#ffecf0", line: "rgba(143,77,96,0.22)" },
  { name: "Lavande", paper: "#f7edff", line: "rgba(110,85,150,0.22)" },
  { name: "Nuit", paper: "#261d1f", line: "rgba(255,255,255,0.28)" },
];

// Stickers de l'app (Kaika/lib/features/atelier/data/sticker_catalog.dart).
const stickers = ["✨", "🌸", "💜", "🦋", "🌙", "🔮", "🌺", "🍃"];

function StickerChip({ emoji, index }: { emoji: string; index: number }) {
  const [spins, setSpins] = useState(0);
  return (
    <motion.button
      type="button"
      aria-label={`Sticker ${emoji}`}
      onClick={() => setSpins((s) => s + 1)}
      className="flex h-12 w-12 items-center justify-center rounded-m3-l bg-m3-surface-container-lowest text-2xl"
      initial={{ scale: 0, rotate: -30 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={inViewOnce}
      whileHover={{ scale: 1.18, rotate: index % 2 ? 10 : -10, borderRadius: 24 }}
      whileTap={{ scale: 0.88 }}
      transition={{ ...spatialFast, delay: 0 }}
      style={{ borderRadius: 16 }}
    >
      <motion.span
        animate={{ rotate: spins * 360 }}
        transition={spatialDefault}
        className="inline-block"
      >
        {emoji}
      </motion.span>
    </motion.button>
  );
}

export function AtelierSection() {
  const [selected, setSelected] = useState(0);
  const theme = themes[selected];

  return (
    <section id="atelier" className="scroll-mt-nav relative px-2 py-6 sm:px-4">
      <div className="relative overflow-hidden rounded-m3-xxl bg-m3-surface-container-low py-20 md:py-28">
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeader
            eyebrow="Personnalisation"
            title="L'Atelier"
            description="Faites de Kaika un espace qui vous ressemble vraiment"
            className="mb-14 md:mb-16"
          />

          <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
            {/* Thèmes & papiers */}
            <Card
              as="article"
              index={0}
              hoverLift={false}
              className="flex h-full flex-col rounded-m3-xxl bg-m3-surface-container-lowest p-6 elev-1 sm:p-8"
            >
              <div className="mb-6 flex items-center gap-4">
                <ShapeIcon
                  icon={Palette}
                  shape="clover4"
                  hoverShape="flower"
                  fillClassName="fill-m3-primary-container"
                  iconClassName="text-m3-on-primary-container"
                />
                <div>
                  <h3 className="type-headline-m text-m3-on-surface">Thèmes & Papiers</h3>
                  <p className="type-body-m text-m3-on-surface-variant">Ambiances uniques pour écrire</p>
                </div>
              </div>

              {/* Aperçu de la page */}
              <motion.div
                className="relative mb-4 h-32 overflow-hidden rounded-m3-xl border border-m3-outline-variant p-5"
                animate={{ backgroundColor: theme.paper }}
                transition={effectsSlow}
                aria-hidden="true"
              >
                <div className="space-y-2.5">
                  {["85%", "100%", "70%", "92%"].map((w, i) => (
                    <motion.div
                      key={`${selected}-${i}`}
                      className="h-1.5 rounded-full"
                      style={{ width: w, originX: 0 }}
                      initial={{ scaleX: 0, backgroundColor: theme.line }}
                      animate={{ scaleX: 1, backgroundColor: theme.line }}
                      transition={{ ...spatialDefault, delay: i * 0.05 }}
                    />
                  ))}
                </div>
                <motion.p
                  key={theme.name}
                  className="absolute bottom-3 right-4 font-serif text-sm italic"
                  style={{ color: theme.line.replace(/0\.\d+\)$/, "0.9)") }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={spatialDefault}
                >
                  {theme.name}
                </motion.p>
              </motion.div>

              {/* Sélecteur */}
              <LayoutGroup id="atelier-themes">
                <div className="mb-6 grid grid-cols-4 gap-3" role="radiogroup" aria-label="Thèmes">
                  {themes.map((t, i) => {
                    const isSel = i === selected;
                    return (
                      <motion.button
                        key={t.name}
                        type="button"
                        role="radio"
                        aria-checked={isSel}
                        aria-label={t.name}
                        onClick={() => setSelected(i)}
                        className="relative aspect-[3/4] p-1"
                        whileHover={{ y: -4, rotate: i % 2 ? 2 : -2 }}
                        whileTap={{ scale: 0.92 }}
                        transition={spatialFast}
                      >
                        {isSel && (
                          <motion.span
                            layoutId="theme-ring"
                            className="absolute inset-0 rounded-[18px] border-[3px] border-m3-primary"
                            transition={spatialDefault}
                          />
                        )}
                        <motion.span
                          className="relative flex h-full w-full items-end overflow-hidden border border-m3-outline-variant p-2"
                          style={{ backgroundColor: t.paper }}
                          animate={{ borderRadius: isSel ? 12 : 16 }}
                          transition={spatialFast}
                        >
                          <span className="w-full space-y-1">
                            <span className="block h-1 w-full rounded" style={{ background: t.line }} />
                            <span className="block h-1 w-3/4 rounded" style={{ background: t.line }} />
                          </span>
                          {isSel && (
                            <motion.span
                              className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-m3-primary"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={spatialFast}
                            >
                              <Check className="h-3 w-3 text-m3-on-primary" strokeWidth={3} aria-hidden="true" />
                            </motion.span>
                          )}
                        </motion.span>
                      </motion.button>
                    );
                  })}
                </div>
              </LayoutGroup>

              <p className="type-body-m mt-auto text-m3-on-surface-variant">
                9 papiers en 3 collections : L'essentiel, Saisons et Nuit étoilée.
              </p>
            </Card>

            {/* Stickers & totems */}
            <Card
              as="article"
              index={1}
              hoverLift={false}
              className="flex h-full flex-col rounded-m3-xxl bg-m3-surface-container-lowest p-6 elev-1 sm:p-8"
            >
              <div className="mb-6 flex items-center gap-4">
                <ShapeIcon
                  icon={Sticker}
                  shape="cookie7"
                  hoverShape="sunny"
                  fillClassName="fill-m3-secondary-container"
                  iconClassName="text-m3-on-secondary-container"
                />
                <div>
                  <h3 className="type-headline-m text-m3-on-surface">Stickers & Totems</h3>
                  <p className="type-body-m text-m3-on-surface-variant">Embellissez vos écrits</p>
                </div>
              </div>

              <div className="mb-6 grid grid-cols-4 gap-2 rounded-m3-xl bg-m3-surface-container p-3 sm:gap-3">
                {stickers.map((sticker, i) => (
                  <div key={i} className="flex justify-center">
                    <StickerChip emoji={sticker} index={i} />
                  </div>
                ))}
              </div>

              <p className="type-body-m mb-4 text-m3-on-surface-variant">
                Des stickers à glisser dans vos notes depuis le bouton « Ajouter » de l'éditeur.
              </p>

              <div className="mt-auto flex items-center gap-3 rounded-m3-l bg-m3-tertiary-container px-4 py-3 text-m3-on-tertiary-container">
                <Package className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="type-label-l">Ambiances sonores : pluie, feu de cheminée, forêt…</span>
              </div>
            </Card>
          </div>

          {/* Kaika+, seulement quand l'abonnement est en vente */}
          {KAIKA_PLUS_OFFERED && (
            <motion.div
              className="relative mx-auto mt-6 max-w-3xl overflow-hidden rounded-m3-xxl bg-m3-night p-6 text-m3-on-night sm:p-7"
              initial={{ opacity: 0, y: 40, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={inViewOnce}
              transition={{ ...spatialSlow, opacity: effectsSlow }}
            >
              <MorphShape
                cycle={["verySunny", "burst", "sunny"]}
                interval={2600}
                spin={30}
                className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 text-gold-400/15"
              />
              <div className="relative flex flex-wrap items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <MorphShape shape="sunny" className="h-14 w-14 shrink-0 text-gold-300" rotate={15}>
                    <Crown className="h-6 w-6 text-[#5c4012]" aria-hidden="true" />
                  </MorphShape>
                  <div>
                    <h3 className="type-headline-s">Kaika+</h3>
                    <p className="type-body-m text-m3-night-variant">
                      Tous les papiers, stickers et ambiances sonores, et 4 créatures du Kaidex
                    </p>
                  </div>
                </div>
                <Button href="/auth/register" variant="inverse" size="m">
                  Découvrir
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
