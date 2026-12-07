/**
 * Jours « calendrier » en heure locale, au format `yyyy-MM-dd` utilisé par
 * l'app mobile (duo_entries.day, etc.). Ne jamais passer par toISOString(),
 * qui convertit en UTC et décale la date le soir ou tôt le matin.
 */

const pad = (n: number) => String(n).padStart(2, "0");

/** `yyyy-MM-dd` en heure locale. */
export function localDay(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Date locale (minuit) correspondant à un jour `yyyy-MM-dd`. */
export function parseLocalDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Décale un jour `yyyy-MM-dd` de `delta` jours. */
export function addDays(day: string, delta: number): string {
  const date = parseLocalDay(day);
  date.setDate(date.getDate() + delta);
  return localDay(date);
}

/** Lundi (local) de la semaine qui contient `date`. */
export function mondayOf(date: Date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (d.getDay() + 6) % 7; // lundi = 0
  d.setDate(d.getDate() - offset);
  return localDay(d);
}

/** Nombre de jours entiers entre deux jours `yyyy-MM-dd` (b - a). */
export function daysBetween(a: string, b: string): number {
  const ms = parseLocalDay(b).getTime() - parseLocalDay(a).getTime();
  return Math.round(ms / 86_400_000);
}
