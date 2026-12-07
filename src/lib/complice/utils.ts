/**
 * Utilitaires pour la fonctionnalité Complice
 */

import type { CurrentWeekStats, WeeklyRecapDisplay, CompliceWeeklyStats } from './types';
import { localDay } from '@/lib/shared/local-day';

/**
 * Obtient le début de la semaine pour une date donnée
 * @param date La date de référence
 * @param weekStartDay Le jour de début de semaine (0=dimanche, 1=lundi, etc.)
 */
export function getWeekStart(date: Date, weekStartDay: number = 1): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day - weekStartDay + 7) % 7;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Obtient la fin de la semaine pour une date donnée
 */
export function getWeekEnd(date: Date, weekStartDay: number = 1): Date {
  const weekStart = getWeekStart(date, weekStartDay);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);
  return weekEnd;
}

/**
 * Formate une date en YYYY-MM-DD
 */
export function formatDateYMD(date: Date): string {
  // Jour local (et non UTC) : c'est le format de duo_entries.day sur mobile.
  return localDay(date);
}

/**
 * Formate une date pour l'affichage (ex: "15 décembre")
 */
export function formatDateDisplay(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

/**
 * Formate une durée en minutes/heures lisibles
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remainingMinutes}min`;
}

/**
 * Calcule les jours restants avant la fin de la semaine
 */
export function getDaysRemainingInWeek(weekStartDay: number = 1): number {
  const now = new Date();
  const weekEnd = getWeekEnd(now, weekStartDay);
  const diff = weekEnd.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Calcule le pourcentage de progression de la semaine
 */
export function getWeekProgress(weekStartDay: number = 1): number {
  const now = new Date();
  const weekStart = getWeekStart(now, weekStartDay);
  const weekEnd = getWeekEnd(now, weekStartDay);
  const totalDuration = weekEnd.getTime() - weekStart.getTime();
  const elapsed = now.getTime() - weekStart.getTime();
  return Math.round((elapsed / totalDuration) * 100);
}

/**
 * Calcule les stats de la semaine en cours
 */
export function calculateCurrentWeekStats(
  myEntries: { date: string }[],
  partnerPresence: { date: string }[],
  weekStartDay: number = 1
): CurrentWeekStats {
  const now = new Date();
  const weekStart = getWeekStart(now, weekStartDay);
  const weekEnd = getWeekEnd(now, weekStartDay);
  const weekStartStr = formatDateYMD(weekStart);
  const weekEndStr = formatDateYMD(weekEnd);
  
  // Compter les jours écrits cette semaine
  const myDaysWritten = myEntries.filter(e => {
    return e.date >= weekStartStr && e.date <= weekEndStr;
  }).length;
  
  const partnerDaysWritten = partnerPresence.filter(p => {
    return p.date >= weekStartStr && p.date <= weekEndStr;
  }).length;
  
  return {
    daysRemaining: getDaysRemainingInWeek(weekStartDay),
    weekProgress: getWeekProgress(weekStartDay),
    myDaysWritten,
    partnerDaysWritten,
    weekStartDate: weekStartStr,
    weekEndDate: weekEndStr,
  };
}

/**
 * Transforme les stats brutes en format affichable
 */
export function formatWeeklyRecap(
  stats: CompliceWeeklyStats,
  isUser1: boolean
): WeeklyRecapDisplay {
  const myStats = isUser1
    ? {
        daysWritten: stats.user1_days_written,
        totalWords: stats.user1_total_words,
        totalDuration: Math.round(stats.user1_total_duration / 60), // en minutes
        regularityPercent: Math.round((stats.user1_days_written / 7) * 100),
      }
    : {
        daysWritten: stats.user2_days_written,
        totalWords: stats.user2_total_words,
        totalDuration: Math.round(stats.user2_total_duration / 60),
        regularityPercent: Math.round((stats.user2_days_written / 7) * 100),
      };

  const partnerStats = isUser1
    ? {
        daysWritten: stats.user2_days_written,
        regularityPercent: Math.round((stats.user2_days_written / 7) * 100),
      }
    : {
        daysWritten: stats.user1_days_written,
        regularityPercent: Math.round((stats.user1_days_written / 7) * 100),
      };

  return {
    weekStart: stats.week_start,
    weekEnd: stats.week_end,
    myStats,
    partnerStats,
  };
}

/**
 * Calcule le nombre de jours depuis une date
 */
export function daysSince(dateStr: string | null): number | null {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/**
 * Messages poétiques pour l'interface
 */
export const COMPLICE_MESSAGES = {
  // États de présence
  partnerWroteToday: "Ton complice a pris sa plume aujourd'hui ✨",
  partnerNotYet: "Ton complice n'a pas encore écrit aujourd'hui",
  waitingForPartner: "En attente de ton complice...",
  
  // SOS
  sosReceived: "Ton complice aurait besoin d'une oreille bienveillante 💜",
  sosSent: "Message envoyé. Prends soin de toi.",
  sosCooldown: "Tu as déjà envoyé plusieurs signaux aujourd'hui. Tu pourras recommencer demain.",
  
  // Duo
  duoCreated: "Ton espace complice est prêt",
  duoJoined: "Bienvenue dans cet espace de confiance",
  duoDissolved: "Ton complice a quitté l'espace",
  
  // Écriture
  writingPrompt: "Qu'est-ce qui traverse ton cœur aujourd'hui ?",
  savedAutomatically: "Sauvegardé",
  
  // Inactivité (jamais culpabilisant)
  gentleReminder: "Cet espace t'attend, sans pression",
  partnerInactive: "Ton complice prend peut-être un moment de pause",
  
  // Récap
  weeklyRecapTitle: "Votre semaine ensemble",
  noRecapYet: "Votre premier récap arrivera dimanche",
};

/**
 * Obtient le message de présence approprié
 */
export function getPresenceMessage(
  hasWrittenToday: boolean,
  daysSinceLastWrite: number | null
): string {
  if (hasWrittenToday) {
    return COMPLICE_MESSAGES.partnerWroteToday;
  }
  if (daysSinceLastWrite === null) {
    return COMPLICE_MESSAGES.waitingForPartner;
  }
  if (daysSinceLastWrite > 7) {
    return COMPLICE_MESSAGES.partnerInactive;
  }
  return COMPLICE_MESSAGES.partnerNotYet;
}

/**
 * Obtient une couleur douce basée sur le pourcentage de régularité
 */
export function getRegularityColor(percent: number): string {
  if (percent >= 80) return 'text-emerald-500';
  if (percent >= 50) return 'text-amber-500';
  return 'text-rose-400';
}

/**
 * Vérifie si aujourd'hui est un jour de récap (dimanche soir par défaut)
 */
export function isRecapDay(weekStartDay: number = 1): boolean {
  const now = new Date();
  const recapDay = (weekStartDay + 6) % 7; // Le jour avant le début de semaine
  return now.getDay() === recapDay;
}





/**
 * Code d'invitation : 6 caractères. create_duo n'émet ni I, O, 0 ni 1, mais
 * les anciens codes web repris par la migration peuvent contenir I ou O.
 */
export function isValidDuoCode(code: string): boolean {
  return /^[A-Z2-9]{6}$/.test(code.toUpperCase());
}

/** Nombre de mots d'un texte. */
export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
