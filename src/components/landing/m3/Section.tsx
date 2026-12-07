"use client";

import { motion, type Variants } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  effectsSlow,
  inViewOnce,
  revealContainer,
  revealItem,
  spatialFast,
  spatialSlow,
} from "./motion";

type Tone = "primary" | "secondary" | "tertiary" | "success" | "night";

const chipTone: Record<Tone, string> = {
  primary: "bg-m3-primary-container text-m3-on-primary-container",
  secondary: "bg-m3-secondary-container text-m3-on-secondary-container",
  tertiary: "bg-m3-tertiary-container text-m3-on-tertiary-container",
  success: "bg-m3-success-container text-m3-on-success-container",
  night: "bg-m3-on-night/10 text-m3-on-night border border-m3-on-night/15",
};

export function Chip({
  children,
  tone = "primary",
  icon: Icon,
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex h-8 items-center gap-2 rounded-m3-s px-3 type-label-l ${chipTone[tone]} ${className}`}
    >
      {Icon && <Icon className="h-[18px] w-[18px]" aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Conteneur qui déclenche l'entrée en cascade de ses enfants `RevealItem`. */
export function Reveal({
  children,
  className = "",
  stagger = 0.07,
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  as?: "div" | "ul" | "section";
}) {
  const Comp = as === "ul" ? motion.ul : as === "section" ? motion.section : motion.div;
  return (
    <Comp
      className={className}
      variants={revealContainer(stagger, delay)}
      initial="hidden"
      whileInView="show"
      viewport={inViewOnce}
    >
      {children}
    </Comp>
  );
}

export function RevealItem({
  children,
  className = "",
  variants = revealItem,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  variants?: Variants;
  as?: "div" | "li";
}) {
  const Comp = as === "li" ? motion.li : motion.div;
  return (
    <Comp className={className} variants={variants}>
      {children}
    </Comp>
  );
}

/** En-tête de section M3 : chip + display + texte de soutien. */
export function SectionHeader({
  eyebrow,
  title,
  description,
  tone = "primary",
  align = "center",
  dark = false,
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: Tone;
  align?: "center" | "start";
  dark?: boolean;
  className?: string;
}) {
  const centered = align === "center";
  return (
    <Reveal
      className={`${centered ? "mx-auto text-center" : ""} max-w-3xl ${className}`}
      stagger={0.08}
    >
      <RevealItem className="mb-5">
        <Chip tone={dark ? "night" : tone}>{eyebrow}</Chip>
      </RevealItem>
      <RevealItem>
        <h2 className={`type-display-m mb-5 ${dark ? "text-m3-on-night" : "text-m3-on-surface"}`}>
          {title}
        </h2>
      </RevealItem>
      {description && (
        <RevealItem>
          <p
            className={`type-body-l ${centered ? "mx-auto" : ""} max-w-xl ${
              dark ? "text-m3-night-variant" : "text-m3-on-surface-variant"
            }`}
          >
            {description}
          </p>
        </RevealItem>
      )}
    </Reveal>
  );
}

/**
 * Carte M3 qui entre au scroll (avec un délai d'index pour la cascade) et se
 * soulève au survol. Elle pilote ses propres variantes (`hidden` / `show` /
 * `hover`), que ses enfants (ex. `ShapeIcon`) héritent.
 */
export function Card({
  children,
  className = "",
  index = 0,
  hoverLift = true,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  index?: number;
  hoverLift?: boolean;
  as?: "div" | "li" | "article";
}) {
  const Comp = as === "li" ? motion.li : as === "article" ? motion.article : motion.div;
  // Le délai de cascade ne sert qu'à l'entrée : ensuite, retour immédiat après hover.
  const [entered, setEntered] = useState(false);
  return (
    <Comp
      className={className}
      custom={entered ? 0 : index}
      onAnimationComplete={(def) => {
        if (def === "show" && !entered) setEntered(true);
      }}
      variants={cardVariants(hoverLift)}
      initial="hidden"
      whileInView="show"
      whileHover="hover"
      viewport={inViewOnce}
    >
      {children}
    </Comp>
  );
}

const cardVariants = (lift: boolean): Variants => ({
  hidden: { opacity: 0, y: 40, scale: 0.94 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      y: { ...spatialSlow, delay: i * 0.07 },
      scale: { ...spatialSlow, delay: i * 0.07 },
      opacity: { ...effectsSlow, delay: i * 0.07 },
    },
  }),
  hover: {
    opacity: 1,
    y: lift ? -6 : 0,
    scale: 1,
    transition: spatialFast,
  },
});
