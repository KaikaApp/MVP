"use client";

import { Fragment, memo, useMemo } from "react";
import { motion } from "framer-motion";
import { Sprout } from "lucide-react";
import { effectsSlow, spatialSlow } from "@/components/m3";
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

/** Mots qui montent un à un derrière un masque (entrée M3 Expressive, en CSS : joue dès le premier rendu). */
function RisingWords({ text, startIndex = 0 }: { text: string; startIndex?: number }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          {i > 0 && " "}
          <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <span className="m3-rise" style={{ animationDelay: `${(startIndex + i) * 70}ms` }}>
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </>
  );
}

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

  const greetingWords = greeting.split(" ").length;

  return (
    <div className={cn("mb-8", className)}>
      {/* Salutation principale */}
      <h1
        className="type-display-m mb-3 text-m3-on-surface"
        aria-label={displayName ? `${greeting}, ${displayName}` : greeting}
      >
        <span aria-hidden="true">
          <RisingWords text={greeting} />
          {displayName && (
            <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <span
                className="m3-rise text-m3-primary"
                style={{ animationDelay: `${greetingWords * 70}ms`, ["--m3-rise-rotate" as string]: "-3deg" }}
              >
                {",\u00a0"}{displayName}
              </span>
            </span>
          )}
        </span>
      </h1>

      {/* Message inspirant */}
      <motion.p
        className="type-body-l text-m3-on-surface-variant sm:text-[1.1875rem]"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ y: { ...spatialSlow, delay: 0.25 }, opacity: { ...effectsSlow, delay: 0.25 } }}
      >
        {message}
      </motion.p>

      {/* Message spécial pour retour après absence */}
      {activityState === "inactive" && daysSinceLastEntry && daysSinceLastEntry > 14 && (
        <motion.p
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-m3-tertiary-container py-1.5 pl-2 pr-4 type-label-l text-m3-on-tertiary-container"
          initial={{ opacity: 0, scale: 0.85, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ scale: { ...spatialSlow, delay: 0.45 }, y: { ...spatialSlow, delay: 0.45 }, opacity: { ...effectsSlow, delay: 0.45 } }}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-m3-on-tertiary-container/10">
            <Sprout className="h-4 w-4" aria-hidden="true" />
          </span>
          Content(e) de te revoir après {daysSinceLastEntry} jours
        </motion.p>
      )}
    </div>
  );
});

export default WelcomeHeader;
