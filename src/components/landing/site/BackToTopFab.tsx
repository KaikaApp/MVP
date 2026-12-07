"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { effectsFast, spatialFast } from "../m3/motion";

/**
 * FAB M3 Expressive « retour en haut », conteneur primary (contraste fort dans les
 * deux thèmes). Le conteneur fixe porte la position (`.m3 .state-layer` impose
 * relative) et l'apparition/disparition ; survol et appui sont en CSS (.m3-fab), car
 * les gestes framer bloquaient la sortie d'AnimatePresence.
 *
 * @param threshold fraction de la hauteur de fenêtre à dépasser pour l'afficher.
 */
export function BackToTopFab({ threshold = 0.9 }: { threshold?: number }) {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const update = () => setShow(window.scrollY > window.innerHeight * threshold);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [threshold]);

  return (
    <div className="fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {show && (
          <motion.div
            key="fab"
            initial={{ scale: 0.3, y: 24, rotate: -60, opacity: 0 }}
            animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.3, y: 24, rotate: 60, opacity: 0 }}
            transition={{ ...spatialFast, opacity: effectsFast }}
          >
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
              className="m3-fab state-layer flex h-14 w-14 items-center justify-center bg-m3-primary text-m3-on-primary"
              aria-label="Revenir en haut de la page"
              title="Revenir en haut"
            >
              <span className="m3-fab-icon flex">
                <ArrowUp className="h-6 w-6" strokeWidth={2.25} aria-hidden="true" />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
