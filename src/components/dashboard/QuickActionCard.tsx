"use client";

import { memo, ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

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
}

const colorConfig = {
  rose: {
    bg: "bg-gradient-to-br from-rose-100 to-rose-50",
    iconBg: "bg-rose-200",
    iconColor: "text-rose-500",
    border: "border-rose-200",
    hoverBorder: "hover:border-rose-300",
  },
  lilas: {
    bg: "bg-gradient-to-br from-lilas-100 to-lilas-50",
    iconBg: "bg-lilas-200",
    iconColor: "text-lilas-500",
    border: "border-lilas-200",
    hoverBorder: "hover:border-lilas-300",
  },
  peach: {
    bg: "bg-gradient-to-br from-peach-100 to-peach-200/30",
    iconBg: "bg-peach-200",
    iconColor: "text-coral-400",
    border: "border-peach-200",
    hoverBorder: "hover:border-peach-300",
  },
  gold: {
    bg: "bg-gradient-to-br from-gold-200/50 to-cream-100",
    iconBg: "bg-gold-200",
    iconColor: "text-gold-500",
    border: "border-gold-200",
    hoverBorder: "hover:border-gold-300",
  },
  mint: {
    bg: "bg-gradient-to-br from-kaika-mint-100 to-kaika-mint-50",
    iconBg: "bg-kaika-mint-200",
    iconColor: "text-kaika-mint-600",
    border: "border-kaika-mint-200",
    hoverBorder: "hover:border-kaika-mint-300",
  },
  lavender: {
    bg: "bg-gradient-to-br from-lavender-100 to-lavender-200/30",
    iconBg: "bg-lavender-200",
    iconColor: "text-lavender-400",
    border: "border-lavender-200",
    hoverBorder: "hover:border-lavender-300",
  },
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
}: QuickActionCardProps) {
  const colors = colorConfig[color];

  // Variante primaire (carte d'écriture mise en avant)
  if (variant === "primary") {
    return (
      <Link 
        href={disabled ? "#" : href} 
        className={cn(disabled && "pointer-events-none", className)}
      >
        <motion.div
          className={cn(
            "group relative overflow-hidden rounded-2xl p-6 text-white shadow-rose cursor-pointer",
            "bg-gradient-to-br from-dusty via-dusty-dark to-plum-400",
            disabled && "opacity-60 grayscale"
          )}
          whileHover={disabled ? {} : { scale: 1.02, y: -4 }}
          whileTap={disabled ? {} : { scale: 0.98 }}
        >
          {/* Décorations de fond */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          {/* Badge optionnel */}
          {badge && (
            <div className="absolute top-4 right-4 px-2 py-1 rounded-full bg-white/20 text-xs font-medium backdrop-blur-sm">
              {badge}
            </div>
          )}

          <div className="relative">
            {/* Icône */}
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4">
              {icon}
            </div>

            {/* Titre */}
            <h3 className="text-lg font-semibold mb-1">{title}</h3>

            {/* Description */}
            <p className="text-sm text-white/80 mb-4">{description}</p>

            {/* CTA */}
            <div className="flex items-center gap-2 text-sm font-medium group-hover:gap-3 transition-all">
              <span>Commencer</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </motion.div>
      </Link>
    );
  }

  // Variante secondaire (autres actions)
  return (
    <Link 
      href={disabled ? "#" : href}
      className={cn(disabled && "pointer-events-none", className)}
    >
      <motion.div
        className={cn(
          "group relative overflow-hidden rounded-2xl p-5 cursor-pointer transition-all",
          "bg-white border shadow-soft",
          colors.border,
          colors.hoverBorder,
          "hover:shadow-card-hover",
          disabled && "opacity-60 grayscale"
        )}
        whileHover={disabled ? {} : { scale: 1.02, y: -4 }}
        whileTap={disabled ? {} : { scale: 0.98 }}
      >
        {/* Badge optionnel */}
        {badge && (
          <div className={cn(
            "absolute top-3 right-3 px-2 py-0.5 rounded-full text-xs font-medium",
            colors.iconBg,
            colors.iconColor
          )}>
            {badge}
          </div>
        )}

        {/* Icône */}
        <div className={cn(
          "w-11 h-11 rounded-xl flex items-center justify-center mb-3",
          colors.iconBg
        )}>
          <div className={colors.iconColor}>{icon}</div>
        </div>

        {/* Titre */}
        <h3 className="text-base font-semibold text-text-primary mb-0.5">
          {title}
        </h3>

        {/* Description */}
        <p className="text-sm text-text-muted line-clamp-2">
          {description}
        </p>
      </motion.div>
    </Link>
  );
});

export default QuickActionCard;



