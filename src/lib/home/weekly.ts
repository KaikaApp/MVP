/**
 * Bilan des sept derniers jours, album de la semaine et extraits de la
 * relecture du mois, portés du mobile :
 *   - Kaika/lib/features/home/data/weekly_recap.dart
 *   - Kaika/lib/features/home/data/weekly_album.dart
 *   - Kaika/lib/features/home/presentation/providers/emotional_insights_provider.dart
 *
 * Rien n'est stocké : tout se recalcule depuis les notes (source de vérité).
 *
 * Module PUR (testé par `npm test`) : aucune dépendance d'exécution.
 */

export type WeeklyEmotion = "good" | "neutral" | "sad" | "stressed" | "inspired";

export interface WeeklyNoteInput {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  deletedAt: string | null;
  isArchived: boolean;
  emotion: WeeklyEmotion | null;
  media: { id: string; type: string; storagePath?: string; title?: string }[];
}

export interface WeeklyRecap {
  notesWritten: number;
  wordsWritten: number;
  /** Jours distincts écrits, sur sept. */
  daysWritten: number;
  previousWeekWords: number;
  dominantMood: WeeklyEmotion | null;
  /** Jour le plus prolifique (`yyyy-MM-dd`), null si rien d'écrit. */
  bestDay: string | null;
  bestDayWords: number;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function shift(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + delta));
}

/** Nombre de mots (`TextStats.countWords`). */
export function countWords(text: string): number {
  const t = (text || "").trim();
  return t ? t.split(/\s+/).filter(Boolean).length : 0;
}

/** Durée estimée (`estimatedMinutesFromWordsForRecap`) : 20 mots par minute, au moins 1. */
export function estimatedMinutes(words: number): number {
  if (words <= 0) return 0;
  return Math.max(1, Math.round(words / 20));
}

/** Écart en % avec la semaine précédente, null si elle est vide. */
export function progressPercent(recap: WeeklyRecap): number | null {
  if (recap.previousWeekWords <= 0) return null;
  return Math.round(((recap.wordsWritten - recap.previousWeekWords) / recap.previousWeekWords) * 100);
}

/**
 * Sept derniers jours GLISSANTS, aujourd'hui compris (`computeWeeklyRecap`).
 * Les notes supprimées ou archivées ne comptent pas.
 */
export function computeWeeklyRecap(notes: WeeklyNoteInput[], now: Date = new Date()): WeeklyRecap {
  const today = dayKey(now);
  const weekStart = shift(today, -6);
  const previousStart = shift(weekStart, -7);

  let notesWritten = 0;
  let wordsWritten = 0;
  let previousWeekWords = 0;
  const days = new Set<string>();
  const wordsByDay = new Map<string, number>();
  const moodCounts = new Map<WeeklyEmotion, number>();

  for (const note of notes) {
    if (note.deletedAt || note.isArchived) continue;
    const created = new Date(note.createdAt);
    if (isNaN(created.getTime())) continue;
    const day = dayKey(created);
    const words = countWords(note.content);
    if (day >= weekStart && day <= today) {
      notesWritten += 1;
      wordsWritten += words;
      days.add(day);
      wordsByDay.set(day, (wordsByDay.get(day) ?? 0) + words);
      if (note.emotion) moodCounts.set(note.emotion, (moodCounts.get(note.emotion) ?? 0) + 1);
    } else if (day >= previousStart && day < weekStart) {
      previousWeekWords += words;
    }
  }

  // À égalité, le jour le plus récent l'emporte.
  let bestDay: string | null = null;
  let bestDayWords = 0;
  for (const [day, words] of wordsByDay) {
    if (words > bestDayWords || (words === bestDayWords && bestDay !== null && day > bestDay)) {
      bestDay = day;
      bestDayWords = words;
    }
  }

  // Strictement plus fréquente ; à égalité, la première rencontrée (la Map
  // Dart, comme la Map JS, garde l'ordre d'insertion, donc l'ordre des notes).
  let dominantMood: WeeklyEmotion | null = null;
  let dominantCount = 0;
  for (const [mood, count] of moodCounts) {
    if (count > dominantCount) {
      dominantMood = mood;
      dominantCount = count;
    }
  }

  return {
    notesWritten,
    wordsWritten,
    daysWritten: days.size,
    previousWeekWords,
    dominantMood,
    bestDay: bestDayWords > 0 ? bestDay : null,
    bestDayWords,
  };
}

/** Phrase d'ouverture (`_headline` de weekly_recap_page.dart). */
export function recapHeadline(recap: WeeklyRecap): string {
  if (recap.daysWritten >= 6) return "Une semaine où vous vous êtes écouté.";
  if (recap.daysWritten >= 3) return "Vous avez pris le temps, cette semaine.";
  if (recap.notesWritten > 1) return "Quelques mots posés cette semaine.";
  return "Une page, c'est déjà quelque chose.";
}

export function recapProgressText(percent: number): string {
  if (percent > 0) return `Soit ${percent} % de plus que la semaine dernière.`;
  if (percent < 0) return `Soit ${Math.abs(percent)} % de moins que la semaine dernière — les semaines ne se ressemblent pas.`;
  return "Exactement autant que la semaine dernière.";
}

/* ------------------------------------------------------------------ */
/* Album                                                               */
/* ------------------------------------------------------------------ */

export interface AlbumMoment {
  noteId: string;
  day: string;
  title: string;
  excerpt: string;
  /** Chemins `note-media` des photos (le web lit le bucket, pas l'appareil). */
  imagePaths: string[];
  mood: WeeklyEmotion | null;
}

export interface WeeklyAlbum {
  moments: AlbumMoment[];
  photoCount: number;
}

function excerptOf(content: string): string {
  const t = (content || "").trim().replace(/\s+/g, " ");
  if (!t) return "";
  return t.length <= 160 ? t : `${t.slice(0, 157)}…`;
}

/**
 * Album des sept derniers jours (`computeWeeklyAlbum`), du plus récent au
 * plus ancien. Différence assumée avec le mobile : il ne retient que les
 * photos présentes sur l'appareil (`filePath`) ; le web prend celles du
 * bucket (`storagePath`), qu'il affiche par URL signée.
 */
export function computeWeeklyAlbum(notes: WeeklyNoteInput[], now: Date = new Date()): WeeklyAlbum {
  const today = dayKey(now);
  const weekStart = shift(today, -6);
  const moments: (AlbumMoment & { at: number })[] = [];
  let photoCount = 0;

  for (const note of notes) {
    if (note.deletedAt || note.isArchived) continue;
    const created = new Date(note.createdAt);
    if (isNaN(created.getTime())) continue;
    const day = dayKey(created);
    if (day < weekStart || day > today) continue;

    const images = note.media.filter((m) => m.type === "image" && !!m.storagePath).map((m) => m.storagePath as string);
    const excerpt = excerptOf(note.content);
    if (images.length === 0 && !excerpt && !note.title.trim()) continue;

    photoCount += images.length;
    moments.push({ noteId: note.id, day, title: note.title.trim(), excerpt, imagePaths: images, mood: note.emotion, at: created.getTime() });
  }

  moments.sort((a, b) => (a.day === b.day ? b.at - a.at : a.day < b.day ? 1 : -1));
  return { moments: moments.map(({ at: _at, ...m }) => m), photoCount };
}

/** Regroupe les moments par jour, dans l'ordre. */
export function groupMomentsByDay(moments: AlbumMoment[]): { day: string; moments: AlbumMoment[] }[] {
  const groups: { day: string; moments: AlbumMoment[] }[] = [];
  for (const m of moments) {
    const last = groups[groups.length - 1];
    if (last && last.day === m.day) last.moments.push(m);
    else groups.push({ day: m.day, moments: [m] });
  }
  return groups;
}

/* ------------------------------------------------------------------ */
/* Relecture du mois (emma-insights)                                   */
/* ------------------------------------------------------------------ */

const INSIGHTS_WINDOW_DAYS = 30;
const MAX_EXCERPT_CHARS = 12000;
const PER_NOTE_CHARS = 600;

/**
 * Extraits envoyés à `emma-insights` (`buildExcerpt`) : 30 derniers jours,
 * notes hors corbeille, du plus ancien au plus récent, 600 caractères par
 * note, 12 000 au total.
 */
export function buildInsightsExcerpt(notes: WeeklyNoteInput[], now: Date = new Date()): string {
  const since = now.getTime() - INSIGHTS_WINDOW_DAYS * 86_400_000;
  const recent = notes
    .filter((n) => !n.deletedAt && !n.isArchived && new Date(n.createdAt).getTime() > since)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  let out = "";
  for (const note of recent) {
    const content = note.content.trim();
    if (!content) continue;
    const d = new Date(note.createdAt);
    const day = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
    const title = note.title.trim();
    const head = title ? `${day} — ${title}` : day;
    const body = content.length > PER_NOTE_CHARS ? `${content.slice(0, PER_NOTE_CHARS)}…` : content;
    const entry = `${head}\n${body}\n\n`;
    if (out.length + entry.length > MAX_EXCERPT_CHARS) break;
    out += entry;
  }
  return out.trim();
}

export interface EmotionalInsights {
  movement: string;
  themes: string[];
  noticed: string[];
  invitation: string;
  needsSupport: boolean;
}

export const EMPTY_INSIGHTS: EmotionalInsights = { movement: "", themes: [], noticed: [], invitation: "", needsSupport: false };

/** `EmotionalInsights.fromJson` : rien n'est casté de force. */
export function parseInsights(json: unknown): EmotionalInsights {
  if (!json || typeof json !== "object") return EMPTY_INSIGHTS;
  const j = json as Record<string, unknown>;
  if (j.needsSupport === true) return { ...EMPTY_INSIGHTS, needsSupport: true };
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const strings = (v: unknown, limit: number) =>
    Array.isArray(v) ? v.filter((s): s is string => typeof s === "string").map((s) => s.trim()).filter(Boolean).slice(0, limit) : [];
  return {
    movement: text(j.movement),
    themes: strings(j.themes, 4),
    noticed: strings(j.noticed, 3),
    invitation: text(j.invitation),
    needsSupport: false,
  };
}

export function insightsIsEmpty(i: EmotionalInsights): boolean {
  return !i.needsSupport && !i.movement && i.themes.length === 0 && i.noticed.length === 0 && !i.invitation;
}
