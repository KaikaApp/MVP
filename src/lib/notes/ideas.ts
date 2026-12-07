/**
 * Amorces d'écriture : même catalogue que le mobile
 * (copie de Kaika/assets/writing_ideas.json) et même sélection du jour
 * (`WritingIdeasRepository.pickForDay`) : trois idées stables sur la journée.
 */
import catalog from "@/lib/notes/writing-ideas.json";

export interface WritingIdea {
  /** Index dans le catalogue : sert de lien stable (`/notes/new?idea=12`). */
  index: number;
  text: string;
  theme: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const WRITING_THEME_LABELS: Record<string, string> = {
  gratitude: "Gratitude",
  refuge: "Refuge",
  curiosite: "Curiosité",
  emotions: "Émotions",
  memoire: "Mémoire",
  introspection: "Introspection",
  sens: "Sens",
  reve: "Rêve",
  chemin: "Chemin",
  progres: "Progrès",
  intime: "Intime",
  transmission: "Transmission",
  joie: "Joie",
  courage: "Courage",
  futur: "Futur",
  rencontres: "Rencontres",
  general: "Écriture",
};

export const WRITING_THEME_EMOJIS: Record<string, string> = {
  gratitude: "🙏",
  refuge: "🏡",
  curiosite: "🔍",
  emotions: "💗",
  memoire: "📷",
  introspection: "🪞",
  sens: "🧭",
  reve: "🌙",
  chemin: "🛤️",
  progres: "🌱",
  intime: "🕯️",
  transmission: "🤝",
  joie: "☀️",
  courage: "🦁",
  futur: "🔭",
  rencontres: "👋",
  general: "✍️",
};

export function themeEmoji(theme: string): string {
  return WRITING_THEME_EMOJIS[theme] ?? "✍️";
}

export function themeLabel(theme: string): string {
  return WRITING_THEME_LABELS[theme] ?? theme.charAt(0).toUpperCase() + theme.slice(1);
}

let cache: WritingIdea[] | null = null;

export function allWritingIdeas(): WritingIdea[] {
  if (cache) return cache;
  const raw = (catalog as { ideas?: unknown }).ideas;
  const ideas: WritingIdea[] = [];
  if (Array.isArray(raw)) {
    raw.forEach((entry, index) => {
      if (!entry || typeof entry !== "object") return;
      const e = entry as { text?: unknown; theme?: unknown };
      if (typeof e.text !== "string" || !e.text.trim()) return;
      ideas.push({ index, text: e.text.trim(), theme: typeof e.theme === "string" ? e.theme : "general" });
    });
  }
  cache = ideas;
  return ideas;
}

export function writingIdeaByIndex(index: number): WritingIdea | null {
  return allWritingIdeas().find((i) => i.index === index) ?? null;
}

/**
 * Idées du jour. Le numéro de jour suit le calcul du mobile
 * (`DateTime(y, m, d).millisecondsSinceEpoch ~/ msPerDay`, minuit local).
 */
export function pickWritingIdeasForDay(day: Date, count = 3): WritingIdea[] {
  const all = allWritingIdeas();
  if (all.length === 0) return [];
  const midnight = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  const dayNumber = Math.floor(midnight / MS_PER_DAY);
  const take = Math.min(count, all.length);
  return Array.from({ length: take }, (_, i) => all[(dayNumber + i) % all.length]);
}
