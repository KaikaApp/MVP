"use client";

/**
 * Exercices proposés par Emma (respiration guidée, ancrage 5-4-3-2-1), via les
 * composants partagés avec le SOS.
 */
import { memo } from "react";
import { Leaf, Wind, X } from "lucide-react";
import { IconButton } from "@/components/m3";
import { BreathingExercise, GroundingExercise } from "@/components/wellbeing";
import { useEmmaStore } from "@/lib/stores/emma";
import { EXERCISE_LABELS } from "@/lib/emma/types";

export const EmmaExercise = memo(function EmmaExercise() {
  const exercise = useEmmaStore((s) => s.exercise);
  const dismissExercise = useEmmaStore((s) => s.dismissExercise);

  if (!exercise) return null;
  const info = EXERCISE_LABELS[exercise];

  return (
    <div className="flex h-full min-h-0 flex-col bg-m3-surface-container-low">
      <div className="flex items-center justify-between gap-2 bg-m3-surface-container px-3 py-2">
        <div className="flex min-w-0 items-center gap-3 pl-1">
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-m3-secondary-container text-m3-on-secondary-container"
          >
            {exercise === "breathing" ? <Wind className="h-5 w-5" /> : <Leaf className="h-5 w-5" />}
          </span>
          <div className="min-w-0">
            <p id="emma-exercise-title" className="type-title-m text-m3-on-surface">
              {info.label}
            </p>
            <p className="truncate type-body-s text-m3-on-surface-variant">{info.description}</p>
          </div>
        </div>
        <IconButton label="Revenir à la conversation" onClick={dismissExercise}>
          <X className="h-5 w-5" aria-hidden="true" />
        </IconButton>
      </div>
      <div className="flex flex-1 items-center justify-center overflow-y-auto p-6">
        {exercise === "breathing" ? (
          <BreathingExercise instruction="Suis le cercle : inspire quand il grandit, expire quand il se resserre." />
        ) : (
          <GroundingExercise onDone={dismissExercise} />
        )}
      </div>
    </div>
  );
});

export default EmmaExercise;
