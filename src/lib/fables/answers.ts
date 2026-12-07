import type { SupabaseClient } from "@supabase/supabase-js";
import type { FableAnswer } from "@/lib/fables/types";
import { fetchPublicProfiles } from "@/lib/shared/public-profiles";

/**
 * Réponses des lecteurs à la question d'un auteur (fable_answers), comme
 * fables_repository.dart : une réponse par personne et par fable.
 */

const READER_FALLBACK = "Un lecteur";

interface FableAnswerRow {
  id: string;
  fable_id: string;
  author_id: string;
  content: string;
  created_at: string;
}

export async function fetchFableAnswers(
  supabase: SupabaseClient,
  fableId: string,
  currentUserId: string | null
): Promise<FableAnswer[]> {
  const { data, error } = await supabase
    .from("fable_answers")
    .select("id, fable_id, author_id, content, created_at")
    .eq("fable_id", fableId)
    .order("created_at", { ascending: false });

  if (error) {
    // Serveur en retard d'une migration : la fable reste lisible sans fil.
    if (error.code === "42P01") return [];
    throw error;
  }

  const rows = (data ?? []) as FableAnswerRow[];
  const profiles = await fetchPublicProfiles(
    supabase,
    rows.map((r) => r.author_id)
  );

  return rows.map((r) => ({
    ...r,
    authorName: profiles.get(r.author_id)?.firstName || READER_FALLBACK,
    isMine: r.author_id === currentUserId,
  }));
}

/** Répond à la question, ou remplace sa réponse précédente. */
export async function upsertFableAnswer(
  supabase: SupabaseClient,
  fableId: string,
  userId: string,
  content: string
): Promise<void> {
  const { error } = await supabase
    .from("fable_answers")
    .upsert(
      { fable_id: fableId, author_id: userId, content: content.trim() },
      { onConflict: "fable_id,author_id" }
    );
  if (error) throw error;
}

export async function deleteFableAnswer(
  supabase: SupabaseClient,
  answerId: string
): Promise<void> {
  const { error } = await supabase.from("fable_answers").delete().eq("id", answerId);
  if (error) throw error;
}
