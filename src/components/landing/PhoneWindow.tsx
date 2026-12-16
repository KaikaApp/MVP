"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { MorphShape, effectsDefault, inViewOnce, spatialSlow, type ShapeName } from "./m3";

/**
 * Fenêtre d'une carte de la landing d'où sort le haut d'un téléphone (PhoneFrame).
 * Le bas du téléphone est coupé par la carte : on voit le haut de l'écran.
 */
export function PhoneWindow({
  children,
  shapes,
  shapeClassName,
  className = "mb-6 h-60 sm:h-64",
}: {
  children: ReactNode;
  shapes: ShapeName[];
  shapeClassName: string;
  className?: string;
}) {
  return (
    <div
      className={`relative flex justify-center overflow-hidden rounded-m3-xl bg-m3-surface-container-lowest ${className}`}
    >
      <MorphShape
        cycle={shapes}
        interval={3800}
        spin={30}
        className={`absolute top-6 h-56 w-56 ${shapeClassName}`}
      />
      <motion.div
        className="relative mt-6"
        initial={{ y: 60, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={inViewOnce}
        transition={{ ...spatialSlow, opacity: effectsDefault }}
      >
        {children}
      </motion.div>
    </div>
  );
}
