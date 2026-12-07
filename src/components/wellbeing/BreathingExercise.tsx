"use client";

/**
 * Respiration guidée (inspirer 4 s, retenir 4 s, expirer 6 s), partagée par
 * le SOS et Emma.
 */
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";

type Phase = "inhale" | "hold" | "exhale";

const DURATIONS: Record<Phase, number> = { inhale: 4, hold: 4, exhale: 6 };
const LABELS: Record<Phase, string> = {
  inhale: "Inspirez…",
  hold: "Retenez…",
  exhale: "Expirez…",
};
const NEXT: Record<Phase, Phase> = { inhale: "hold", hold: "exhale", exhale: "inhale" };

export function BreathingExercise({
  instruction = "Suivez le cercle : inspirez quand il grandit, expirez quand il se resserre.",
}: {
  instruction?: string;
}) {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<Phase>("inhale");
  const [cycles, setCycles] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => {
      if (phase === "exhale") setCycles((c) => c + 1);
      setPhase(NEXT[phase]);
    }, DURATIONS[phase] * 1000);
    return () => clearTimeout(timer);
  }, [active, phase]);

  const size = !active ? 140 : phase === "exhale" ? 100 : 180;

  return (
    <div className="flex flex-col items-center text-center">
      <p className="mb-6 max-w-xs type-body-m text-m3-on-surface-variant">{instruction}</p>

      <div className="relative mb-6 flex h-48 w-48 items-center justify-center" aria-hidden="true">
        <div className="absolute inset-0 rounded-full bg-m3-secondary-container/40" />
        <motion.div
          className="absolute rounded-full bg-m3-secondary-container"
          animate={{ width: size, height: size }}
          transition={{ duration: reduced ? 0 : active ? DURATIONS[phase] : 0.4, ease: "easeInOut" }}
        />
        <AnimatePresence mode="wait">
          <motion.span
            key={active ? phase : "ready"}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="relative type-title-m text-m3-on-secondary-container"
          >
            {active ? LABELS[phase] : "Prêt·e ?"}
          </motion.span>
        </AnimatePresence>
      </div>

      <p className="sr-only" aria-live="polite">
        {active ? LABELS[phase] : ""}
      </p>
      <p className="mb-4 h-5 type-label-m text-m3-on-surface-variant">
        {cycles > 0 ? `${cycles} cycle${cycles > 1 ? "s" : ""}` : ""}
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Recommencer"
          onClick={() => {
            setActive(false);
            setPhase("inhale");
            setCycles(0);
          }}
        >
          <RotateCcw aria-hidden="true" />
        </Button>
        <Button
          onClick={() => {
            if (!active) setPhase("inhale");
            setActive((a) => !a);
          }}
        >
          {active ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {active ? "Pause" : "Commencer"}
        </Button>
      </div>
    </div>
  );
}
