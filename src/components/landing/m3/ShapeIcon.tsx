"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { SHAPES, type ShapeName } from "./shapes";
import { spatialDefault, spatialFast } from "./motion";

interface ShapeIconProps {
  icon: LucideIcon;
  shape: ShapeName;
  /** Forme atteinte quand le parent passe en variante `hover`. */
  hoverShape?: ShapeName;
  /** Couleur du container (`fill-*`). */
  fillClassName: string;
  /** Couleur de l'icône (`text-*`). */
  iconClassName: string;
  /** Taille (ex. `h-14 w-14`). */
  className?: string;
  iconSize?: string;
}

/**
 * Icône dans un container de la shape library. Pilotée par les variantes du
 * parent (`rest` / `show` / `hover`) : au survol de la carte, la forme morphe
 * et tourne avec un spring spatial rapide.
 */
export function ShapeIcon({
  icon: Icon,
  shape,
  hoverShape = "circle",
  fillClassName,
  iconClassName,
  className = "h-14 w-14",
  iconSize = "h-6 w-6",
}: ShapeIconProps) {
  const rest = { d: SHAPES[shape], transition: spatialDefault };
  return (
    <div className={`relative shrink-0 ${className}`}>
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        variants={{
          rest: { rotate: 0, scale: 1, transition: spatialDefault },
          show: { rotate: 0, scale: 1, transition: spatialDefault },
          hover: { rotate: 45, scale: 1.06, transition: spatialFast },
        }}
      >
        <motion.path
          className={fillClassName}
          initial={{ d: SHAPES[shape] }}
          variants={{
            rest,
            show: rest,
            hover: { d: SHAPES[hoverShape], transition: spatialFast },
          }}
        />
      </motion.svg>
      <motion.span
        className="relative flex h-full w-full items-center justify-center"
        variants={{
          rest: { scale: 1, transition: spatialDefault },
          show: { scale: 1, transition: spatialDefault },
          hover: { scale: 1.12, transition: spatialFast },
        }}
      >
        <Icon className={`${iconSize} ${iconClassName}`} strokeWidth={2} aria-hidden="true" />
      </motion.span>
    </div>
  );
}
