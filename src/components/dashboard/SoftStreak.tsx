"use client";

import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { UserActivityState } from "@/lib/types";
import { Flame, Target, Clock, Sparkles } from "lucide-react";

interface SoftStreakProps {
  streak: number;
  daysWrittenThisWeek: number;
  activityState: UserActivityState;
  className?: string;
}

// Messages encourageants basés sur le streak
const getStreakMessage = (streak: number): string => {
  if (streak === 0) return "";
  if (streak === 1) return "Premier jour !";
  if (streak === 2) return "Ça commence bien !";
  if (streak === 3) return "3 jours de suite, bravo !";
  if (streak < 7) return `${streak} jours, continue !`;
  if (streak === 7) return "Une semaine complète !";
  if (streak < 14) return `${streak} jours, impressionnant !`;
  if (streak < 30) return `${streak} jours, tu gères !`;
  return `${streak} jours, incroyable !`;
};

// Micro-objectifs adaptatifs
const getMicroObjective = (
  streak: number,
  daysThisWeek: number,
  activityState: UserActivityState
): { icon: typeof Clock; text: string } => {
  // Utilisateur nouveau ou inactif
  if (activityState === "new") {
    return {
      icon: Sparkles,
      text: "Juste quelques mots pour commencer",
    };
  }

  if (activityState === "inactive") {
    return {
      icon: Clock,
      text: "5 minutes suffisent aujourd'hui",
    };
  }

  // Utilisateur actif - objectifs progressifs
  if (daysThisWeek === 0) {
    return {
      icon: Target,
      text: "Un premier mot cette semaine ?",
    };
  }

  if (daysThisWeek < 3) {
    return {
      icon: Target,
      text: `Encore ${3 - daysThisWeek} jour${3 - daysThisWeek > 1 ? "s" : ""} pour atteindre 3`,
    };
  }

  if (daysThisWeek < 5) {
    return {
      icon: Target,
      text: `Plus que ${5 - daysThisWeek} jour${5 - daysThisWeek > 1 ? "s" : ""} pour la semaine`,
    };
  }

  if (daysThisWeek < 7) {
    return {
      icon: Sparkles,
      text: "La semaine parfaite est proche !",
    };
  }

  return {
    icon: Sparkles,
    text: "Semaine parfaite, continue !",
  };
};

export const SoftStreak = memo(function SoftStreak({
  streak,
  daysWrittenThisWeek,
  activityState,
  className,
}: SoftStreakProps) {
  const streakMessage = useMemo(() => getStreakMessage(streak), [streak]);
  const objective = useMemo(
    () => getMicroObjective(streak, daysWrittenThisWeek, activityState),
    [streak, daysWrittenThisWeek, activityState]
  );

  // Ne pas afficher si nouvel utilisateur sans activité
  if (activityState === "new" && streak === 0 && daysWrittenThisWeek === 0) {
    return null;
  }

  return (
    <motion.div
      className={cn(
        "flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6",
        "p-4 rounded-xl",
        "bg-gradient-to-r from-cream-50 to-cream-100/50",
        "border border-cream-200",
        className
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      {/* Streak */}
      {streak > 0 && (
        <div className="flex items-center gap-2">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.5 }}
          >
            <Flame
              className={cn(
                "w-5 h-5",
                streak >= 7 ? "text-coral-400" : "text-gold-400"
              )}
            />
          </motion.div>
          <span className="text-sm text-text-secondary font-medium">
            {streakMessage}
          </span>
        </div>
      )}

      {/* Jours cette semaine */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          {[...Array(7)].map((_, i) => (
            <motion.div
              key={i}
              className={cn(
                "w-2 h-2 rounded-full",
                i < daysWrittenThisWeek
                  ? "bg-dusty"
                  : "bg-cream-300"
              )}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.6 + i * 0.05 }}
            />
          ))}
        </div>
        <span className="text-xs text-text-muted">
          {daysWrittenThisWeek}/7 cette semaine
        </span>
      </div>

      {/* Séparateur vertical sur desktop */}
      <div className="hidden sm:block w-px h-6 bg-cream-300" />

      {/* Micro-objectif */}
      <div className="flex items-center gap-2">
        <objective.icon className="w-4 h-4 text-lilas-400" />
        <span className="text-sm text-text-muted">
          {objective.text}
        </span>
      </div>
    </motion.div>
  );
});

export default SoftStreak;


