"use client";

import { memo, useEffect, useMemo } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import type { MomentumData } from "@/lib/types";
import { TrendingUp, TrendingDown, Minus, Award, Flame } from "lucide-react";
import { ShapeBadge, effectsSlow, spatialFast, spatialSlow } from "@/components/m3";

interface MomentumGaugeProps {
  momentum: MomentumData;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeConfig = {
  sm: { width: 80, strokeWidth: 6, amplitude: 1.6, waves: 8, fontSize: "text-lg" },
  md: { width: 120, strokeWidth: 8, amplitude: 2.4, waves: 11, fontSize: "text-[1.75rem]" },
  lg: { width: 160, strokeWidth: 10, amplitude: 3, waves: 14, fontSize: "text-4xl" },
};

/** Spring spatial « slow » M3 (ζ 0.8, k 200), au format useSpring. */
const PROGRESS_SPRING = { stiffness: 200, damping: 0.8 * 2 * Math.sqrt(200), mass: 1 };

// Messages encourageants basés sur le score
const getEncouragingMessage = (score: number, trend: MomentumData["trend"]): string => {
  if (score === 0) return "Prêt(e) à commencer ?";
  if (score < 20) return "Chaque mot compte";
  if (score < 40) return "Tu reprends le fil";
  if (score < 60) return "Belle régularité !";
  if (score < 80) return "Tu es inspiré(e) !";
  if (trend === "up") return "En pleine ascension !";
  return "Magnifique élan !";
};

/**
 * Cercle « wavy » M3 Expressive : rayon modulé par une sinusoïde, tracé en
 * segments fins. Démarre à 3 h (le SVG est pivoté de -90°).
 */
function wavyCirclePath(center: number, radius: number, amplitude: number, waves: number) {
  const steps = 240;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = radius + amplitude * Math.sin(waves * t);
    const x = center + r * Math.cos(t);
    const y = center + r * Math.sin(t);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}

export const MomentumGauge = memo(function MomentumGauge({
  momentum,
  className,
  size = "md",
}: MomentumGaugeProps) {
  const config = sizeConfig[size];
  const reduce = useReducedMotion();

  const radius = (config.width - config.strokeWidth) / 2 - config.amplitude;
  const center = config.width / 2;
  const wavy = useMemo(
    () => wavyCirclePath(center, radius, config.amplitude, config.waves),
    [center, radius, config.amplitude, config.waves]
  );

  // Progression 0–1 animée par le spring spatial « slow » (léger dépassement).
  const progress = useSpring(0, PROGRESS_SPRING);
  useEffect(() => {
    const target = momentum.score / 100;
    if (reduce) {
      progress.jump(target);
      return;
    }
    const timer = setTimeout(() => progress.set(target), 300);
    return () => clearTimeout(timer);
  }, [momentum.score, progress, reduce]);

  const activeLength = useTransform(progress, (p) => Math.min(1, Math.max(0, p)));
  const activeOpacity = useTransform(progress, (p) => (p > 0.004 ? 1 : 0));
  // Écart (fraction du tour) entre l'indicateur et la piste, extrémités arrondies comprises.
  const GAP = (config.strokeWidth + 5) / (2 * Math.PI * radius);
  // Piste : du bout de l'indicateur (+ écart) jusqu'au départ (− écart).
  const trackDash = useTransform(progress, (p) => {
    const gap = p > 0.004 ? GAP : 0;
    const len = Math.max(0, 1 - Math.max(0, p) - gap * 2);
    return `${len} 1`;
  });
  const trackOffset = useTransform(progress, (p) => -(Math.max(0, p) + (p > 0.004 ? GAP : 0)));
  const displayed = useTransform(progress, (p) => `${Math.round(Math.max(0, Math.min(1, p)) * 100)}%`);

  const message = getEncouragingMessage(momentum.score, momentum.trend);

  const TrendIcon = momentum.trend === "up"
    ? TrendingUp
    : momentum.trend === "down"
    ? TrendingDown
    : Minus;

  const trendColor = momentum.trend === "up"
    ? "text-m3-success"
    : momentum.trend === "down"
    ? "text-m3-tertiary"
    : "text-m3-on-surface-variant";

  const trendLabel = momentum.trend === "up"
    ? "En hausse"
    : momentum.trend === "down"
    ? "En baisse"
    : "Stable";

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-[28px] bg-m3-surface-container-low px-6 py-5",
        size === "sm" && "bg-transparent p-0",
        className
      )}
    >
      {/* Anneau d'élan */}
      <div
        className="relative"
        role="meter"
        aria-label="Élan d'écriture"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={momentum.score}
        aria-valuetext={`${momentum.score} %, ${message}`}
      >
        <svg
          width={config.width}
          height={config.width}
          viewBox={`0 0 ${config.width} ${config.width}`}
          className="-rotate-90 overflow-visible"
          aria-hidden="true"
        >
          {/* Piste */}
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            pathLength={1}
            className="stroke-m3-secondary-container"
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
            style={{ strokeDasharray: trackDash, strokeDashoffset: trackOffset }}
          />

          {/* Indicateur actif ondulé */}
          <motion.path
            d={wavy}
            fill="none"
            className="stroke-m3-primary"
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pathLength: activeLength, opacity: activeOpacity }}
          />
        </svg>

        {/* Contenu central */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className={cn("font-semibold tabular-nums tracking-tight text-m3-on-surface", config.fontSize)}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ scale: { ...spatialSlow, delay: 0.35 }, opacity: { ...effectsSlow, delay: 0.35 } }}
          >
            {displayed}
          </motion.span>
          {size !== "sm" && (
            <motion.div
              className={cn("flex items-center gap-1", trendColor)}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ y: { ...spatialSlow, delay: 0.7 }, opacity: { ...effectsSlow, delay: 0.7 } }}
              title={trendLabel}
            >
              <TrendIcon className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
              <span className="sr-only">{trendLabel}</span>
            </motion.div>
          )}
        </div>

        {/* Médaille pour les hauts scores */}
        {momentum.score >= 80 && (
          <motion.div
            className="absolute -right-2 -top-2"
            initial={{ opacity: 0, scale: 0, rotate: -90 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ ...spatialFast, delay: 1.1 }}
          >
            <ShapeBadge shape="cookie7" tone="tertiary" className="h-9 w-9">
              <Award className="h-[18px] w-[18px]" aria-hidden="true" />
            </ShapeBadge>
          </motion.div>
        )}
      </div>

      {/* Message encourageant */}
      <motion.p
        className="type-title-s text-center text-m3-on-surface"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ y: { ...spatialSlow, delay: 0.5 }, opacity: { ...effectsSlow, delay: 0.5 } }}
      >
        {message}
      </motion.p>

      {/* Stats compactes */}
      {size !== "sm" && (
        <motion.div
          className="flex flex-wrap items-center justify-center gap-1.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ ...effectsSlow, delay: 0.8 }}
        >
          <span className="rounded-full bg-m3-surface-container-highest px-2.5 py-1 type-label-m text-m3-on-surface-variant">
            {momentum.daysWrittenThisWeek}/7 jours
          </span>
          {momentum.streak > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-m3-tertiary-container px-2.5 py-1 type-label-m text-m3-on-tertiary-container">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {momentum.streak} streak
            </span>
          )}
        </motion.div>
      )}
    </div>
  );
});

export default MomentumGauge;
