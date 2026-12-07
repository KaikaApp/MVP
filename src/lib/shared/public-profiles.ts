import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Cartes publiques des autres utilisateurs via la RPC public_profile_cards
 * (la RLS de user_profiles ne laisse lire que son propre profil).
 */
export interface PublicProfileCard {
  id: string;
  firstName: string | null;
  avatarUrl: string | null;
}

interface PublicProfileRow {
  id: string;
  first_name: string | null;
  avatar_url: string | null;
}

export async function fetchPublicProfiles(
  supabase: SupabaseClient,
  ids: Array<string | null | undefined>
): Promise<Map<string, PublicProfileCard>> {
  const unique = Array.from(
    new Set(ids.filter((id): id is string => typeof id === "string" && id.length > 0))
  );
  const result = new Map<string, PublicProfileCard>();
  if (unique.length === 0) return result;

  const { data, error } = await supabase.rpc("public_profile_cards", {
    p_ids: unique,
  });
  if (error || !Array.isArray(data)) return result;

  for (const row of data as PublicProfileRow[]) {
    result.set(row.id, {
      id: row.id,
      firstName: row.first_name?.trim() || null,
      avatarUrl: row.avatar_url ?? null,
    });
  }
  return result;
}

/** Prénom affichable, ou le repli fourni. */
export function displayFirstName(
  profiles: Map<string, PublicProfileCard>,
  id: string | null | undefined,
  fallback: string
): string {
  if (!id) return fallback;
  return profiles.get(id)?.firstName || fallback;
}
