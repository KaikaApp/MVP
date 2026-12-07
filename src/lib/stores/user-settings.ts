"use client";

/**
 * Réglages synchronisés avec le mobile (`user_settings.settings`), en
 * mémoire pour tout le web : papier de l'Atelier, ambiance sonore.
 *
 * Les écritures fusionnent dans la ligne distante (`patchUserSettings`) et
 * sont appliquées localement tout de suite (optimiste).
 */
import { useEffect } from "react";
import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { fetchUserSettings, patchUserSettings, type SyncedSettings } from "@/lib/profile/user-settings";

interface UserSettingsState {
  ownerId: string | null;
  settings: SyncedSettings;
  loaded: boolean;
  load: (force?: boolean) => Promise<void>;
  /** Fusionne et enregistre ; renvoie faux si l'écriture distante échoue. */
  patch: (patch: SyncedSettings) => Promise<boolean>;
}

let inflight: Promise<void> | null = null;

export const useUserSettingsStore = create<UserSettingsState>((set, get) => ({
  ownerId: null,
  settings: {},
  loaded: false,

  load: async (force = false) => {
    if (inflight) return inflight;
    inflight = (async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          set({ ownerId: null, settings: {}, loaded: true });
          return;
        }
        if (!force && get().loaded && get().ownerId === user.id) return;
        const settings = (await fetchUserSettings(supabase, user.id)) ?? {};
        set({ ownerId: user.id, settings, loaded: true });
      } catch {
        set({ loaded: true });
      } finally {
        inflight = null;
      }
    })();
    return inflight;
  },

  patch: async (patch) => {
    if (!get().loaded) await get().load();
    const { ownerId } = get();
    set({ settings: { ...get().settings, ...patch } });
    if (!ownerId) return false;
    try {
      const next = await patchUserSettings(createClient(), ownerId, patch);
      set({ settings: next });
      return true;
    } catch {
      return false;
    }
  },
}));

/** Réglages synchronisés, chargés à la première utilisation. */
export function useUserSettings() {
  const settings = useUserSettingsStore((s) => s.settings);
  const loaded = useUserSettingsStore((s) => s.loaded);
  const load = useUserSettingsStore((s) => s.load);
  const patch = useUserSettingsStore((s) => s.patch);
  useEffect(() => {
    void load();
  }, [load]);
  return { settings, loaded, patch };
}
