"use client";

import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { UserActivityState } from "@/lib/types";
import { Flame, Target, Clock, Award } from "lucide-react";
import { enterUp, spatialFast } from "@/components/m3";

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
      icon: Award,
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
      icon: Award,
      text: "La semaine parfaite est proche !",
    };
  }

  return {
    icon: Award,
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
        "flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5",
        "rounded-[28px] bg-m3-surface-container-low px-5 py-4",
        className
      )}
      {...enterUp(0.2)}
    >
      {/* Streak */}
      {streak > 0 && (
        <div className="flex items-center gap-2.5">
          <motion.span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full",
              streak >= 7
                ? "bg-m3-tertiary-container text-m3-on-tertiary-container"
                : "bg-m3-primary-container text-m3-on-primary-container"
            )}
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ ...spatialFast, delay: 0.45 }}
          >
            <Flame className="h-[18px] w-[18px]" aria-hidden="true" />
          </motion.span>
          <span className="type-title-s text-m3-on-surface">
            {streakMessage}
          </span>
        </div>
      )}

      {/* Jours cette semaine */}
      <div className="flex items-center gap-2.5">
        <div
          className="flex items-center gap-1"
          role="img"
          aria-label={`${daysWrittenThisWeek} jours sur 7 cette semaine`}
        >
          {[...Array(7)].map((_, i) => (
            <motion.span
              key={i}
              className={cn(
                "block h-2.5 w-2.5",
                i < daysWrittenThisWeek
                  ? "bg-m3-primary"
                  : "bg-m3-outline-variant"
              )}
              initial={{ scale: 0, borderRadius: 999 }}
              animate={{
                scale: 1,
                // Les jours écrits prennent une forme de losange arrondi.
                borderRadius: i < daysWrittenThisWeek ? 3 : 999,
                rotate: i < daysWrittenThisWeek ? 45 : 0,
              }}
              transition={{ ...spatialFast, delay: 0.5 + i * 0.04 }}
            />
          ))}
        </div>
        <span className="type-label-m text-m3-on-surface-variant">
          {daysWrittenThisWeek}/7 cette semaine
        </span>
      </div>

      {/* Séparateur vertical sur desktop */}
      <div className="hidden h-6 w-px bg-m3-outline-variant sm:block" aria-hidden="true" />

      {/* Micro-objectif */}
      <div className="flex items-center gap-2">
        <objective.icon className="h-4 w-4 text-m3-secondary" aria-hidden="true" />
        <span className="type-body-m text-m3-on-surface-variant">
          {objective.text}
        </span>
      </div>
    </motion.div>
  );
});

export default SoftStreak;
