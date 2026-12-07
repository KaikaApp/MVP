import type { Transition, Variants } from "framer-motion";

/**
 * Système de motion M3 Expressive — springs physiques.
 * Valeurs (damping ratio ζ, stiffness k) issues des tokens Compose
 * `ExpressiveMotionTokens` (androidx-main). framer-motion attend un
 * coefficient d'amortissement absolu : c = ζ · 2 · √(k · m), avec m = 1.
 */
const spring = (dampingRatio: number, stiffness: number): Transition => ({
  type: "spring",
  stiffness,
  damping: dampingRatio * 2 * Math.sqrt(stiffness),
  mass: 1,
});

/** Spatial : position, taille, forme. Rebond expressif. */
export const spatialFast = spring(0.6, 800);
export const spatialDefault = spring(0.8, 380);
export const spatialSlow = spring(0.8, 200);

/** Effets : opacité, couleur. Amortissement critique, jamais de rebond. */
export const effectsFast = spring(1, 3800);
export const effectsDefault = spring(1, 1600);
export const effectsSlow = spring(1, 800);

/** Entrée d'un élément au scroll : glisse + fondu, deux springs distincts. */
export const revealItem: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      y: spatialSlow,
      scale: spatialSlow,
      opacity: effectsSlow,
    },
  },
};

export const revealContainer = (stagger = 0.07, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});

/** Viewport partagé pour les entrées au scroll. */
export const inViewOnce = { once: true, amount: 0.25 } as const;
