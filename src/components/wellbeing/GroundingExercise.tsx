"use client";

/**
 * Ancrage 5-4-3-2-1 : on nomme ce que l'on perçoit, sens par sens.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/m3/ui/button";

const STEPS = [
  { count: 5, sense: "choses que vous voyez", emoji: "👀" },
  { count: 4, sense: "choses que vous pouvez toucher", emoji: "✋" },
  { count: 3, sense: "sons que vous entendez", emoji: "👂" },
  { count: 2, sense: "odeurs que vous sentez", emoji: "👃" },
  { count: 1, sense: "goût dans votre bouche", emoji: "👅" },
];

export function GroundingExercise({ onDone }: { onDone?: () => void }) {
  const [step, setStep] = useState(0);
  const done = step >= STEPS.length;

  return (
    <div className="flex flex-col items-center text-center">
      {done ? (
        <>
          <p className="mb-2 type-title-l text-m3-on-surface">Bravo.</p>
          <p className="mb-6 max-w-xs type-body-m text-m3-on-surface-variant">
            Vous êtes ici, maintenant. Prenez encore une grande respiration.
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setStep(0)}>
              Recommencer
            </Button>
            {onDone && (
              <Button onClick={onDone}>
                <Check aria-hidden="true" />
                Terminé
              </Button>
            )}
          </div>
        </>
      ) : (
        <>
          <p className="mb-6 type-label-l text-m3-on-surface-variant">
            Étape {step + 1} sur {STEPS.length}
          </p>
          <motion.div
            key={step}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-m3-tertiary-container text-4xl"
            aria-hidden="true"
          >
            {STEPS[step].emoji}
          </motion.div>
          <p className="mb-6 max-w-xs type-title-m text-m3-on-surface" aria-live="polite">
            Nommez {STEPS[step].count} {STEPS[step].sense}.
          </p>
          <Button onClick={() => setStep((s) => s + 1)}>
            Suivant
            <ChevronRight aria-hidden="true" />
          </Button>
        </>
      )}
    </div>
  );
}
