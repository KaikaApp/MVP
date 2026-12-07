"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/m3/ui/button";
import { effectsDefault, spatialDefault, spatialFast } from "@/components/m3";
import type { KaidexAnimalDef, KaidexRarity } from "@/lib/kaidex/unlock";
import { KaidexPortrait } from "./KaidexPortrait";
import { RarityPill } from "./RarityPill";
import { RARITY_TONES } from "./rarity-tones";

interface DiscoveryAnimationProps {
  /** Créatures découvertes à célébrer, une carte après l'autre. */
  creatures: KaidexAnimalDef[];
  onComplete: () => void;
  onView?: (slug: string) => void;
}

/**
 * Célébration d'une découverte (particules, reflet, anneaux), conservée du
 * web et alimentée par le catalogue mobile.
 */
export function DiscoveryAnimation({ creatures, onComplete, onView }: DiscoveryAnimationProps) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const current = creatures[index];
  const isLast = index >= creatures.length - 1;

  useEffect(() => {
    if (visible || isLast) return;
    const t = setTimeout(() => {
      setIndex((i) => i + 1);
      setVisible(true);
    }, 300);
    return () => clearTimeout(t);
  }, [visible, isLast]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onComplete();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onComplete]);

  if (!current) return null;
  const next = () => (isLast ? onComplete() : setVisible(false));
  const tone = RARITY_TONES[current.rarity];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={current.slug}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={effectsDefault}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
        >
          <ParticleField rarity={current.rarity} seed={index} />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="kaidex-discovery-title"
            initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.8, rotate: 6, opacity: 0 }}
            transition={{ scale: spatialDefault, rotate: spatialDefault, opacity: effectsDefault }}
            className={cn("relative w-full max-w-xs overflow-hidden rounded-[32px] elev-3", tone.container, tone.on)}
          >
            {/* Reflet qui balaie la carte */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "200%" }}
              transition={{ duration: 1.5, delay: 0.5, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0 skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />

            <span className="absolute right-4 top-4 rounded-full bg-m3-surface px-3 py-1 type-label-m text-m3-on-surface elev-1">
              Nouveau !
            </span>
            <button
              type="button"
              onClick={next}
              aria-label={isLast ? "Fermer" : "Suivant"}
              className="state-layer absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-m3-surface/60"
            >
              <X className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>

            <div className="px-7 pb-8 pt-14 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ ...spatialDefault, delay: 0.2 }}
                className="relative mx-auto mb-6 h-32 w-32"
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: [0.8, 1.2 + i * 0.2, 0.8], opacity: [0, 0.5, 0] }}
                    transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
                    className={cn("absolute inset-0 rounded-full ring-2", tone.ring)}
                  />
                ))}
                <div className="relative h-full w-full overflow-hidden rounded-full bg-m3-surface/80">
                  <KaidexPortrait animal={current} className="h-full w-full" emojiClassName="text-6xl h-full w-full" />
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spatialFast, delay: 0.4 }}>
                <p className="mb-1 type-label-l opacity-80">Vous avez découvert</p>
                <h2 id="kaidex-discovery-title" className="mb-3 type-headline-m">
                  {current.name}
                </h2>
                <RarityPill rarity={current.rarity} className="bg-m3-surface/60 text-inherit" />
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ ...effectsDefault, delay: 0.6 }}
                className="mt-5 type-body-m opacity-90"
              >
                {rarityMessage(current.rarity)}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spatialFast, delay: 0.8 }}
                className="mt-6 flex flex-col gap-2"
              >
                {onView && (
                  <Button
                    size="lg"
                    onClick={() => {
                      onView(current.slug);
                      next();
                    }}
                  >
                    <Star aria-hidden="true" />
                    Découvrir sa symbolique
                  </Button>
                )}
                <Button variant="ghost" onClick={next} className="text-inherit">
                  {isLast ? "Fermer" : "Suivant"}
                </Button>
              </motion.div>

              {creatures.length > 1 && (
                <div className="mt-5 flex justify-center gap-1.5" aria-hidden="true">
                  {creatures.map((c, i) => (
                    <span
                      key={c.slug}
                      className={cn(
                        "h-2 rounded-full bg-current transition-all",
                        i === index ? "w-4" : "w-2",
                        i < index ? "opacity-50" : i > index ? "opacity-20" : ""
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function rarityMessage(rarity: KaidexRarity): string {
  switch (rarity) {
    case "legendary":
      return "Une créature légendaire vous rejoint. Prenez le temps de la saluer.";
    case "epic":
      return "Une créature épique rejoint votre animalerie !";
    case "rare":
      return "Une belle découverte : cette créature est rare.";
    default:
      return "Chaque créature a une histoire à raconter…";
  }
}

/** Pseudo-aléatoire déterministe (rendu pur, mêmes positions à chaque rendu). */
function rand(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const PARTICLE_COLORS: Record<KaidexRarity, string> = {
  common: "bg-m3-success",
  rare: "bg-m3-primary",
  epic: "bg-m3-secondary",
  legendary: "bg-m3-tertiary",
};

function ParticleField({ rarity, seed }: { rarity: KaidexRarity; seed: number }) {
  const count = rarity === "legendary" ? 30 : rarity === "epic" ? 20 : 10;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => rand(seed * 101 + i * 7 + k);
        return (
          <motion.div
            key={i}
            initial={{ x: "50vw", y: "50vh", opacity: 0, scale: 0 }}
            animate={{ x: `${r(1) * 100}vw`, y: `${r(2) * 100}vh`, opacity: [0, 1, 0], scale: [0, 1, 0] }}
            transition={{ duration: 2 + r(3) * 2, delay: r(4) * 0.5, repeat: Infinity, repeatDelay: r(5) * 2 }}
            className={cn("absolute h-2 w-2 rounded-full", PARTICLE_COLORS[rarity])}
          />
        );
      })}
    </div>
  );
}
