"use client";

/**
 * Avertissement de détresse avant publication (crisis_check.dart) : il ne
 * bloque jamais, il propose une aide humaine.
 */
import { AnimatePresence } from "framer-motion";
import { Heart, Phone } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { ShapeBadge } from "@/components/m3";
import { FableModal } from "@/components/fables/fable-ui";
import { EMERGENCY_NUMBERS } from "@/lib/shared/crisis";

export function HelpLinesList({ lines = EMERGENCY_NUMBERS }: { lines?: typeof EMERGENCY_NUMBERS }) {
  return (
    <ul className="space-y-2">
      {lines.map((line) => (
        <li key={line.number}>
          <a
            href={`tel:${line.dial}`}
            className="state-layer flex items-center gap-3 rounded-[16px] bg-m3-surface-container p-3"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-m3-error-container text-m3-on-error-container">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block type-title-s text-m3-on-surface">
                {line.number} · {line.label}
              </span>
              <span className="block type-body-s text-m3-on-surface-variant">{line.description}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function CrisisWarningDialog({
  open,
  onBack,
  onContinue,
  continueLabel = "Publier quand même",
}: {
  open: boolean;
  onBack: () => void;
  onContinue: () => void;
  continueLabel?: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <FableModal onClose={onBack} labelledBy="crisis-warning-title">
          <div className="mb-4 flex items-center gap-3">
            <ShapeBadge shape="heart" tone="tertiary" className="h-12 w-12">
              <Heart className="h-6 w-6" aria-hidden="true" />
            </ShapeBadge>
            <h2 id="crisis-warning-title" className="type-headline-s text-m3-on-surface">
              Vous n&apos;êtes pas seul·e
            </h2>
          </div>
          <p className="mb-4 type-body-m text-m3-on-surface-variant">
            Votre texte semble parler d&apos;une grande souffrance. Kaika n&apos;est pas un service
            d&apos;urgence : si vous êtes en danger, des personnes peuvent vous aider tout de suite.
          </p>
          <HelpLinesList />
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={onContinue}>
              {continueLabel}
            </Button>
            <Button onClick={onBack}>Revenir à mon texte</Button>
          </div>
        </FableModal>
      )}
    </AnimatePresence>
  );
}
