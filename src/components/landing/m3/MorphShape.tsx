"use client";

import { motion, useReducedMotion, type Transition } from "framer-motion";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { SHAPES, type ShapeName } from "./shapes";
import { spatialSlow } from "./motion";

interface MorphShapeProps {
  /** Forme affichée (contrôlée). Ignorée si `cycle` est fourni. */
  shape?: ShapeName;
  /** Séquence de formes jouée en boucle. */
  cycle?: ShapeName[];
  /** Intervalle entre deux formes de la séquence (ms). */
  interval?: number;
  /** Rotation appliquée à chaque étape de la séquence (deg). */
  spin?: number;
  /** Rotation contrôlée (deg), cumulée avec `spin`. */
  rotate?: number;
  className?: string;
  style?: CSSProperties;
  transition?: Transition;
  /** Contenu superposé, centré sur la forme. */
  children?: ReactNode;
  /** Classe appliquée au <path> (couleur via `fill-*` ou `text-*` + currentColor). */
  pathClassName?: string;
}

/**
 * Forme M3 Expressive morphable. Le path est interpolé par un spring spatial
 * (overshoot inclus) ; la rotation suit le même spring. Seuls `d` et
 * `transform` changent : aucun recalcul de layout.
 */
export function MorphShape({
  shape = "circle",
  cycle,
  interval = 2600,
  spin = 0,
  rotate = 0,
  className = "",
  style,
  transition = spatialSlow,
  children,
  pathClassName = "fill-current",
}: MorphShapeProps) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!cycle || cycle.length < 2 || reduce) return;
    const id = window.setInterval(() => setStep((s) => s + 1), interval);
    return () => window.clearInterval(id);
  }, [cycle, interval, reduce]);

  const current = cycle ? cycle[step % cycle.length] : shape;
  const angle = rotate + (reduce ? 0 : step * spin);

  return (
    <div
      className={/\b(absolute|fixed)\b/.test(className) ? className : `relative ${className}`}
      style={style}
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        initial={false}
        animate={{ rotate: angle }}
        transition={transition}
      >
        <motion.path
          className={pathClassName}
          initial={false}
          animate={{ d: SHAPES[current] }}
          transition={transition}
        />
      </motion.svg>
      {children !== undefined && (
        <div className="relative flex h-full w-full items-center justify-center">{children}</div>
      )}
    </div>
  );
}
