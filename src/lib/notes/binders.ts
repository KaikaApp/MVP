/**
 * Classeurs au format commun web / mobile (table `public.binders`).
 *
 * Un classeur racine a `parent_id = null` ; ses « chapitres » (anciens
 * `binder_folders` du web) sont des classeurs enfants (`parent_id` = parent).
 * La suppression est logique (`deleted_at`), comme sur le mobile.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export interface BinderRow {
  id: string;
  owner_id: string | null;
  user_id?: string | null;
  name: string;
  description?: string | null;
  icon?: string | null;
  icon_image?: string | null;
  color?: string | null;
  cover_image?: string | null;
  slug?: string | null;
  category?: string | null;
  parent_id: string | null;
  order_index: number | null;
  deleted_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

/* ------------------------------------------------------------------ */
/* Icônes et couleurs : passerelle avec les formats du mobile          */
/* ------------------------------------------------------------------ */

/**
 * Le mobile enregistre une clé d'icône Material (`favorite`, `work`…), le web
 * un emoji. On affiche l'emoji équivalent, et on écrit la clé mobile quand
 * l'emoji choisi en a une (le mobile l'affiche alors correctement).
 */
export const MOBILE_ICON_EMOJIS: Record<string, string> = {
  favorite: "❤️",
  work: "💼",
  health: "🩺",
  lightbulb: "💡",
  flight: "✈️",
  person: "👤",
  star: "⭐",
  book: "📚",
  music: "🎵",
  palette: "🎨",
  nature: "🌿",
  home: "🏠",
  school: "🎓",
  sports: "⚽",
  coffee: "☕",
  pets: "🐾",
};

const EMOJI_TO_MOBILE_ICON: Record<string, string> = Object.fromEntries(
  Object.entries(MOBILE_ICON_EMOJIS).map(([key, emoji]) => [emoji, key])
);

/** Emoji à afficher pour l'icône stockée (clé mobile ou emoji web). */
export function binderIconEmoji(icon: string | null | undefined): string | undefined {
  if (!icon) return undefined;
  if (MOBILE_ICON_EMOJIS[icon]) return MOBILE_ICON_EMOJIS[icon];
  // Une clé mobile inconnue (lettres seules) : icône dossier par défaut.
  if (/^[a-z_]+$/.test(icon)) return "📁";
  return icon;
}

/** Valeur à enregistrer pour un emoji choisi sur le web. */
export function binderIconToStored(emoji: string | null | undefined): string | null {
  if (!emoji) return null;
  return EMOJI_TO_MOBILE_ICON[emoji] ?? emoji;
}

/**
 * Le mobile enregistre des couleurs `#RRGGBB`, le web historique des noms de
 * teinte (`lavender`…). On écrit désormais l'hexadécimal (lisible par les
 * deux) et on ramène toute valeur à une teinte M3 pour l'affichage.
 */
export const WEB_TONE_HEX: Record<string, string> = {
  lavender: "#BFA3E6",
  peach: "#FFE0D5",
  mint: "#88C9A0",
  slate: "#B38B94",
};

const HEX_TO_TONE: Record<string, string> = {
  "#BFA3E6": "lavender",
  "#C4B1E8": "lavender",
  "#FFE0D5": "peach",
  "#FFE5B4": "peach",
  "#FFD6E0": "peach",
  "#E8CF9A": "peach",
  "#D4B06C": "peach",
  "#88C9A0": "mint",
  "#B4E5D4": "mint",
  "#B38B94": "slate",
};

export function binderToneKey(color: string | null | undefined): string {
  if (!color) return "lavender";
  if (WEB_TONE_HEX[color]) return color;
  return HEX_TO_TONE[color.toUpperCase()] ?? "lavender";
}

export function binderToneToStored(tone: string | null | undefined): string | null {
  if (!tone) return null;
  return WEB_TONE_HEX[tone] ?? tone;
}

/* ------------------------------------------------------------------ */
/* Arborescence                                                        */
/* ------------------------------------------------------------------ */

/** Classeur racine d'un classeur (protégé contre les cycles). */
export function rootBinderId(id: string | null | undefined, byId: Map<string, BinderRow>): string | null {
  if (!id) return null;
  let current = byId.get(id);
  if (!current) return null;
  const seen = new Set<string>();
  while (current.parent_id && !seen.has(current.id)) {
    seen.add(current.id);
    const parent = byId.get(current.parent_id);
    if (!parent) break;
    current = parent;
  }
  return current.id;
}

/** Tous les descendants d'un classeur (sans lui-même). */
export function descendantIds(id: string, rows: BinderRow[]): string[] {
  const children = new Map<string, string[]>();
  for (const r of rows) {
    if (!r.parent_id) continue;
    const list = children.get(r.parent_id) ?? [];
    list.push(r.id);
    children.set(r.parent_id, list);
  }
  const out: string[] = [];
  const stack = [...(children.get(id) ?? [])];
  const seen = new Set<string>([id]);
  while (stack.length) {
    const next = stack.pop() as string;
    if (seen.has(next)) continue;
    seen.add(next);
    out.push(next);
    stack.push(...(children.get(next) ?? []));
  }
  return out;
}

export interface BinderOption {
  id: string;
  /** « Racine › Chapitre » */
  label: string;
  depth: number;
  icon?: string;
}

/** Liste à plat, triée, pour les sélecteurs « Ranger dans un classeur ». */
export function binderOptions(rows: BinderRow[]): BinderOption[] {
  const alive = rows.filter((r) => !r.deleted_at);
  const ids = new Set(alive.map((r) => r.id));
  const children = new Map<string | null, BinderRow[]>();
  for (const r of alive) {
    const parent = r.parent_id && ids.has(r.parent_id) ? r.parent_id : null;
    const list = children.get(parent) ?? [];
    list.push(r);
    children.set(parent, list);
  }
  const sortRows = (list: BinderRow[]) =>
    list.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0) || a.name.localeCompare(b.name, "fr"));
  const out: BinderOption[] = [];
  const visit = (parent: string | null, prefix: string, depth: number, guard: Set<string>) => {
    for (const r of sortRows(children.get(parent) ?? [])) {
      if (guard.has(r.id)) continue;
      const label = prefix ? `${prefix} › ${r.name}` : r.name;
      out.push({ id: r.id, label, depth, icon: binderIconEmoji(r.icon) });
      visit(r.id, label, depth + 1, new Set(guard).add(r.id));
    }
  };
  visit(null, "", 0, new Set());
  return out;
}

/** Classeurs vivants de la personne (racines et chapitres). */
export async function fetchBinderRows(supabase: SupabaseClient, ownerId: string): Promise<BinderRow[]> {
  const { data, error } = await supabase
    .from("binders")
    .select("*")
    .eq("owner_id", ownerId)
    .is("deleted_at", null)
    .order("order_index", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as BinderRow[];
}
