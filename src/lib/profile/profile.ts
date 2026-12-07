/**
 * Profil : table `profiles` (contrat commun §6), métadonnées auth en secours.
 *
 * Le mobile écrit d'abord les métadonnées auth puis recopie dans `profiles`
 * (AuthService.updateProfile + _syncProfileTable) ; il relit son profil dans
 * les métadonnées. Le web lit `profiles` en priorité et, à l'enregistrement,
 * écrit les deux : le mobile voit donc immédiatement les changements faits ici.
 */
import type { SupabaseClient, User } from "@supabase/supabase-js";

export interface ProfileData {
  firstName: string;
  lastName: string;
  displayName: string;
  avatarUrl: string;
  /** ISO `yyyy-MM-dd`, ou chaîne vide. */
  dateOfBirth: string;
  height: string;
  roots: string;
  truth: string;
  refuge: string;
  guiltyPleasures: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export const EMPTY_PROFILE: ProfileData = {
  firstName: "",
  lastName: "",
  displayName: "",
  avatarUrl: "",
  dateOfBirth: "",
  height: "",
  roots: "",
  truth: "",
  refuge: "",
  guiltyPleasures: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  country: "",
};

/** Colonnes que le mobile synchronise (présentes en production). */
const MOBILE_COLUMNS = [
  "first_name",
  "last_name",
  "avatar_url",
  "date_of_birth",
  "height",
  "roots",
  "truth",
  "refuge",
  "guilty_pleasures",
] as const;

type ProfileRow = Partial<Record<string, string | null>>;

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Le profil tel que le décrivent les métadonnées auth (OAuth compris). */
export function profileFromMetadata(user: User): ProfileData {
  const m = (user.user_metadata ?? {}) as Record<string, unknown>;
  let firstName = str(m.first_name) || str(m.given_name);
  let lastName = str(m.last_name) || str(m.family_name);
  const fullName = str(m.full_name) || str(m.name);
  if (!firstName && !lastName && fullName) {
    const parts = fullName.split(/\s+/);
    firstName = parts[0] ?? "";
    lastName = parts.slice(1).join(" ");
  }
  return {
    firstName,
    lastName,
    displayName: str(m.display_name) || fullName || [firstName, lastName].filter(Boolean).join(" "),
    avatarUrl: str(m.avatar_url) || str(m.picture),
    dateOfBirth: str(m.date_of_birth).slice(0, 10),
    height: str(m.height),
    roots: str(m.roots),
    truth: str(m.truth),
    refuge: str(m.refuge),
    guiltyPleasures: str(m.guilty_pleasures),
    phone: str(m.phone),
    address: str(m.address),
    city: str(m.city),
    postalCode: str(m.postal_code),
    country: str(m.country),
  };
}

function profileFromRow(row: ProfileRow, fallback: ProfileData): ProfileData {
  const pick = (column: string, fb: string) => str(row[column]) || fb;
  return {
    firstName: pick("first_name", fallback.firstName),
    lastName: pick("last_name", fallback.lastName),
    displayName: pick("display_name", fallback.displayName),
    avatarUrl: pick("avatar_url", fallback.avatarUrl),
    dateOfBirth: (str(row.date_of_birth) || fallback.dateOfBirth).slice(0, 10),
    height: pick("height", fallback.height),
    roots: pick("roots", fallback.roots),
    truth: pick("truth", fallback.truth),
    refuge: pick("refuge", fallback.refuge),
    guiltyPleasures: pick("guilty_pleasures", fallback.guiltyPleasures),
    phone: pick("phone", fallback.phone),
    address: pick("address", fallback.address),
    city: pick("city", fallback.city),
    postalCode: pick("postal_code", fallback.postalCode),
    country: pick("country", fallback.country),
  };
}

/** Lit le profil : la ligne `profiles`, complétée champ par champ par les métadonnées. */
export async function fetchProfile(supabase: SupabaseClient, user: User): Promise<ProfileData> {
  const fallback = profileFromMetadata(user);
  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error || !data) return fallback;
  return profileFromRow(data as ProfileRow, fallback);
}

function nullable(value: string): string | null {
  const v = value.trim();
  return v ? v : null;
}

function isMissingColumn(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "PGRST204" || error.code === "42703" || /column/i.test(error.message ?? "");
}

/**
 * Enregistre le profil : métadonnées auth (lues par le mobile) puis `profiles`.
 * Renvoie l'utilisateur à jour.
 */
export async function saveProfile(supabase: SupabaseClient, user: User, profile: ProfileData): Promise<User> {
  const fullName = profile.displayName.trim() || [profile.firstName, profile.lastName].map((s) => s.trim()).filter(Boolean).join(" ");
  const { data, error } = await supabase.auth.updateUser({
    data: {
      first_name: profile.firstName.trim(),
      last_name: profile.lastName.trim(),
      full_name: fullName,
      display_name: profile.displayName.trim(),
      avatar_url: profile.avatarUrl.trim(),
      date_of_birth: profile.dateOfBirth.trim(),
      height: profile.height.trim(),
      roots: profile.roots.trim(),
      truth: profile.truth.trim(),
      refuge: profile.refuge.trim(),
      guilty_pleasures: profile.guiltyPleasures.trim(),
      phone: profile.phone.trim(),
      address: profile.address.trim(),
      city: profile.city.trim(),
      postal_code: profile.postalCode.trim(),
      country: profile.country.trim(),
    },
  });
  if (error || !data.user) throw error ?? new Error("Mise à jour impossible");

  const row: Record<string, string | null> = {
    id: user.id,
    first_name: nullable(profile.firstName),
    last_name: nullable(profile.lastName),
    avatar_url: nullable(profile.avatarUrl),
    date_of_birth: nullable(profile.dateOfBirth),
    height: nullable(profile.height),
    roots: nullable(profile.roots),
    truth: nullable(profile.truth),
    refuge: nullable(profile.refuge),
    guilty_pleasures: nullable(profile.guiltyPleasures),
    display_name: nullable(profile.displayName),
    phone: nullable(profile.phone),
    address: nullable(profile.address),
    city: nullable(profile.city),
    postal_code: nullable(profile.postalCode),
    country: nullable(profile.country),
    updated_at: new Date().toISOString(),
  };
  let { error: upsertError } = await supabase.from("profiles").upsert(row, { onConflict: "id" });
  if (isMissingColumn(upsertError)) {
    // Migration de parité pas encore appliquée : on se limite aux colonnes du mobile.
    const reduced: Record<string, string | null> = { id: user.id, updated_at: row.updated_at };
    for (const column of MOBILE_COLUMNS) reduced[column] = row[column];
    ({ error: upsertError } = await supabase.from("profiles").upsert(reduced, { onConflict: "id" }));
  }
  if (upsertError) throw upsertError;
  return data.user;
}

/** Ce que les autres voient (RPC public_profile_cards). */
export interface PublicProfile {
  id: string;
  firstName: string | null;
  avatarUrl: string | null;
  createdAt: string | null;
}

export async function fetchPublicProfile(supabase: SupabaseClient, id: string): Promise<PublicProfile | null> {
  const { data, error } = await supabase.rpc("public_profile_cards", { p_ids: [id] });
  if (error || !Array.isArray(data) || data.length === 0) return null;
  const row = data[0] as { id: string; first_name: string | null; avatar_url: string | null; created_at: string | null };
  return {
    id: row.id,
    firstName: row.first_name?.trim() || null,
    avatarUrl: row.avatar_url ?? null,
    createdAt: row.created_at ?? null,
  };
}
