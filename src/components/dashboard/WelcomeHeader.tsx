"use client";

import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { User } from "@supabase/supabase-js";
import type { UserActivityState } from "@/lib/types";

interface WelcomeHeaderProps {
  user: User | null;
  activityState: UserActivityState;
  daysSinceLastEntry?: number | null;
  className?: string;
}

// Messages inspirants selon l'heure et l'état
const getInspirationalMessage = (
  activityState: UserActivityState,
  hour: number,
  daysSinceLastEntry: number | null
): string => {
  // Utilisateur nouveau
  if (activityState === "new") {
    if (hour < 12) return "Un nouveau chapitre commence aujourd'hui";
    if (hour < 18) return "Prêt(e) à laisser une trace de toi ?";
    return "Le soir est parfait pour écrire ses pensées";
  }

  // Utilisateur inactif
  if (activityState === "inactive") {
    const messages = [
      "Tes mots t'attendent patiemment",
      "Reprendre l'écriture, même un peu, c'est déjà beaucoup",
      "Pas de pression, juste quelques mots si tu veux",
      "On reprend doucement ?",
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  // Utilisateur actif - messages selon l'heure
  if (hour < 6) {
    return "Écrire à l'aube, c'est capturer l'essence du jour";
  }
  if (hour < 12) {
    return "Un mot aujourd'hui peut tout changer";
  }
  if (hour < 14) {
    return "Une pause écriture pour nourrir l'âme ?";
  }
  if (hour < 18) {
    return "Comment se dessine cette journée ?";
  }
  if (hour < 21) {
    return "Le soir invite à la réflexion";
  }
  return "Quelques mots avant de dormir ?";
};

// Salutation selon l'heure
const getGreeting = (hour: number): string => {
  if (hour < 6) return "Bonne nuit";
  if (hour < 12) return "Bonjour";
  if (hour < 18) return "Bon après-midi";
  if (hour < 21) return "Bonsoir";
  return "Bonne soirée";
};

// Extraire le prénom de l'utilisateur
const getDisplayName = (user: User | null): string | null => {
  if (!user) return null;
  
  const fullName = user.user_metadata?.name || user.user_metadata?.full_name;
  if (fullName) {
    return fullName.split(" ")[0];
  }
  
  if (user.email) {
    return user.email.split("@")[0];
  }
  
  return null;
};

export const WelcomeHeader = memo(function WelcomeHeader({
  user,
  activityState,
  daysSinceLastEntry,
  className,
}: WelcomeHeaderProps) {
  const displayName = useMemo(() => getDisplayName(user), [user]);
  
  const { greeting, message } = useMemo(() => {
    const hour = new Date().getHours();
    return {
      greeting: getGreeting(hour),
      message: getInspirationalMessage(activityState, hour, daysSinceLastEntry ?? null),
    };
  }, [activityState, daysSinceLastEntry]);

  return (
    <div className={cn("mb-8", className)}>
      {/* Salutation principale */}
      <motion.h1
        className="text-3xl sm:text-4xl font-serif text-text-primary mb-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {greeting}
        {displayName && (
          <span className="text-dusty">, {displayName}</span>
        )}
        {" "}
        <motion.span
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
        >
          ✨
        </motion.span>
      </motion.h1>

      {/* Message inspirant */}
      <motion.p
        className="text-text-muted text-base sm:text-lg"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
      >
        {message}
      </motion.p>

      {/* Message spécial pour retour après absence */}
      {activityState === "inactive" && daysSinceLastEntry && daysSinceLastEntry > 14 && (
        <motion.p
          className="text-sm text-dusty mt-2 flex items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <span className="text-lg">🌱</span>
          Content(e) de te revoir après {daysSinceLastEntry} jours
        </motion.p>
      )}
    </div>
  );
});

export default WelcomeHeader;


