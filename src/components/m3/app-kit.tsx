"use client";

import Link from "next/link";
import { motion, type Transition } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SHAPES, type ShapeName } from "@/components/landing/m3/shapes";
import { effectsSlow, spatialDefault, spatialFast, spatialSlow } from "@/components/landing/m3/motion";

/**
 * Briques M3 Expressive propres à l'app connectée (complètent `landing/m3`).
 */

export type ShapeTone = "primary" | "secondary" | "tertiary" | "success" | "on-primary";

const toneFill: Record<ShapeTone, string> = {
  primary: "fill-m3-primary-container",
  secondary: "fill-m3-secondary-container",
  tertiary: "fill-m3-tertiary-container",
  success: "fill-m3-success-container",
  "on-primary": "fill-m3-on-primary/15",
};

const toneText: Record<ShapeTone, string> = {
  primary: "text-m3-on-primary-container",
  secondary: "text-m3-on-secondary-container",
  tertiary: "text-m3-on-tertiary-container",
  success: "text-m3-on-success-container",
  "on-primary": "text-m3-on-primary",
};

/**
 * Container de la shape library qui accueille n'importe quel contenu (icône,
 * emoji). Piloté par les variantes du parent (`rest` / `hover` / `press`) : au
 * survol, la forme morphe et pivote avec un spring spatial rapide.
 */
export function ShapeBadge({
  shape,
  hoverShape = "circle",
  tone = "primary",
  className = "h-12 w-12",
  children,
  rotateOnHover = 30,
}: {
  shape: ShapeName;
  hoverShape?: ShapeName;
  tone?: ShapeTone;
  className?: string;
  children?: ReactNode;
  rotateOnHover?: number;
}) {
  const rest = { d: SHAPES[shape], transition: spatialDefault };
  return (
    <div className={cn("relative shrink-0", toneText[tone], className)}>
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        variants={{
          rest: { rotate: 0, scale: 1, transition: spatialDefault },
          hover: { rotate: rotateOnHover, scale: 1.06, transition: spatialFast },
          press: { rotate: rotateOnHover, scale: 0.94, transition: spatialFast },
        }}
      >
        <motion.path
          className={toneFill[tone]}
          initial={{ d: SHAPES[shape] }}
          variants={{
            rest,
            hover: { d: SHAPES[hoverShape], transition: spatialFast },
            press: { d: SHAPES[hoverShape], transition: spatialFast },
          }}
        />
      </motion.svg>
      <motion.span
        className="relative flex h-full w-full items-center justify-center"
        variants={{
          rest: { scale: 1, transition: spatialDefault },
          hover: { scale: 1.1, transition: spatialFast },
          press: { scale: 0.92, transition: spatialFast },
        }}
      >
        {children}
      </motion.span>
    </div>
  );
}

/** Bouton icône M3 (standard) : cible 40 px, state layer, focus visible. */
export function IconButton({
  className,
  children,
  label,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "state-layer inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-m3-on-surface-variant",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** Bloc de chargement M3 (pulsation douce, coupée en reduced motion). */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-full bg-m3-surface-container-highest motion-safe:animate-pulse", className)}
    />
  );
}

/**
 * Entrée « glisse + fondu » au montage, en springs M3 (spatial pour la
 * position, effets pour l'opacité). À étaler sur un motion.* :
 * `<motion.div {...enterUp(0.1)} />`.
 */
export function enterUp(delay = 0, distance = 24) {
  const withDelay = (t: Transition): Transition => ({ ...t, delay });
  return {
    initial: { opacity: 0, y: distance, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: {
      y: withDelay(spatialSlow),
      scale: withDelay(spatialSlow),
      opacity: withDelay(effectsSlow),
    },
  } as const;
}

/**
 * En-tête de page de l'app : retour optionnel, icône dans une forme de la
 * shape library, titre serif (headline) et texte de soutien, actions à droite.
 */
export function PageHeader({
  title,
  subtitle,
  icon,
  shape = "cookie9",
  tone = "primary",
  backHref,
  backLabel = "Retour",
  onBack,
  actions,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  shape?: ShapeName;
  tone?: ShapeTone;
  backHref?: string;
  backLabel?: string;
  onBack?: () => void;
  actions?: ReactNode;
  className?: string;
}) {
  const backClasses =
    "state-layer flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-m3-surface-container-high text-m3-on-surface-variant";
  return (
    <motion.header
      className={cn("mb-8 flex flex-wrap items-center gap-4", className)}
      {...enterUp(0.05, 16)}
    >
      {backHref ? (
        <Link href={backHref} className={backClasses} aria-label={backLabel} title={backLabel}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
      ) : onBack ? (
        <button type="button" onClick={onBack} className={backClasses} aria-label={backLabel} title={backLabel}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      ) : null}
      {icon && (
        <motion.div whileHover="hover" initial="rest" animate="rest">
          <ShapeBadge shape={shape} tone={tone} className="h-14 w-14">
            {icon}
          </ShapeBadge>
        </motion.div>
      )}
      <div className="min-w-[min(100%,15rem)] flex-1">
        <h1 className="type-headline-l text-m3-on-surface">{title}</h1>
        {subtitle && <p className="mt-1 type-body-l text-m3-on-surface-variant">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </motion.header>
  );
}

/** Tuile de statistique M3 (icône tonale, valeur, unité, mention). */
export function StatTile({
  icon,
  label,
  value,
  unit,
  tone = "primary",
  shape = "cookie6",
  children,
  className,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  unit?: ReactNode;
  tone?: ShapeTone;
  shape?: ShapeName;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={cn("rounded-[24px] bg-m3-surface-container-low p-5 text-m3-on-surface", className)}
      initial="rest"
      animate="rest"
      whileHover="hover"
    >
      <div className="flex items-center gap-4">
        <ShapeBadge shape={shape} tone={tone} className="h-12 w-12">
          {icon}
        </ShapeBadge>
        <div className="min-w-0">
          <p className="type-label-l text-m3-on-surface-variant">{label}</p>
          <p className="flex items-baseline gap-1.5">
            <span className="text-[1.75rem] font-semibold leading-tight tabular-nums text-m3-on-surface">{value}</span>
            {unit && <span className="type-body-m text-m3-on-surface-variant">{unit}</span>}
          </p>
        </div>
      </div>
      {children && <div className="mt-3">{children}</div>}
    </motion.div>
  );
}
