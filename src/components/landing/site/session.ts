"use client";

import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { useAuthStore } from "@/lib/stores/auth";

/**
 * État de session pour les pages publiques (landing, pages du footer).
 *
 * Le store d'auth démarre à `user: null`, ce qui ne distingue pas « pas encore
 * vérifié » de « déconnecté ». On appelle donc une fois par chargement de page
 * l'`initialize()` existant du store (même logique que le layout protégé) et
 * l'on expose un statut à trois valeurs : « pending » tant que la vérification
 * n'est pas terminée, ce qui permet d'afficher un placeholder neutre au lieu
 * d'un flash « Connexion → Mon espace ».
 */
export type SessionStatus = "pending" | "signed-in" | "signed-out";

let initStarted = false;
let initDone = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function ensureInit() {
  if (initStarted) return;
  initStarted = true;
  // Session déjà connue (ex. navigation client depuis l'app) : rien à attendre.
  if (useAuthStore.getState().user) {
    initDone = true;
    return;
  }
  Promise.resolve()
    .then(() => useAuthStore.getState().initialize())
    .catch(() => {
      /* Supabase indisponible : on retombe sur l'état déconnecté */
    })
    .finally(() => {
      initDone = true;
      notify();
    });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const unsubscribeStore = useAuthStore.subscribe(listener);
  ensureInit();
  return () => {
    listeners.delete(listener);
    unsubscribeStore();
  };
}

function getSnapshot(): SessionStatus {
  if (useAuthStore.getState().user) return "signed-in";
  return initDone ? "signed-out" : "pending";
}

/** Côté serveur et pendant l'hydratation : toujours « pending » (pas de mismatch). */
function getServerSnapshot(): SessionStatus {
  return "pending";
}

export function useSessionStatus(): SessionStatus {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Libellés dérivés de l'utilisateur, mêmes règles que le shell de l'app. */
export function userDisplay(user: User | null) {
  const meta = user?.user_metadata ?? {};
  const name: string =
    meta.full_name || meta.name || user?.email?.split("@")[0] || "Utilisateur";
  const initial: string = (meta.first_name?.[0] || meta.full_name?.[0] || user?.email?.[0] || "?").toUpperCase();
  const avatarUrl: string | null = meta.avatar_url || null;
  return { name, initial, avatarUrl, email: user?.email ?? "" };
}
