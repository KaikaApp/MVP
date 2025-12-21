"use client";

import { motion } from "framer-motion";
import { Crown, Lock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface KaikaPlusBadgeProps {
  variant?: "badge" | "lock" | "corner";
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function KaikaPlusBadge({
  variant = "badge",
  size = "sm",
  showLabel = true,
  className,
}: KaikaPlusBadgeProps) {
  const sizeClasses = {
    sm: {
      badge: "px-2 py-0.5 text-xs gap-1",
      icon: "w-3 h-3",
    },
    md: {
      badge: "px-2.5 py-1 text-sm gap-1.5",
      icon: "w-4 h-4",
    },
    lg: {
      badge: "px-3 py-1.5 text-base gap-2",
      icon: "w-5 h-5",
    },
  };
  
  if (variant === "corner") {
    return (
      <motion.div
        initial={{ scale: 0, rotate: -12 }}
        animate={{ scale: 1, rotate: 0 }}
        className={cn(
          "absolute -top-1 -right-1 z-10",
          "p-1.5 rounded-full",
          "bg-gradient-to-br from-amber-400 to-amber-600",
          "shadow-glow-gold",
          className
        )}
      >
        <Crown className={cn(sizeClasses[size].icon, "text-white")} />
      </motion.div>
    );
  }
  
  if (variant === "lock") {
    return (
      <div
        className={cn(
          "inline-flex items-center justify-center",
          "p-2 rounded-full",
          "bg-gradient-to-br from-slate-100 to-slate-200",
          "border border-slate-300",
          className
        )}
      >
        <Lock className={cn(sizeClasses[size].icon, "text-slate-500")} />
      </div>
    );
  }
  
  // Badge par défaut
  return (
    <motion.span
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        "bg-gradient-to-r from-amber-100 via-yellow-100 to-amber-100",
        "text-amber-700 border border-amber-300",
        sizeClasses[size].badge,
        className
      )}
    >
      <Sparkles className={sizeClasses[size].icon} />
      {showLabel && <span>Kaika+</span>}
    </motion.span>
  );
}

// Overlay pour items verrouillés
export function KaikaPlusOverlay({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 z-10",
        "flex flex-col items-center justify-center gap-2",
        "bg-gradient-to-t from-slate-900/60 via-slate-800/40 to-transparent",
        "rounded-2xl backdrop-blur-[2px]",
        className
      )}
    >
      <div className="p-3 rounded-full bg-white/90 shadow-soft">
        <Crown className="w-6 h-6 text-amber-500" />
      </div>
      <span className="text-sm font-medium text-white drop-shadow-md">
        Kaika+ requis
      </span>
    </div>
  );
}

