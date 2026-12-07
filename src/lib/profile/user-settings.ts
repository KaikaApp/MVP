/**
 * Réglages synchronisés avec le mobile : `user_settings.settings` (jsonb).
 *
 * Même liste blanche que settings_sync_service.dart ; toute autre clé reste
 * sur l'appareil. Le mobile pousse son état complet (dernier écrivain gagne) :
 * le web fusionne donc ses changements dans la ligne existante pour ne pas
 * effacer les réglages qu'il ne connaît pas (papier, ambiance…).
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export type SyncedSettings = Partial<{
  /** Index de ThemeMode côté Flutter : 0 système, 1 clair, 2 sombre. */
  app_theme_mode: number;
  atelier_paper_theme: string;
  ambiance_selected_id: string;
  ambiance_volume: number;
  ambiance_autoplay_editor: boolean;
  notif_reminders_enabled: boolean;
  notif_reminder_hour: number;
  notif_reminder_minute: number;
}>;

type Validator = (v: unknown) => boolean;

const isInt = (min: number, max: number): Validator => (v) => typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;

const WHITELIST: Record<keyof SyncedSettings, Validator> = {
  app_theme_mode: isInt(0, 2),
  atelier_paper_theme: (v) => typeof v === "string",
  ambiance_selected_id: (v) => typeof v === "string",
  ambiance_volume: (v) => typeof v === "number" && v >= 0 && v <= 1,
  ambiance_autoplay_editor: (v) => typeof v === "boolean",
  notif_reminders_enabled: (v) => typeof v === "boolean",
  notif_reminder_hour: isInt(0, 23),
  notif_reminder_minute: isInt(0, 59),
};

/** Ne garde que les clés connues, aux valeurs valides. */
export function sanitizeSettings(raw: unknown): SyncedSettings {
  const out: Record<string, unknown> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [key, valid] of Object.entries(WHITELIST)) {
    const value = (raw as Record<string, unknown>)[key];
    if (value !== undefined && value !== null && valid(value)) out[key] = value;
  }
  return out as SyncedSettings;
}

export async function fetchUserSettings(supabase: SupabaseClient, ownerId: string): Promise<SyncedSettings | null> {
  const { data, error } = await supabase
    .from("user_settings")
    .select("settings")
    .eq("owner_id", ownerId)
    .maybeSingle();
  if (error || !data) return null;
  return sanitizeSettings((data as { settings: unknown }).settings);
}

/** Fusionne `patch` dans la ligne distante et l'horodate (le mobile tranche sur `updated_at`). */
export async function patchUserSettings(
  supabase: SupabaseClient,
  ownerId: string,
  patch: SyncedSettings
): Promise<SyncedSettings> {
  const current = (await fetchUserSettings(supabase, ownerId)) ?? {};
  const next = sanitizeSettings({ ...current, ...patch });
  const { error } = await supabase
    .from("user_settings")
    .upsert({ owner_id: ownerId, settings: next, updated_at: new Date().toISOString() }, { onConflict: "owner_id" });
  if (error) throw error;
  return next;
}

export type ThemePrefValue = "system" | "light" | "dark";

export function themePrefToIndex(pref: ThemePrefValue): number {
  return pref === "light" ? 1 : pref === "dark" ? 2 : 0;
}

export function themeIndexToPref(index: number | undefined): ThemePrefValue | null {
  if (index === 0) return "system";
  if (index === 1) return "light";
  if (index === 2) return "dark";
  return null;
}

/** Événement émis par le sélecteur de thème (components/landing/m3/theme.tsx). */
export const THEME_CHANGE_EVENT = "kaika-theme-change";
