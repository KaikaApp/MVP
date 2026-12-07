"use client";

/**
 * Préférences d'ambiance partagées avec le mobile (`user_settings`) :
 * `ambiance_selected_id`, `ambiance_volume`, `ambiance_autoplay_editor`.
 */
import { useCallback } from "react";
import { useUserSettings, useUserSettingsStore } from "@/lib/stores/user-settings";
import { DEFAULT_AMBIANCE_AUTOPLAY, DEFAULT_AMBIANCE_VOLUME, findAmbiance } from "./catalog";
import { useAmbiancePlayer } from "./player";

let volumeTimer: ReturnType<typeof setTimeout> | null = null;

/** Enregistre le volume après une courte pause (un curseur émet en rafale). */
export function persistAmbianceVolume(volume: number) {
  if (volumeTimer) clearTimeout(volumeTimer);
  volumeTimer = setTimeout(() => {
    volumeTimer = null;
    void useUserSettingsStore.getState().patch({ ambiance_volume: Math.round(volume * 100) / 100 });
  }, 500);
}

export function useAmbiancePrefs() {
  const { settings, loaded, patch } = useUserSettings();
  const selectedId = findAmbiance(settings.ambiance_selected_id)?.id ?? null;
  const volume = typeof settings.ambiance_volume === "number" ? settings.ambiance_volume : DEFAULT_AMBIANCE_VOLUME;
  const autoplay = typeof settings.ambiance_autoplay_editor === "boolean" ? settings.ambiance_autoplay_editor : DEFAULT_AMBIANCE_AUTOPLAY;

  const setSelected = useCallback((id: string) => patch({ ambiance_selected_id: id }), [patch]);
  const setAutoplay = useCallback((value: boolean) => patch({ ambiance_autoplay_editor: value }), [patch]);
  const setVolume = useCallback((value: number) => {
    useAmbiancePlayer.getState().setVolume(value);
    useUserSettingsStore.setState((s) => ({ settings: { ...s.settings, ambiance_volume: value } }));
    persistAmbianceVolume(value);
  }, []);

  return { loaded, selectedId, volume, autoplay, setSelected, setAutoplay, setVolume };
}
