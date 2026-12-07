/**
 * Mot du jour, porté de Kaika/lib/features/games/data/mystery_word.dart.
 *
 * Persistance : AUCUNE, ni sur le mobile ni ici. Le mot du jour se déduit de
 * la date, et la série se recalcule depuis les notes (un jour compte si le
 * mot du jour figure, entier, dans une note écrite ce jour-là). Comme les
 * notes sont partagées, la série est donc la même sur le web et le mobile.
 *
 * Module PUR (testé par `npm test`) : aucune dépendance d'exécution.
 */

export interface MysteryWord {
  word: string;
  /** Évoque le mot sans le donner : le jeu consiste à écrire avec. */
  hint: string;
}

export interface MysteryWordStatus {
  word: MysteryWord;
  /** Le mot apparaît dans au moins une note écrite aujourd'hui. */
  isUsed: boolean;
  /** Jours consécutifs où le mot du jour a été employé. */
  streak: number;
}

export interface MysteryNoteInput {
  title: string;
  content: string;
  createdAt: string;
  deletedAt: string | null;
  isArchived: boolean;
}

/** Lecture du catalogue `mystery_words.json` (`{ words: [{ word, hint }] }`). */
export function parseMysteryWords(raw: unknown): MysteryWord[] {
  if (!raw || typeof raw !== "object") return [];
  const entries = (raw as { words?: unknown }).words;
  if (!Array.isArray(entries)) return [];
  const out: MysteryWord[] = [];
  for (const e of entries) {
    if (!e || typeof e !== "object") continue;
    const word = (e as { word?: unknown }).word;
    if (typeof word !== "string" || !word.trim()) continue;
    const hint = (e as { hint?: unknown }).hint;
    out.push({ word: word.trim(), hint: typeof hint === "string" ? hint.trim() : "" });
  }
  return out;
}

/**
 * Numéro du jour, EXACTEMENT comme le mobile :
 * `DateTime(y, m, d).millisecondsSinceEpoch ~/ Duration.millisecondsPerDay`
 * (minuit LOCAL converti en millisecondes UTC, division entière). En France,
 * minuit local tombe la veille en UTC : c'est voulu, les deux apps donnent
 * le même mot le même jour.
 */
export function dayNumber(day: Date): number {
  const midnight = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  return Math.trunc(midnight / 86_400_000);
}

export function wordForDay(words: MysteryWord[], day: Date): MysteryWord | null {
  if (words.length === 0) return null;
  const n = dayNumber(day);
  return words[((n % words.length) + words.length) % words.length];
}

/* ------------------------------------------------------------------ */
/* Normalisation (SearchText.normalize du mobile)                      */
/* ------------------------------------------------------------------ */

const EXPANSIONS: Record<string, string> = { "æ": "ae", "œ": "oe", "ß": "ss", "ð": "d", "þ": "th", "ø": "o", "ł": "l" };
const FOLDINGS: Record<string, string> = {
  "à": "a", "á": "a", "â": "a", "ã": "a", "ä": "a", "å": "a", "ç": "c",
  "è": "e", "é": "e", "ê": "e", "ë": "e", "ì": "i", "í": "i", "î": "i", "ï": "i",
  "ñ": "n", "ò": "o", "ó": "o", "ô": "o", "õ": "o", "ö": "o",
  "ù": "u", "ú": "u", "û": "u", "ü": "u", "ý": "y", "ÿ": "y",
};

/**
 * Minuscules, marques diacritiques combinantes retirées, ligatures dépliées,
 * lettres accentuées repliées, blancs (et `%`, `_`) réduits à un espace.
 */
export function normalizeText(input: string): string {
  let out = "";
  let pendingSpace = false;
  let wroteSomething = false;
  for (const ch of (input || "").toLowerCase()) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 0x300 && code <= 0x36f) continue;
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "%" || ch === "_") {
      pendingSpace = wroteSomething;
      continue;
    }
    if (pendingSpace) {
      out += " ";
      pendingSpace = false;
    }
    out += EXPANSIONS[ch] ?? FOLDINGS[ch] ?? ch;
    wroteSomething = true;
  }
  return out;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Le mot doit apparaître ENTIER : « aube » ne valide pas « aubergine ». */
export function textContainsWord(text: string, word: string): boolean {
  const haystack = normalizeText(text);
  const needle = normalizeText(word);
  if (!needle || !haystack) return false;
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(needle)}([^a-z0-9]|$)`).test(haystack);
}

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/**
 * État du jeu (`computeMysteryStatus`). Notes vivantes uniquement (comme
 * `queryNotes` : hors corbeille et hors archives). La série remonte depuis
 * aujourd'hui, ou depuis hier si le mot du jour n'est pas encore employé :
 * une série ne doit pas paraître rompue avant la fin de la journée.
 */
export function computeMysteryStatus(words: MysteryWord[], notes: MysteryNoteInput[], now: Date = new Date()): MysteryWordStatus | null {
  const word = wordForDay(words, now);
  if (!word) return null;

  const textsByDay = new Map<string, string[]>();
  for (const n of notes) {
    if (n.deletedAt || n.isArchived) continue;
    const d = new Date(n.createdAt);
    if (isNaN(d.getTime())) continue;
    const k = keyOf(d);
    const list = textsByDay.get(k) ?? [];
    list.push(`${n.title} ${n.content}`);
    textsByDay.set(k, list);
  }

  const usedOn = (day: Date, w: MysteryWord) => (textsByDay.get(keyOf(day)) ?? []).some((t) => textContainsWord(t, w.word));

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const isUsed = usedOn(today, word);
  let streak = 0;
  const cursor = new Date(today);
  if (!isUsed) cursor.setDate(cursor.getDate() - 1);
  // Garde-fou : une série ne peut pas dépasser le nombre de jours écrits.
  for (let guard = 0; guard <= textsByDay.size; guard += 1) {
    const dayWord = keyOf(cursor) === keyOf(today) ? word : wordForDay(words, cursor);
    if (!dayWord || !usedOn(cursor, dayWord)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { word, isUsed, streak };
}
