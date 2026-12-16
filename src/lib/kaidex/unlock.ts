/**
 * Logique de l'animalerie (Kaidex), portée fidèlement du mobile :
 *
 *   - Kaika/lib/features/kaidex/data/kaidex_json.dart        (lecture du catalogue)
 *   - Kaika/lib/features/kaidex/data/kaidex_stats_from_notes.dart (stats, règles)
 *   - Kaika/lib/features/kaidex/data/kaidex_totem.dart       (totem dérivé)
 *   - NoteMood.kaidexAffinities (note_editor_models.dart)    (humeur → affinités)
 *
 * Module PUR : aucune dépendance d'exécution (seulement des `import type`),
 * pour être vérifié par `npm test` (Node, sans bundler). Ne pas y importer
 * de module applicatif.
 */

/* ------------------------------------------------------------------ */
/* Types du catalogue                                                  */
/* ------------------------------------------------------------------ */

export type KaidexRarity = "common" | "rare" | "epic" | "legendary";

export type KaidexMilestone = "first_note" | "first_week" | "first_month" | "first_year" | "hundred_notes";

export type KaidexRuleType = "notes_count" | "daily_streak" | "specific_emotion" | "emotion_streak" | "milestone";

/** Une règle de découverte ; une seule suffit pour débloquer (comme le mobile). */
export interface KaidexRule {
  type: KaidexRuleType;
  threshold: number;
  emotion?: string;
  milestone?: KaidexMilestone;
}

/** Définition d'une créature (fichier `kaidex_animals.json`). */
export interface KaidexAnimalDef {
  name: string;
  slug: string;
  rarity: KaidexRarity;
  symbolism: string;
  story: string;
  /** Affinité émotionnelle (`hope`, `peace`…), sert au totem. */
  emotionAffinity: string;
  rules: KaidexRule[];
  emoji: string;
  /**
   * Réservée à Kaika+. Ne change rien au déblocage : le mérite s'enregistre
   * pour tout le monde, c'est l'affichage qui garde la créature close sans
   * abonnement (même règle que le mobile).
   */
  premium: boolean;
  /**
   * Affichée dans l'animalerie. `"available": false` dans le JSON masque une
   * créature sans portrait (même règle que le mobile) ; son mérite reste
   * enregistré et exporté.
   */
  available: boolean;
}

/** Émotion d'une note, déjà normalisée (clé du contrat). */
export type KaidexNoteEmotion = "good" | "neutral" | "sad" | "stressed" | "inspired";

/** Ce dont la logique a besoin d'une note. */
export interface KaidexNoteInput {
  createdAt: string;
  emotion: KaidexNoteEmotion | null;
  deletedAt: string | null;
  isArchived: boolean;
}

export interface KaidexUserStats {
  totalNotes: number;
  currentStreak: number;
  /** Indexé sur les affinités (`joy`, `hope`…), pas sur les humeurs. */
  emotionCounts: Record<string, number>;
  firstNoteAt: Date | null;
}

/* ------------------------------------------------------------------ */
/* Lecture du catalogue                                                */
/* ------------------------------------------------------------------ */

const RARITIES: KaidexRarity[] = ["common", "rare", "epic", "legendary"];
const RULE_TYPES: KaidexRuleType[] = ["notes_count", "daily_streak", "specific_emotion", "emotion_streak", "milestone"];
const MILESTONES: KaidexMilestone[] = ["first_note", "first_week", "first_month", "first_year", "hundred_notes"];

/** Parse le JSON du catalogue avec les mêmes replis que `KaidexCatalog._parseAnimal`. */
export function parseKaidexCatalog(raw: unknown): KaidexAnimalDef[] {
  if (!Array.isArray(raw)) return [];
  const out: KaidexAnimalDef[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const m = entry as Record<string, unknown>;
    if (typeof m.slug !== "string" || typeof m.name !== "string") continue;
    const rarity = RARITIES.includes(m.rarity as KaidexRarity) ? (m.rarity as KaidexRarity) : "common";
    const rules: KaidexRule[] = Array.isArray(m.discovery_rules)
      ? (m.discovery_rules as unknown[]).flatMap((r) => {
          if (!r || typeof r !== "object") return [];
          const rr = r as Record<string, unknown>;
          // Type inconnu → notes_count (repli du mobile).
          const type = RULE_TYPES.includes(rr.type as KaidexRuleType) ? (rr.type as KaidexRuleType) : "notes_count";
          const rule: KaidexRule = {
            type,
            threshold: typeof rr.threshold === "number" ? Math.trunc(rr.threshold) : 1,
          };
          if (typeof rr.emotion === "string") rule.emotion = rr.emotion;
          if (MILESTONES.includes(rr.milestone as KaidexMilestone)) rule.milestone = rr.milestone as KaidexMilestone;
          return [rule];
        })
      : [];
    out.push({
      name: m.name,
      slug: m.slug,
      rarity,
      symbolism: typeof m.symbolism === "string" ? m.symbolism : "",
      story: typeof m.story === "string" ? m.story : "",
      emotionAffinity: typeof m.emotion_affinity === "string" ? m.emotion_affinity : "",
      rules,
      emoji: typeof m.emoji === "string" && m.emoji ? m.emoji : "🐾",
      premium: m.premium === true,
      available: m.available !== false,
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Humeurs → affinités                                                 */
/* ------------------------------------------------------------------ */

/** Projection `NoteMood.kaidexAffinities` du mobile. */
export const EMOTION_AFFINITIES: Record<KaidexNoteEmotion, string[]> = {
  good: ["joy", "hope", "playfulness"],
  neutral: ["peace", "wisdom"],
  sad: ["resilience", "transformation"],
  stressed: ["courage", "resilience"],
  inspired: ["creativity", "curiosity", "love", "mystery"],
};

/* ------------------------------------------------------------------ */
/* Jours locaux                                                        */
/* ------------------------------------------------------------------ */

const pad = (n: number) => String(n).padStart(2, "0");

function localDayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function prevDayKey(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return localDayKey(new Date(y, m - 1, d - 1));
}

/* ------------------------------------------------------------------ */
/* Statistiques                                                        */
/* ------------------------------------------------------------------ */

/**
 * Notes prises en compte : celles que `getAllNotes` du mobile renvoie,
 * c'est-à-dire hors corbeille ET hors archives.
 */
export function kaidexCountedNotes<T extends KaidexNoteInput>(notes: T[]): T[] {
  return notes.filter((n) => !n.deletedAt && !n.isArchived);
}

/** `kaidexUserStatsFromNotes` du mobile. */
export function kaidexStatsFromNotes(allNotes: KaidexNoteInput[], now: Date = new Date()): KaidexUserStats {
  const notes = kaidexCountedNotes(allNotes);
  const emotionCounts: Record<string, number> = {};
  let first: Date | null = null;
  const days = new Set<string>();

  for (const n of notes) {
    const created = new Date(n.createdAt);
    if (isNaN(created.getTime())) continue;
    if (!first || created < first) first = created;
    days.add(localDayKey(created));
    if (n.emotion) {
      for (const affinity of EMOTION_AFFINITIES[n.emotion] ?? []) {
        emotionCounts[affinity] = (emotionCounts[affinity] ?? 0) + 1;
      }
    }
  }

  // Série : jours consécutifs avec au moins une note, en partant d'AUJOURD'HUI
  // (contrairement à l'accueil, le mobile ne repart pas d'hier).
  let streak = 0;
  let check = localDayKey(now);
  while (days.has(check)) {
    streak += 1;
    check = prevDayKey(check);
  }

  return { totalNotes: notes.length, currentStreak: streak, emotionCounts, firstNoteAt: first };
}

/* ------------------------------------------------------------------ */
/* Règles                                                              */
/* ------------------------------------------------------------------ */

function daysSinceFirst(first: Date, now: Date): number {
  const start = new Date(first.getFullYear(), first.getMonth(), first.getDate());
  // `DateTime.difference(...).inDays` : jours pleins, tronqués.
  return Math.trunc((now.getTime() - start.getTime()) / 86_400_000);
}

export function milestoneSatisfied(milestone: KaidexMilestone, s: KaidexUserStats, now: Date = new Date()): boolean {
  switch (milestone) {
    case "first_note":
      return s.totalNotes > 0;
    case "hundred_notes":
      return s.totalNotes >= 100;
    case "first_week":
    case "first_month":
    case "first_year": {
      if (!s.firstNoteAt) return false;
      const days = daysSinceFirst(s.firstNoteAt, now);
      if (milestone === "first_week") return days >= 7;
      if (milestone === "first_month") return days >= 30;
      return days >= 365;
    }
    default:
      return false;
  }
}

export function ruleSatisfied(rule: KaidexRule, s: KaidexUserStats, now: Date = new Date()): boolean {
  switch (rule.type) {
    case "notes_count":
      return s.totalNotes >= rule.threshold;
    case "daily_streak":
      return s.currentStreak >= rule.threshold;
    case "specific_emotion":
      return !!rule.emotion && (s.emotionCounts[rule.emotion] ?? 0) >= rule.threshold;
    case "emotion_streak":
      // Non géré par le mobile : jamais satisfaite.
      return false;
    case "milestone":
      return !!rule.milestone && milestoneSatisfied(rule.milestone, s, now);
    default:
      return false;
  }
}

/** Au moins une règle satisfaite (`isAnimalUnlockedByRules`). */
export function isUnlockedByRules(animal: KaidexAnimalDef, s: KaidexUserStats, now: Date = new Date()): boolean {
  return animal.rules.some((r) => ruleSatisfied(r, s, now));
}

/** Avancement d'une règle (0..1) et libellé, pour la fiche d'une créature à éclore. */
export function ruleProgress(rule: KaidexRule, s: KaidexUserStats, now: Date = new Date()): { value: number; label: string } {
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  switch (rule.type) {
    case "notes_count":
      return {
        value: clamp(s.totalNotes / Math.max(1, rule.threshold)),
        label: `${Math.min(s.totalNotes, rule.threshold)} / ${rule.threshold} note${rule.threshold > 1 ? "s" : ""}`,
      };
    case "daily_streak":
      return {
        value: clamp(s.currentStreak / Math.max(1, rule.threshold)),
        label: `${Math.min(s.currentStreak, rule.threshold)} / ${rule.threshold} jours d'affilée`,
      };
    case "specific_emotion": {
      const count = rule.emotion ? s.emotionCounts[rule.emotion] ?? 0 : 0;
      return {
        value: clamp(count / Math.max(1, rule.threshold)),
        label: `${Math.min(count, rule.threshold)} / ${rule.threshold} notes dans cette humeur`,
      };
    }
    case "milestone": {
      if (rule.milestone === "hundred_notes") {
        return { value: clamp(s.totalNotes / 100), label: `${Math.min(s.totalNotes, 100)} / 100 notes` };
      }
      if (rule.milestone === "first_note") {
        return { value: s.totalNotes > 0 ? 1 : 0, label: s.totalNotes > 0 ? "Première note écrite" : "Écrire une première note" };
      }
      const target = rule.milestone === "first_week" ? 7 : rule.milestone === "first_month" ? 30 : 365;
      const days = s.firstNoteAt ? daysSinceFirst(s.firstNoteAt, now) : 0;
      return { value: clamp(days / target), label: `${Math.min(days, target)} / ${target} jours depuis la première note` };
    }
    default:
      return { value: 0, label: "" };
  }
}

/* ------------------------------------------------------------------ */
/* État de la collection                                               */
/* ------------------------------------------------------------------ */

/** Ligne mémorisée (`public.kaidex_companions`). */
export interface KaidexCompanionRow {
  slug: string;
  unlockedAt: string | null;
  noteId: string | null;
  isFavorite: boolean;
}

export interface KaidexCreatureState {
  animal: KaidexAnimalDef;
  /** Mérite acquis : règle satisfaite maintenant, ou déblocage déjà mémorisé. */
  unlocked: boolean;
  /** Créature Kaika+ que l'absence d'abonnement garde close. */
  premiumLocked: boolean;
  /** Visible en clair : débloquée et non verrouillée par l'abonnement. */
  revealed: boolean;
  unlockedAt: string | null;
  noteId: string | null;
  isFavorite: boolean;
  /** Débloquée par les règles mais pas encore mémorisée (nouvelle découverte). */
  isNew: boolean;
}

/**
 * Combine règles et mémoire : un pin débloqué le reste (comme `syncKaidex`,
 * qui ne repasse jamais `unlocked` à faux).
 */
export function buildCollection(
  animals: KaidexAnimalDef[],
  stats: KaidexUserStats,
  stored: KaidexCompanionRow[],
  opts: { isPremium: boolean; now?: Date }
): KaidexCreatureState[] {
  const bySlug = new Map(stored.map((r) => [r.slug, r]));
  const now = opts.now ?? new Date();
  return animals.map((animal) => {
    const row = bySlug.get(animal.slug);
    const byRules = isUnlockedByRules(animal, stats, now);
    const remembered = !!row?.unlockedAt;
    const unlocked = byRules || remembered;
    const premiumLocked = animal.premium && !opts.isPremium;
    return {
      animal,
      unlocked,
      premiumLocked,
      revealed: unlocked && !premiumLocked,
      unlockedAt: row?.unlockedAt ?? null,
      noteId: row?.noteId ?? null,
      isFavorite: row?.isFavorite ?? false,
      isNew: byRules && !remembered,
    };
  });
}

/**
 * Progression affichée : le dénominateur écarte les créatures Kaika+ hors
 * abonnement (un total inatteignable transformerait la collection en
 * reproche), comme `_AnimalerieScrollContent`.
 */
export function collectionProgress(items: KaidexCreatureState[]): { unlocked: number; total: number; ratio: number } {
  const countable = items.filter((i) => !i.premiumLocked);
  const unlocked = countable.filter((i) => i.unlocked).length;
  return { unlocked, total: countable.length, ratio: countable.length === 0 ? 0 : unlocked / countable.length };
}

/* ------------------------------------------------------------------ */
/* Totem                                                               */
/* ------------------------------------------------------------------ */

const RARITY_RANK: Record<KaidexRarity, number> = { common: 1, rare: 2, epic: 3, legendary: 4 };

/**
 * `KaidexTotem.resolve` : parmi les créatures débloquées, celle dont
 * l'affinité revient le plus dans les humeurs ; à score égal, la plus rare ;
 * à rareté égale, la première du catalogue. `null` sans créature débloquée.
 * Un choix explicite (`pinnedSlug`) l'emporte s'il désigne une créature
 * débloquée.
 */
export function resolveTotem(input: {
  animals: KaidexAnimalDef[];
  unlockedSlugs: Set<string>;
  emotionCounts: Record<string, number>;
  pinnedSlug?: string | null;
}): KaidexAnimalDef | null {
  const unlocked = input.animals.filter((a) => input.unlockedSlugs.has(a.slug));
  if (unlocked.length === 0) return null;
  if (input.pinnedSlug) {
    const pinned = unlocked.find((a) => a.slug === input.pinnedSlug);
    if (pinned) return pinned;
  }
  let best: KaidexAnimalDef | null = null;
  let bestScore = -1;
  for (const animal of unlocked) {
    const score = input.emotionCounts[animal.emotionAffinity] ?? 0;
    if (score > bestScore || (score === bestScore && best && RARITY_RANK[animal.rarity] > RARITY_RANK[best.rarity])) {
      best = animal;
      bestScore = score;
    }
  }
  return best;
}

/**
 * Totem affichable : une créature Kaika+ restée close ne peut pas devenir le
 * totem (le bandeau montrerait ce que l'abonnement est censé ouvrir).
 */
export function totemFromCollection(items: KaidexCreatureState[], stats: KaidexUserStats): KaidexAnimalDef | null {
  return resolveTotem({
    animals: items.map((i) => i.animal),
    unlockedSlugs: new Set(items.filter((i) => i.revealed).map((i) => i.animal.slug)),
    emotionCounts: stats.emotionCounts,
  });
}

/* ------------------------------------------------------------------ */
/* Export de portabilité                                               */
/* ------------------------------------------------------------------ */

/** Identifiant d'un pin, même forme que `kaidexPinId` du mobile. */
export function kaidexPinId(userId: string, slug: string): string {
  return `kaidex::${userId}::${slug}`;
}

/**
 * Entrées `animalerie` du JSON de portabilité, au format de
 * `DataExportService` (mobile) : id, nom, rarete, debloque, debloque_le,
 * emotion. `note_associee` est un ajout du web (l'association n'existe que
 * dans la table partagée) ; un lecteur du format mobile l'ignore.
 */
export function animalerieExport(userId: string, items: KaidexCreatureState[]) {
  return items.map((i) => ({
    id: kaidexPinId(userId, i.animal.slug),
    nom: i.animal.name,
    rarete: i.animal.rarity,
    debloque: i.unlocked,
    debloque_le: i.unlocked ? i.unlockedAt : null,
    emotion: i.animal.emotionAffinity,
    note_associee: i.noteId,
  }));
}
