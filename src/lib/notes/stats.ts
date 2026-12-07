/**
 * Statistiques d'écriture, calculées depuis les notes (source de vérité),
 * selon les mêmes règles que l'accueil mobile
 * (Kaika/lib/features/home/data/writing_stats.dart).
 */
import { localDayKey, shiftDayKey, type Note } from "@/lib/notes/model";

export const MOMENTUM_WINDOW_DAYS = 14;

export interface WritingStats {
  /** Jours consécutifs avec au moins une note, en comptant aujourd'hui. */
  currentStreak: number;
  /** Plus longue série jamais atteinte. */
  bestStreak: number;
  /** Régularité sur 14 jours, de 0 à 100. */
  momentum: number;
  daysWrittenLast14: number;
  /** Jours écrits depuis lundi (activité de la semaine). */
  daysWrittenThisWeek: number;
  /** Les 7 jours de la semaine en cours (lundi → dimanche). */
  week: { day: string; label: string; written: boolean; isToday: boolean; isFuture: boolean }[];
  /** Tendance : cette semaine glissante comparée à la précédente. */
  trend: "up" | "stable" | "down";
  totalNotes: number;
  lastNote: Note | null;
}

/** Notes qui comptent : hors corbeille (les archivées ont bien été écrites). */
export function countedNotes(notes: Note[]): Note[] {
  return notes.filter((n) => !n.deletedAt);
}

/** Série en cours et record pour une liste de jours `yyyy-MM-dd`. */
export function streaksFromDays(days: Iterable<string>, today: string): { currentStreak: number; bestStreak: number } {
  const written = new Set(days);
  let currentStreak = 0;
  let cursor = today;
  // La série démarre à hier si rien n'est encore écrit aujourd'hui.
  if (!written.has(cursor)) cursor = shiftDayKey(cursor, -1);
  while (written.has(cursor)) {
    currentStreak += 1;
    cursor = shiftDayKey(cursor, -1);
  }
  const sorted = Array.from(written).sort();
  let bestStreak = sorted.length > 0 ? 1 : 0;
  let run = 1;
  for (let i = 1; i < sorted.length; i += 1) {
    run = shiftDayKey(sorted[i - 1], 1) === sorted[i] ? run + 1 : 1;
    if (run > bestStreak) bestStreak = run;
  }
  return { currentStreak, bestStreak };
}

export function computeWritingStats(allNotes: Note[], now: Date = new Date()): WritingStats {
  const notes = countedNotes(allNotes);
  const today = localDayKey(now);
  const written = new Set(notes.map((n) => localDayKey(new Date(n.createdAt))));

  const { currentStreak, bestStreak } = streaksFromDays(written, today);
  const sorted = Array.from(written).sort();

  // Régularité sur 14 jours.
  const windowStart = shiftDayKey(today, -(MOMENTUM_WINDOW_DAYS - 1));
  const inWindow = (from: string, to: string) => sorted.filter((d) => d >= from && d <= to).length;
  const daysWrittenLast14 = inWindow(windowStart, today);
  const momentum = Math.max(0, Math.min(100, Math.round((daysWrittenLast14 * 100) / MOMENTUM_WINDOW_DAYS)));

  // Tendance : 7 derniers jours contre les 7 précédents.
  const last7 = inWindow(shiftDayKey(today, -6), today);
  const prev7 = inWindow(shiftDayKey(today, -13), shiftDayKey(today, -7));
  const trend: WritingStats["trend"] = last7 > prev7 ? "up" : last7 < prev7 ? "down" : "stable";

  // Semaine en cours, lundi en premier.
  const dow = (now.getDay() + 6) % 7; // 0 = lundi
  const monday = shiftDayKey(today, -dow);
  const labels = ["L", "M", "M", "J", "V", "S", "D"];
  const week = labels.map((label, i) => {
    const day = shiftDayKey(monday, i);
    return { day, label, written: written.has(day), isToday: day === today, isFuture: day > today };
  });
  const daysWrittenThisWeek = week.filter((d) => d.written).length;

  const lastNote =
    notes.length === 0
      ? null
      : notes.reduce((latest, n) => (n.createdAt > latest.createdAt ? n : latest), notes[0]);

  return {
    currentStreak,
    bestStreak,
    momentum,
    daysWrittenLast14,
    daysWrittenThisWeek,
    week,
    trend,
    totalNotes: notes.length,
    lastNote,
  };
}
