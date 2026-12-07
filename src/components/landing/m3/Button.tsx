"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { spatialFast } from "./motion";

const MotionLink = motion.create(Link);

type Variant = "filled" | "tonal" | "outlined" | "text" | "elevated" | "inverse";
type Size = "s" | "m" | "l";

const variantClass: Record<Variant, string> = {
  filled: "bg-m3-primary text-m3-on-primary elev-1",
  tonal: "bg-m3-secondary-container text-m3-on-secondary-container",
  outlined: "border border-m3-outline-variant text-m3-on-surface-variant",
  text: "text-m3-primary",
  elevated: "bg-m3-surface-container-low text-m3-primary elev-1",
  inverse: "bg-m3-on-night text-m3-night",
};

/** Hauteurs M3 Expressive : S 40, M 56, L 64 (taille « hero » de la landing). */
const sizeClass: Record<Size, string> = {
  s: "h-10 px-4 gap-2 type-label-l",
  m: "h-14 px-6 gap-2.5 type-title-m",
  l: "h-16 px-6 gap-3 type-title-m sm:px-8 sm:text-[1.0625rem]",
};

/** Rayon « full » au repos, qui se resserre à l'appui (shape morph M3). */
const radius: Record<Size, [number, number]> = {
  s: [20, 10],
  m: [28, 14],
  l: [32, 16],
};

interface ButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  trailingIcon?: LucideIcon;
  className?: string;
  ariaLabel?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}

export function Button({
  children,
  href,
  onClick,
  variant = "filled",
  size = "m",
  icon: Icon,
  trailingIcon: Trailing,
  className = "",
  ariaLabel,
  type = "button",
  disabled = false,
}: ButtonProps) {
  const [rest, pressed] = radius[size];
  const iconSize = size === "s" ? "h-[18px] w-[18px]" : "h-5 w-5";

  const motionProps = {
    className: `state-layer inline-flex select-none items-center justify-center whitespace-nowrap font-sans disabled:cursor-not-allowed disabled:opacity-60 ${variantClass[variant]} ${sizeClass[size]} ${className}`,
    style: { borderRadius: rest },
    initial: "rest" as const,
    animate: "rest" as const,
    whileHover: "hover" as const,
    whileTap: "press" as const,
    variants: {
      rest: { borderRadius: rest, scale: 1, transition: spatialFast },
      hover: { borderRadius: rest, scale: 1, transition: spatialFast },
      press: { borderRadius: pressed, scale: 0.97, transition: spatialFast },
    },
    "aria-label": ariaLabel,
  };

  const content = (
    <>
      {Icon && (
        <motion.span
          className={size === "l" ? "hidden sm:inline-flex" : "inline-flex"}
          variants={{ rest: { rotate: 0 }, hover: { rotate: -12 }, press: { rotate: 0 } }}
          transition={spatialFast}
        >
          <Icon className={iconSize} aria-hidden="true" />
        </motion.span>
      )}
      <span>{children}</span>
      {Trailing && (
        <motion.span
          className="inline-flex"
          variants={{ rest: { x: 0 }, hover: { x: 4 }, press: { x: 6 } }}
          transition={spatialFast}
        >
          <Trailing className={iconSize} aria-hidden="true" />
        </motion.span>
      )}
    </>
  );

  if (href) {
    return (
      <MotionLink href={href} onClick={onClick} {...motionProps}>
        {content}
      </MotionLink>
    );
  }
  return (
    <motion.button type={type} onClick={onClick} disabled={disabled} {...motionProps}>
      {content}
    </motion.button>
  );
}
