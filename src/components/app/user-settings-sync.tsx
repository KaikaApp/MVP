"use client";

/**
 * Synchronise le thème avec `user_settings.app_theme_mode` (partagé avec le
 * mobile). Monté une fois dans le shell, ne rend rien.
 *
 * - À la connexion : la valeur distante, si elle existe, est appliquée.
 * - Ensuite : chaque changement local (événement du sélecteur) est fusionné
 *   dans la ligne distante, sans toucher aux autres réglages.
 */
import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { M3_THEME_STORAGE_KEY, useM3Theme, type ThemePref } from "@/components/m3";
import {
  THEME_CHANGE_EVENT,
  fetchUserSettings,
  patchUserSettings,
  themeIndexToPref,
  themePrefToIndex,
} from "@/lib/profile/user-settings";

function readLocalPref(): ThemePref {
  try {
    const v = localStorage.getItem(M3_THEME_STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

export function UserSettingsSync({ userId }: { userId: string | null }) {
  const { setPref } = useM3Theme();
  const setPrefRef = useRef(setPref);
  /** Dernière valeur connue comme identique au serveur (évite l'écho). */
  const syncedRef = useRef<ThemePref | null>(null);

  useEffect(() => {
    setPrefRef.current = setPref;
  }, [setPref]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const supabase = createClient();
    syncedRef.current = null;

    fetchUserSettings(supabase, userId)
      .then((settings) => {
        if (cancelled) return;
        const remote = themeIndexToPref(settings?.app_theme_mode);
        if (!remote) return;
        syncedRef.current = remote;
        if (remote !== readLocalPref()) setPrefRef.current(remote);
      })
      .catch(() => {
        /* hors ligne : le choix local reste en vigueur */
      });

    const onChange = (e: Event) => {
      const pref = (e as CustomEvent<ThemePref>).detail;
      if (pref !== "system" && pref !== "light" && pref !== "dark") return;
      if (pref === syncedRef.current) return;
      syncedRef.current = pref;
      patchUserSettings(supabase, userId, { app_theme_mode: themePrefToIndex(pref) }).catch(() => {
        syncedRef.current = null;
      });
    };
    window.addEventListener(THEME_CHANGE_EVENT, onChange);
    return () => {
      cancelled = true;
      window.removeEventListener(THEME_CHANGE_EVENT, onChange);
    };
  }, [userId]);

  return null;
}
