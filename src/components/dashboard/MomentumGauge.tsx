"use client";

import { memo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { MomentumData } from "@/lib/types";
import { TrendingUp, TrendingDown, Minus, Star } from "lucide-react";

interface MomentumGaugeProps {
  momentum: MomentumData;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeConfig = {
  sm: { width: 80, strokeWidth: 6, fontSize: "text-lg" },
  md: { width: 120, strokeWidth: 8, fontSize: "text-2xl" },
  lg: { width: 160, strokeWidth: 10, fontSize: "text-3xl" },
};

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

// Couleur du gradient basée sur le score
const getGradientColors = (score: number): { start: string; end: string } => {
  if (score < 20) return { start: "#e8cf9a", end: "#d4b06c" }; // gold
  if (score < 40) return { start: "#ffd4c0", end: "#ffba9e" }; // peach
  if (score < 60) return { start: "#d8c4f5", end: "#bfa3e6" }; // lilas
  if (score < 80) return { start: "#c9a3ab", end: "#b38b94" }; // dusty rose
  return { start: "#b38b94", end: "#94547a" }; // dusty to plum
};

export const MomentumGauge = memo(function MomentumGauge({
  momentum,
  className,
  size = "md",
}: MomentumGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const config = sizeConfig[size];
  
  const radius = (config.width - config.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = config.width / 2;
  
  // Animation du score
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(momentum.score);
    }, 300);
    return () => clearTimeout(timer);
  }, [momentum.score]);

  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;
  const gradientColors = getGradientColors(momentum.score);
  const message = getEncouragingMessage(momentum.score, momentum.trend);

  const TrendIcon = momentum.trend === "up" 
    ? TrendingUp 
    : momentum.trend === "down" 
    ? TrendingDown 
    : Minus;

  const trendColor = momentum.trend === "up" 
    ? "text-kaika-mint-500" 
    : momentum.trend === "down" 
    ? "text-coral-400" 
    : "text-text-muted";

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      {/* Cercle SVG */}
      <div className="relative">
        <svg
          width={config.width}
          height={config.width}
          className="transform -rotate-90"
        >
          {/* Gradient definition */}
          <defs>
            <linearGradient id="momentumGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={gradientColors.start} />
              <stop offset="100%" stopColor={gradientColors.end} />
            </linearGradient>
            {/* Glow filter */}
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="hsl(38 35% 93%)"
            strokeWidth={config.strokeWidth}
            className="opacity-60"
          />

          {/* Progress circle */}
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#momentumGradient)"
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{
              duration: 1.5,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            filter={momentum.score > 60 ? "url(#glow)" : undefined}
          />
        </svg>

        {/* Contenu central */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className={cn("font-bold text-text-primary", config.fontSize)}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
          >
            {animatedScore}%
          </motion.span>
          {size !== "sm" && (
            <motion.div
              className={cn("flex items-center gap-1", trendColor)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <TrendIcon className="w-3 h-3" />
            </motion.div>
          )}
        </div>

        {/* Star pour les hauts scores */}
        {momentum.score >= 80 && (
          <motion.div
            className="absolute -top-1 -right-1"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.2, type: "spring" }}
          >
            <Star className="w-5 h-5 text-gold-400 fill-gold-400" />
          </motion.div>
        )}
      </div>

      {/* Message encourageant */}
      <motion.p
        className="text-sm text-text-muted text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        {message}
      </motion.p>

      {/* Stats compactes */}
      {size !== "sm" && (
        <motion.div
          className="flex items-center gap-4 text-xs text-text-light"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <span>{momentum.daysWrittenThisWeek}/7 jours</span>
          {momentum.streak > 0 && (
            <span className="flex items-center gap-1">
              <span className="text-coral-400">🔥</span>
              {momentum.streak} streak
            </span>
          )}
        </motion.div>
      )}
    </div>
  );
});

export default MomentumGauge;



