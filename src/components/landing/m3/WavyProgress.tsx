"use client";

import { motion, useInView, useReducedMotion, type MotionValue } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { spatialSlow } from "./motion";

const H = 16;

/** Onde sinusoïdale continue (quadratiques alternées) sur la largeur réelle. */
function wavePath(width: number, wavelength: number, amplitude: number) {
  const mid = H / 2;
  let d = `M2 ${mid}`;
  const half = wavelength / 2;
  const steps = Math.max(1, Math.floor((width - 4) / half));
  for (let i = 0; i < steps; i++) {
    const x0 = 2 + i * half;
    const x1 = x0 + half;
    const dir = i % 2 === 0 ? -1 : 1;
    d += ` Q${(x0 + x1) / 2} ${mid + dir * amplitude * 2} ${x1} ${mid}`;
  }
  return d;
}

interface WavyProgressProps {
  /** Valeur 0–1 (statique : animée à l'entrée dans le viewport). */
  value?: number;
  /** Valeur pilotée (ex. progression du scroll). Prioritaire sur `value`. */
  progress?: MotionValue<number>;
  className?: string;
  activeClassName?: string;
  trackClassName?: string;
  label?: string;
}

/**
 * Indicateur de progression linéaire « wavy » M3 Expressive.
 * La géométrie suit la largeur réelle (ResizeObserver) pour garder une
 * longueur d'onde constante ; seul le tracé (pathLength) est animé.
 */
export function WavyProgress({
  value = 0,
  progress,
  className = "h-4 w-full",
  activeClassName = "stroke-m3-primary",
  trackClassName = "stroke-m3-secondary-container",
  label,
}: WavyProgressProps) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [width, setWidth] = useState(400);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const d = useMemo(() => wavePath(width, 24, 2.4), [width]);
  const target = inView || reduce ? value : 0;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${width} ${H}`}
      preserveAspectRatio="xMinYMid meet"
      className={`overflow-visible ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress ? undefined : Math.round(value * 100)}
    >
      <line
        x1="2"
        x2={width - 2}
        y1={H / 2}
        y2={H / 2}
        className={trackClassName}
        strokeWidth={4}
        strokeLinecap="round"
      />
      {progress ? (
        <motion.path
          d={d}
          fill="none"
          className={activeClassName}
          strokeWidth={4}
          strokeLinecap="round"
          style={{ pathLength: progress }}
        />
      ) : (
        <motion.path
          d={d}
          fill="none"
          className={activeClassName}
          strokeWidth={4}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: target }}
          transition={{ ...spatialSlow, delay: 0.2 }}
        />
      )}
    </svg>
  );
}
