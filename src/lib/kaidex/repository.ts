/**
 * Accès à `public.kaidex_companions` (migration 20261109080000_web_lot_c).
 *
 * La table mémorise l'animalerie partagée : premier déblocage, note
 * associée, favori. Le déblocage lui-même se calcule depuis les notes
 * (`unlock.ts`). Si la table n'existe pas encore (migration non appliquée),
 * les lectures renvoient une liste vide et l'animalerie reste calculée.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { KaidexCompanionRow } from "./unlock";

interface CompanionDbRow {
  slug: string;
  unlocked_at: string | null;
  note_id: string | null;
  is_favorite: boolean | null;
}

const COLUMNS = "slug,unlocked_at,note_id,is_favorite";

function fromDb(r: CompanionDbRow): KaidexCompanionRow {
  return { slug: r.slug, unlockedAt: r.unlocked_at, noteId: r.note_id, isFavorite: r.is_favorite === true };
}

export async function fetchCompanions(supabase: SupabaseClient, ownerId: string): Promise<KaidexCompanionRow[]> {
  const { data, error } = await supabase.from("kaidex_companions").select(COLUMNS).eq("owner_id", ownerId);
  if (error) throw error;
  return ((data ?? []) as CompanionDbRow[]).map(fromDb);
}

/**
 * Upsert partiel : seules les colonnes fournies sont écrites. Le trigger
 * serveur garde le plus ancien `unlocked_at` (un déblocage ne recule pas).
 */
export async function upsertCompanions(
  supabase: SupabaseClient,
  ownerId: string,
  rows: { slug: string; unlocked_at?: string; note_id?: string | null; is_favorite?: boolean }[]
): Promise<KaidexCompanionRow[]> {
  if (rows.length === 0) return [];
  const { data, error } = await supabase
    .from("kaidex_companions")
    .upsert(
      rows.map((r) => ({ owner_id: ownerId, ...r })),
      { onConflict: "owner_id,slug" }
    )
    .select(COLUMNS);
  if (error) throw error;
  return ((data ?? []) as CompanionDbRow[]).map(fromDb);
}
