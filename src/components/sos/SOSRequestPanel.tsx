"use client";

/** Demande d'aide : on choisit ce dont on a besoin, puis on attend un·e écoutant·e. */
import { useState } from "react";
import { motion } from "framer-motion";
import { HeartHandshake } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/m3/ui/button";
import { spatialFast } from "@/components/m3";
import { SOS_INTENTS, type SOSIntent } from "@/lib/sos/types";

export function SOSRequestPanel({
  onRequest,
  isLoading,
}: {
  onRequest: (intent: SOSIntent) => void;
  isLoading?: boolean;
}) {
  const [intent, setIntent] = useState<SOSIntent | null>(null);

  return (
    <section
      className="rounded-[28px] bg-m3-secondary-container p-6 text-m3-on-secondary-container"
      aria-labelledby="sos-request-title"
    >
      <h2 id="sos-request-title" className="mb-1 flex items-center gap-3 type-title-l">
        <HeartHandshake className="h-6 w-6" aria-hidden="true" />
        Demander une écoute
      </h2>
      <p className="mb-5 type-body-m opacity-90">
        Anonyme, sans inscription, pour 30 minutes avec une personne bienveillante.
      </p>

      <fieldset className="mb-5">
        <legend className="mb-3 type-label-l">De quoi avez-vous besoin ?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {SOS_INTENTS.map((option) => {
            const selected = intent === option.key;
            return (
              <motion.button
                key={option.key}
                type="button"
                onClick={() => setIntent(option.key)}
                aria-pressed={selected}
                whileTap={{ scale: 0.97 }}
                animate={{ borderRadius: selected ? 24 : 16 }}
                transition={spatialFast}
                className={cn(
                  "state-layer flex min-h-14 items-center gap-3 px-4 py-3 text-left type-label-l transition-colors",
                  selected
                    ? "bg-m3-surface-container-lowest text-m3-on-surface"
                    : "bg-m3-surface-container-lowest/50 text-m3-on-secondary-container"
                )}
              >
                <span className="text-xl" aria-hidden="true">
                  {option.emoji}
                </span>
                {option.label}
              </motion.button>
            );
          })}
        </div>
      </fieldset>

      <Button
        size="lg"
        className="w-full"
        disabled={!intent}
        loading={isLoading}
        onClick={() => intent && onRequest(intent)}
      >
        Lancer ma demande
      </Button>
    </section>
  );
}
