"use client";

import { memo, ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ShapeBadge, enterUp, spatialFast, type ShapeTone, type ShapeName } from "@/components/m3";

interface QuickActionCardProps {
  href: string;
  icon: ReactNode;
  title: string;
  description: string;
  variant?: "primary" | "secondary";
  color?: "rose" | "lilas" | "peach" | "gold" | "mint" | "lavender";
  disabled?: boolean;
  badge?: string;
  className?: string;
  /** Rang dans la grille, pour l'entrée en cascade. */
  index?: number;
}

/** Couleurs historiques → rôle tonal M3 + forme de la shape library. */
const colorConfig: Record<
  NonNullable<QuickActionCardProps["color"]>,
  { tone: ShapeTone; shape: ShapeName; hoverShape: ShapeName }
> = {
  rose: { tone: "primary", shape: "flower", hoverShape: "cookie12" },
  lilas: { tone: "secondary", shape: "cookie9", hoverShape: "flower" },
  lavender: { tone: "secondary", shape: "clover4", hoverShape: "cookie9" },
  peach: { tone: "tertiary", shape: "puffy", hoverShape: "cookie7" },
  gold: { tone: "tertiary", shape: "cookie6", hoverShape: "pentagon" },
  mint: { tone: "success", shape: "gem", hoverShape: "cookie6" },
};

/** Le container de la carte : rayon large au repos, resserré à l'appui. */
const surfaceVariants = {
  rest: { y: 0, scale: 1, borderRadius: 28, transition: spatialFast },
  hover: { y: -4, scale: 1, borderRadius: 32, transition: spatialFast },
  press: { y: 0, scale: 0.97, borderRadius: 18, transition: spatialFast },
};

export const QuickActionCard = memo(function QuickActionCard({
  href,
  icon,
  title,
  description,
  variant = "secondary",
  color = "lilas",
  disabled = false,
  badge,
  className,
  index = 0,
}: QuickActionCardProps) {
  const colors = colorConfig[color];
  const interactive = disabled ? {} : { whileHover: "hover", whileTap: "press" };

  // Variante primaire (carte d'écriture mise en avant)
  if (variant === "primary") {
    return (
      <motion.div className={cn("h-full", className)} {...enterUp(0.05 + index * 0.06)}>
        <Link
          href={disabled ? "#" : href}
          className={cn("block h-full rounded-[28px]", disabled && "pointer-events-none")}
          aria-disabled={disabled || undefined}
        >
          <motion.div
            className={cn(
              "relative isolate flex h-full min-h-[12.5rem] flex-col overflow-hidden bg-m3-primary p-6 text-m3-on-primary elev-2",
              disabled && "opacity-60 grayscale"
            )}
            style={{ borderRadius: 28 }}
            initial="rest"
            animate="rest"
            {...interactive}
            variants={surfaceVariants}
          >
            {/* Formes décoratives : morphent et pivotent au survol */}
            <ShapeBadge
              shape="cookie9"
              hoverShape="flower"
              tone="on-primary"
              rotateOnHover={50}
              className="pointer-events-none absolute -right-10 -top-12 -z-10 h-44 w-44"
            />
            <ShapeBadge
              shape="circle"
              hoverShape="cookie6"
              tone="on-primary"
              rotateOnHover={-40}
              className="pointer-events-none absolute -bottom-14 -left-8 -z-10 h-32 w-32 opacity-60"
            />

            {/* Badge optionnel */}
            {badge && (
              <span className="absolute right-4 top-4 rounded-full bg-m3-on-primary/20 px-2.5 py-1 type-label-m">
                {badge}
              </span>
            )}

            <ShapeBadge shape="cookie4" hoverShape="cookie12" tone="on-primary" className="mb-5 h-14 w-14">
              {icon}
            </ShapeBadge>

            {/* Titre */}
            <h3 className="type-headline-m mb-1 text-m3-on-primary">{title}</h3>

            {/* Description */}
            <p className="type-body-m mb-5 text-m3-on-primary/85">{description}</p>

            {/* CTA */}
            <div className="mt-auto inline-flex items-center gap-2 type-label-l">
              <span>Commencer</span>
              <motion.span
                className="flex"
                variants={{ rest: { x: 0 }, hover: { x: 6 }, press: { x: 10 } }}
                transition={spatialFast}
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.span>
            </div>
          </motion.div>
        </Link>
      </motion.div>
    );
  }

  // Variante secondaire (autres actions)
  return (
    <motion.div className={cn("h-full", className)} {...enterUp(0.05 + index * 0.06)}>
      <Link
        href={disabled ? "#" : href}
        className={cn("group block h-full rounded-[28px]", disabled && "pointer-events-none")}
        aria-disabled={disabled || undefined}
      >
        <motion.div
          className={cn(
            "relative flex h-full flex-col overflow-hidden bg-m3-surface-container-low p-5 text-m3-on-surface transition-colors duration-200 group-hover:bg-m3-surface-container",
            disabled && "opacity-60 grayscale"
          )}
          style={{ borderRadius: 28 }}
          initial="rest"
          animate="rest"
          {...interactive}
          variants={surfaceVariants}
        >
          {/* Badge optionnel */}
          {badge && (
            <span className="absolute right-4 top-4 rounded-full bg-m3-secondary-container px-2.5 py-0.5 type-label-m text-m3-on-secondary-container">
              {badge}
            </span>
          )}

          {/* Flèche qui apparaît au survol */}
          {!badge && (
            <motion.span
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-m3-surface-container-highest text-m3-on-surface-variant"
              variants={{
                rest: { opacity: 0, scale: 0.6, rotate: -45 },
                hover: { opacity: 1, scale: 1, rotate: 0 },
                press: { opacity: 1, scale: 0.9, rotate: 0 },
              }}
              transition={spatialFast}
              aria-hidden="true"
            >
              <ArrowUpRight className="h-4 w-4" />
            </motion.span>
          )}

          {/* Icône */}
          <ShapeBadge
            shape={colors.shape}
            hoverShape={colors.hoverShape}
            tone={colors.tone}
            className="mb-4 h-12 w-12"
          >
            {icon}
          </ShapeBadge>

          {/* Titre */}
          <h3 className="mb-1 font-[family-name:var(--font-serif-display)] text-[1.3rem] leading-tight text-m3-on-surface">
            {title}
          </h3>

          {/* Description */}
          <p className="type-body-m line-clamp-2 text-m3-on-surface-variant">{description}</p>
        </motion.div>
      </Link>
    </motion.div>
  );
});

export default QuickActionCard;
