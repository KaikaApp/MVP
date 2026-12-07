"use client";

/**
 * Briques de présentation Material 3 Expressive propres à l'espace Complice
 * (aucune logique : uniquement de l'habillage partagé par les pages).
 */
import { useId, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight } from "lucide-react";
import {
  ShapeBadge,
  spatialFast,
  spatialDefault,
  effectsDefault,
  type ShapeTone,
  type ShapeName,
} from "@/components/m3";
import { cn } from "@/lib/utils";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";

/* ------------------------------------------------------------------ */
/* Grande carte d'action : surface tonale, coins qui morphent au survol */
/* ------------------------------------------------------------------ */

type ActionTone = "night" | "filled" | "primary" | "secondary" | "tertiary" | "surface";

const actionSurface: Record<ActionTone, string> = {
  night: "bg-m3-night text-m3-on-night",
  filled: "bg-m3-primary text-m3-on-primary",
  primary: "bg-m3-primary-container text-m3-on-primary-container",
  secondary: "bg-m3-secondary-container text-m3-on-secondary-container",
  tertiary: "bg-m3-tertiary-container text-m3-on-tertiary-container",
  surface: "bg-m3-surface-container-low text-m3-on-surface",
};

const actionSub: Record<ActionTone, string> = {
  night: "text-m3-night-variant",
  filled: "opacity-90",
  primary: "opacity-80",
  secondary: "opacity-80",
  tertiary: "opacity-80",
  surface: "text-m3-on-surface-variant",
};

export function ActionCard({
  icon,
  title,
  subtitle,
  onClick,
  tone = "surface",
  badgeTone = "primary",
  shape = "cookie9",
  hoverShape = "circle",
  large = false,
  className,
}: {
  icon: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  onClick: () => void;
  tone?: ActionTone;
  badgeTone?: ShapeTone;
  shape?: ShapeName;
  hoverShape?: ShapeName;
  large?: boolean;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={cn(
        "state-layer flex w-full items-center gap-4 text-left",
        large ? "p-6 sm:p-7" : "p-5",
        actionSurface[tone],
        tone === "night" || tone === "filled" ? "elev-2" : "elev-1",
        className
      )}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap="press"
      variants={{
        rest: { borderRadius: 28, scale: 1, transition: spatialDefault },
        hover: { borderRadius: 40, scale: 1, transition: spatialFast },
        press: { borderRadius: 20, scale: 0.98, transition: spatialFast },
      }}
    >
      <ShapeBadge
        shape={shape}
        hoverShape={hoverShape}
        tone={badgeTone}
        className={large ? "h-16 w-16" : "h-12 w-12"}
      >
        {icon}
      </ShapeBadge>
      <span className="min-w-0 flex-1">
        <span className={cn("block", large ? "type-headline-s" : "type-title-m")}>{title}</span>
        {subtitle && <span className={cn("mt-0.5 block type-body-m", actionSub[tone])}>{subtitle}</span>}
      </span>
      <motion.span
        className="flex shrink-0"
        variants={{ rest: { x: 0 }, hover: { x: 4 }, press: { x: 8 } }}
        transition={spatialFast}
        aria-hidden="true"
      >
        <ChevronRight className="h-5 w-5 opacity-70" />
      </motion.span>
    </motion.button>
  );
}

/* ------------------------------------------------------------------ */
/* Titre de section                                                    */
/* ------------------------------------------------------------------ */

export function SectionTitle({ icon, children, id }: { icon?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex items-center gap-2 px-1 text-m3-on-surface-variant">
      {icon}
      <h2 id={id} className="type-title-m text-m3-on-surface">
        {children}
      </h2>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Interrupteur M3 (la case à cocher native reste la source de vérité)  */
/* ------------------------------------------------------------------ */

export function M3Switch({
  checked,
  onChange,
  disabled,
  labelledBy,
  describedBy,
}: {
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  labelledBy?: string;
  describedBy?: string;
}) {
  return (
    <span className="relative inline-flex shrink-0 items-center">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <span
        aria-hidden="true"
        className={cn(
          "flex h-8 w-[52px] items-center rounded-full border-2 px-[2px] transition-colors duration-200",
          "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-m3-primary",
          checked ? "border-m3-primary bg-m3-primary" : "border-m3-outline bg-m3-surface-container-highest"
        )}
      >
        <motion.span
          className={cn("block rounded-full", checked ? "bg-m3-on-primary" : "bg-m3-outline")}
          animate={{ width: checked ? 24 : 16, height: checked ? 24 : 16, marginLeft: checked ? 20 : 4 }}
          transition={spatialFast}
        />
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Dialogue de confirmation maison (AnimatePresence)                   */
/* ------------------------------------------------------------------ */

export function ConfirmDialog({
  open,
  onDismiss,
  title,
  description,
  icon,
  children,
}: {
  open: boolean;
  onDismiss: () => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const titleId = `${id}-title`;
  const descId = `${id}-desc`;
  useEscapeKey(open, onDismiss);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={effectsDefault}
            onClick={onDismiss}
            className="fixed inset-0 z-50 bg-black/40"
            aria-hidden="true"
          />
          {/* Centrage par conteneur flex : framer-motion pilote `transform` */}
          <div key="dialog" className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={description ? descId : undefined}
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ scale: spatialFast, y: spatialFast, opacity: effectsDefault }}
              className="pointer-events-auto w-full max-w-sm rounded-[28px] bg-m3-surface-container-high p-6 text-m3-on-surface elev-3"
            >
              {icon && <div className="mb-4 flex justify-center text-m3-secondary">{icon}</div>}
              <h2 id={titleId} className={cn("type-headline-s text-m3-on-surface", icon && "text-center")}>
                {title}
              </h2>
              {description && (
                <p id={descId} className={cn("mt-3 type-body-m text-m3-on-surface-variant", icon && "text-center")}>
                  {description}
                </p>
              )}
              <div className="mt-6">{children}</div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
