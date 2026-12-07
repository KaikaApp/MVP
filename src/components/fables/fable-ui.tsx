"use client";

/**
 * Petites briques de présentation M3 Expressive partagées par les fables
 * (modale maison, formulaire de signalement). Aucune logique : l'état et les
 * handlers restent dans les composants appelants.
 */
import { motion, useIsPresent } from "framer-motion";
import { Check, ChevronDown, Flag, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/m3/ui/button";
import { Label } from "@/components/m3/ui/label";
import { Textarea } from "@/components/m3/ui/textarea";
import { m3FieldClasses } from "@/components/m3/ui/input";
import { ShapeBadge, effectsDefault, spatialFast } from "@/components/m3";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";
import { REPORT_DETAILS_MAX, REPORT_REASONS } from "@/lib/shared/moderation";

/**
 * Modale maison : voile `bg-black/40` + surface `rounded-[28px]` centrée par un
 * conteneur flex (framer-motion pilote `transform` sur la surface). À placer
 * directement dans un `AnimatePresence`.
 */
export function FableModal({
  onClose,
  labelledBy,
  className,
  children,
}: {
  onClose: () => void;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  // Pendant l'animation de sortie, la modale ne doit plus capter Échap
  const isPresent = useIsPresent();
  useEscapeKey(isPresent, onClose);

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={effectsDefault}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/40"
        aria-hidden="true"
      />
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ scale: spatialFast, y: spatialFast, opacity: effectsDefault }}
          className={cn(
            "pointer-events-auto max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[28px] bg-m3-surface-container-high p-6 text-m3-on-surface elev-3",
            className
          )}
        >
          {children}
        </motion.div>
      </div>
    </>
  );
}

// Motifs communs avec le mobile (contrainte fable_reports_reason_check)
const REPORT_REASON_OPTIONS = [
  { value: "", label: "Sélectionnez une raison" },
  ...REPORT_REASONS.map((r) => ({ value: r.key, label: r.label })),
];

/** Contenu du dialogue de signalement (formulaire ou confirmation). */
export function ReportFormBody({
  idPrefix,
  title,
  successText,
  reason,
  setReason,
  details,
  setDetails,
  submitting,
  submitted,
  onSubmit,
  onClose,
}: {
  idPrefix: string;
  title: string;
  successText: string;
  reason: string;
  setReason: (v: string) => void;
  details: string;
  setDetails: (v: string) => void;
  submitting: boolean;
  submitted: boolean;
  onSubmit: () => void;
  onClose: () => void;
}) {
  if (submitted) {
    return (
      <div className="py-6 text-center" role="status">
        <motion.div className="mx-auto mb-4 w-fit" initial="rest" animate="rest" whileHover="hover">
          <ShapeBadge shape="cookie9" tone="success" className="h-16 w-16">
            <Check className="h-7 w-7" aria-hidden="true" />
          </ShapeBadge>
        </motion.div>
        <h3 id={`${idPrefix}-title`} className="mb-2 type-headline-s text-m3-on-surface">
          Merci pour votre signalement
        </h3>
        <p className="type-body-m text-m3-on-surface-variant">{successText}</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-m3-error-container text-m3-on-error-container">
            <Flag className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 id={`${idPrefix}-title`} className="type-headline-s text-m3-on-surface">
            {title}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="state-layer flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-m3-on-surface-variant"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor={`${idPrefix}-reason`}>Raison du signalement</Label>
          <div className="relative">
            <select
              id={`${idPrefix}-reason`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={cn("h-14 cursor-pointer appearance-none pr-12", m3FieldClasses())}
            >
              {REPORT_REASON_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-m3-on-surface-variant"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${idPrefix}-details`}>
            Détails <span className="opacity-70">(optionnel)</span>
          </Label>
          <Textarea
            id={`${idPrefix}-details`}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Décrivez le problème..."
            rows={3}
            maxLength={REPORT_DETAILS_MAX}
            className="min-h-[96px]"
          />
        </div>

        {reason === "self_harm" && (
          <div className="rounded-[20px] bg-m3-error-container p-4 text-m3-on-error-container" role="note">
            <p className="type-title-s">Si quelqu&apos;un est en danger maintenant</p>
            <p className="mt-1 type-body-s">
              Appelez le <a href="tel:3114" className="font-semibold underline">3114</a> (prévention du
              suicide, 24 h/24) ou le <a href="tel:15" className="font-semibold underline">15</a>.
            </p>
          </div>
        )}

        <p className="type-body-s text-m3-on-surface-variant">
          Votre signalement reste anonyme. Un contenu signalé plusieurs fois est masqué en attendant
          l&apos;équipe Kaika.
        </p>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Annuler
        </Button>
        <Button variant="destructive" onClick={onSubmit} disabled={!reason || submitting} aria-busy={submitting || undefined}>
          <Flag aria-hidden="true" />
          {submitting ? "Envoi..." : "Signaler"}
        </Button>
      </div>
    </>
  );
}
