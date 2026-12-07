"use client";

/**
 * Petites briques de présentation Material 3 Expressive propres à la
 * co-édition (aucune logique métier).
 */
import { AnimatePresence, motion } from "framer-motion";
import { Check, Feather } from "lucide-react";
import type { ReactNode } from "react";
import { MorphShape, effectsDefault, spatialFast } from "@/components/m3";
import { cn } from "@/lib/utils";

/** Motif discret posé sur les couvertures colorées des projets. */
export const COVER_PATTERN = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`;

/** État de chargement : forme qui morphe lentement autour d'une plume. */
export function CoeditionLoader({ label, className }: { label: string; className?: string }) {
  return (
    <div
      className={cn("flex min-h-[60vh] flex-col items-center justify-center gap-5", className)}
      role="status"
      aria-live="polite"
    >
      <div className="relative h-20 w-20 text-m3-on-primary-container">
        <MorphShape
          cycle={["cookie9", "flower", "cookie6", "circle"]}
          interval={1400}
          spin={45}
          className="absolute inset-0 h-full w-full"
          pathClassName="fill-m3-primary-container"
        >
          <Feather className="h-8 w-8" aria-hidden="true" />
        </MorphShape>
      </div>
      <p className="type-body-l text-m3-on-surface-variant">{label}</p>
    </div>
  );
}

/**
 * Puce de choix M3 (filtre) : coche qui se déplie et coins qui passent de
 * 16 à 10 px une fois sélectionnée.
 */
export function ChoiceChip({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "state-layer flex h-10 items-center justify-center gap-1.5 border px-4 type-label-l transition-colors",
        selected
          ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
          : "border-m3-outline-variant text-m3-on-surface-variant",
        className
      )}
      initial={false}
      animate={{ borderRadius: selected ? 10 : 16 }}
      transition={spatialFast}
    >
      <AnimatePresence initial={false}>
        {selected && (
          <motion.span
            className="flex overflow-hidden"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "auto", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ width: spatialFast, opacity: effectsDefault }}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
      {children}
    </motion.button>
  );
}

/** Classes d'un élément de menu M3 (48 px, state layer). */
export const menuItemClass =
  "state-layer flex h-12 w-full items-center gap-3 px-4 text-left type-label-l text-m3-on-surface";

/** Surface d'un menu déroulant M3. */
export const menuSurfaceClass =
  "absolute right-0 top-full z-30 mt-2 overflow-hidden rounded-[16px] bg-m3-surface-container py-2 elev-2";
