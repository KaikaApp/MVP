/**
 * Texte des fables : le web écrit en chapitres, le mobile lit et écrit
 * `fables.body`. Ces helpers recomposent `body` exactement comme le trigger
 * fables_body_from_chapters (titres de chapitres sauf « Chapitre sans titre »,
 * texte brut, séparés par une ligne vide), pour que le filtre de termes de
 * check_community_text voie le texte dès l'INSERT.
 */

export const UNTITLED_CHAPTER = "Chapitre sans titre";

/** Retire les balises d'un contenu éventuellement HTML (chapitres riches). */
export function toPlainText(content: string | null | undefined): string {
  if (!content) return "";
  if (!/<[a-z][\s\S]*>/i.test(content)) return content;
  return content
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export interface ChapterLike {
  title?: string | null;
  content?: string | null;
  order?: number | null;
}

/** Corps intégral recomposé depuis les chapitres. */
export function composeBody(chapters: ChapterLike[]): string {
  return [...chapters]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((c) => {
      const title = (c.title ?? "").trim();
      const heading = title && title !== UNTITLED_CHAPTER ? `${title}\n\n` : "";
      return heading + toPlainText(c.content);
    })
    .join("\n\n");
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/** Temps de lecture en minutes (200 mots par minute, au moins 1). */
export function readingMinutes(words: number): number {
  return Math.max(1, Math.ceil(words / 200));
}

/** Extrait d'environ `max` caractères, coupé sur un mot. */
export function excerptOf(text: string, max = 200): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** Échappe une saisie de recherche pour un filtre `or` PostgREST. */
export function sanitizeSearch(query: string): string {
  return query.replace(/[%_,()*\\"]/g, " ").replace(/\s+/g, " ").trim();
}
