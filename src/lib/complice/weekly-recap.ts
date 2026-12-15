/**
 * Calculs du récap Complice du dimanche : semaine jour par jour, série de
 * semaines écrites, semaines sans écriture et cadence d'envoi, idée de la
 * semaine.
 *
 * Les jours sont des chaînes `yyyy-MM-dd` (colonne duo_entries.day) et les
 * semaines vont du lundi au dimanche. Module pur, sans import : les tests le
 * chargent directement (npm test).
 */

const DAY_MS = 86_400_000;

const toTime = (day: string) => Date.parse(`${day}T00:00:00Z`);
const pad = (n: number) => String(n).padStart(2, "0");

export function isoDay(d: Date): string {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function addDays(day: string, n: number): string {
  return isoDay(new Date(toTime(day) + n * DAY_MS));
}

/** Lundi de la semaine qui contient `day`. */
export function mondayOf(day: string): string {
  const fromMonday = (new Date(toTime(day)).getUTCDay() + 6) % 7;
  return addDays(day, -fromMonday);
}

/** Les 7 jours (lundi → dimanche) de la semaine qui commence à `weekStart`. */
export function weekDays(weekStart: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

/** Pour chaque jour de la semaine : la personne a-t-elle écrit ? */
export function weekGrid(written: ReadonlySet<string>, weekStart: string): boolean[] {
  return weekDays(weekStart).map((d) => written.has(d));
}

export function countDays(grid: readonly boolean[]): number {
  return grid.filter(Boolean).length;
}

/** Jours où les deux ont écrit. */
export function sharedDays(a: readonly boolean[], b: readonly boolean[]): number {
  return a.filter((on, i) => on && b[i]).length;
}

/**
 * Semaines d'affilée avec au moins un jour écrit, en comptant la semaine de
 * `weekStart` et en remontant. 0 si rien n'est écrit cette semaine.
 */
export function streakWeeks(written: ReadonlySet<string>, weekStart: string, maxWeeks = 60): number {
  let streak = 0;
  for (let w = 0; w < maxWeeks; w++) {
    const start = addDays(weekStart, -7 * w);
    if (!weekDays(start).some((d) => written.has(d))) break;
    streak++;
  }
  return streak;
}

/**
 * Semaines d'affilée sans écriture, semaine courante comprise.
 * 0 : a écrit cette semaine. 1 : première semaine sans écrire.
 * Sans aucune écriture, on compte depuis l'arrivée dans le duo (`joinedDay`),
 * semaine d'arrivée comprise.
 */
export function inactiveWeeks(lastWrittenDay: string | null, weekStart: string, joinedDay: string): number {
  if (lastWrittenDay && lastWrittenDay >= weekStart) return 0;
  if (lastWrittenDay) {
    return Math.round((toTime(weekStart) - toTime(mondayOf(lastWrittenDay))) / (7 * DAY_MS));
  }
  const joined = mondayOf(joinedDay < weekStart ? joinedDay : weekStart);
  return Math.round((toTime(weekStart) - toTime(joined)) / (7 * DAY_MS)) + 1;
}

/** Dernière semaine sans écriture qui reçoit encore un mail. */
export const LAST_IDLE_WEEK = 9;

/**
 * Cadence d'envoi : chaque semaine écrite ; puis la 1re semaine sans
 * écriture, et toutes les 4 semaines jusqu'à la 9e (3 mails en tout) ;
 * ensuite plus rien jusqu'à la reprise.
 */
export function shouldSendRecap(idleWeeks: number): boolean {
  if (idleWeeks <= 1) return true;
  return idleWeeks <= LAST_IDLE_WEEK && (idleWeeks - 1) % 4 === 0;
}

/** Idées d'écriture, une par semaine, dans l'ordre. */
export const WEEKLY_IDEAS = [
  "Ce qui t’a fait rire cette semaine.",
  "Une conversation que tu veux garder.",
  "Le meilleur moment de ton week-end.",
  "Ce que tu as mangé de meilleur cette semaine.",
  "Un truc qui t’a agacé, et pourquoi.",
  "Ta journée d’aujourd’hui, du réveil à maintenant.",
  "Une chose que tu n’as pas encore racontée à ton complice.",
  "Une chanson que tu as écoutée en boucle.",
  "Ce que tu prévois pour la semaine prochaine.",
  "Un endroit que tu as découvert, ou retrouvé.",
  "Une photo de ta semaine, racontée en quelques lignes.",
  "Quelqu’un qui a compté cette semaine.",
  "Ce qui t’a pris le plus de temps ces derniers jours.",
  "Un souvenir d’enfance qui t’est revenu.",
  "Ce que tu aimerais faire à deux le week-end prochain.",
  "Une chose que tu as réussie, même petite.",
  "Ta meilleure et ta pire nuit de la semaine.",
  "Une habitude que tu veux arrêter.",
  "Ce que tu ferais d’une journée entièrement libre.",
  "Trois choses qui se sont bien passées cette semaine.",
] as const;

/** Idée de la semaine : change chaque lundi, la même pour tout le monde. */
export function ideaForWeek(weekStart: string): string {
  const week = Math.floor(toTime(mondayOf(weekStart)) / (7 * DAY_MS));
  return WEEKLY_IDEAS[((week % WEEKLY_IDEAS.length) + WEEKLY_IDEAS.length) % WEEKLY_IDEAS.length];
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
