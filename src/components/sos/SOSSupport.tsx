"use client";

/**
 * Briques communes de l'espace SOS : numéros d'aide et exercice de
 * respiration en dialogue.
 */
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Phone, Wind, X } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { IconButton } from "@/components/m3";
import { FableModal } from "@/components/fables/fable-ui";
import { BreathingExercise } from "@/components/wellbeing";
import { LISTENING_LINES, EMERGENCY_NUMBERS } from "@/lib/shared/crisis";

export function SOSHelpLines({ compact = false }: { compact?: boolean }) {
  const lines = compact
    ? LISTENING_LINES
    : [...LISTENING_LINES, ...EMERGENCY_NUMBERS.filter((n) => n.number !== "3114")];
  return (
    <section
      className="rounded-[24px] bg-m3-surface-container p-5 text-m3-on-surface"
      aria-labelledby="sos-helplines-title"
    >
      <h2 id="sos-helplines-title" className="mb-1 flex items-center gap-2 type-title-m">
        <Phone className="h-5 w-5 text-m3-error" aria-hidden="true" />
        En cas d&apos;urgence
      </h2>
      <p className="mb-3 type-body-s text-m3-on-surface-variant">
        L&apos;entraide Kaika ne remplace pas une aide professionnelle. Ces lignes répondent tout de suite.
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {lines.map((line) => (
          <li key={`${line.number}-${line.label}`}>
            <a
              href={`tel:${line.dial}`}
              className="state-layer flex h-full flex-col rounded-[16px] bg-m3-surface-container-high px-4 py-3"
            >
              <span className="type-title-s text-m3-on-surface">{line.number}</span>
              <span className="type-body-s text-m3-on-surface-variant">
                {line.label} · {line.description}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SOSBreathingButton({ variant = "outline" }: { variant?: "outline" | "secondary" | "ghost" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant={variant} onClick={() => setOpen(true)}>
        <Wind aria-hidden="true" />
        Respirer un moment
      </Button>
      <AnimatePresence>
        {open && (
          <FableModal onClose={() => setOpen(false)} labelledBy="sos-breathing-title">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="sos-breathing-title" className="type-headline-s text-m3-on-surface">
                Respiration
              </h2>
              <IconButton label="Fermer" onClick={() => setOpen(false)}>
                <X className="h-5 w-5" aria-hidden="true" />
              </IconButton>
            </div>
            <BreathingExercise />
          </FableModal>
        )}
      </AnimatePresence>
    </>
  );
}
