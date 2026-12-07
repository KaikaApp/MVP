/**
 * Recherche insensible à la casse et aux accents, alignée sur
 * `SearchText.normalize` du mobile (Kaika/lib/core/utils/search_text.dart) :
 * minuscules, diacritiques retirés, ligatures dépliées (æ → ae, œ → oe…),
 * blancs réduits à un espace.
 */
const EXPANSIONS: Record<string, string> = {
  "æ": "ae",
  "œ": "oe",
  "ß": "ss",
  "ð": "d",
  "þ": "th",
  "ø": "o",
  "ł": "l",
};

export function normalizeSearch(input: string): string {
  const lower = (input || "").toLowerCase();
  let out = "";
  for (const ch of lower) {
    out += EXPANSIONS[ch] ?? ch;
  }
  return out
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[%_\s]+/g, " ")
    .trim();
}

/** Projection consultable d'une note : titre, contenu et tags réunis. */
export function noteSearchText(note: { title: string; content: string; tags: string[] }): string {
  return normalizeSearch(`${note.title} ${note.content} ${note.tags.join(" ")}`);
}

/** Vrai si tous les mots de la requête figurent dans le texte. */
export function matchesSearch(haystackNormalized: string, query: string): boolean {
  const needle = normalizeSearch(query);
  if (!needle) return true;
  return needle.split(" ").every((word) => haystackNormalized.includes(word));
}
