"use client";

/**
 * Hook unique du statut Kaika+ pour tout le web (atelier, kaidex, ambiances,
 * récap…). Remplace `check_kaika_plus_status` / `user_subscriptions`, qui ne
 * sont plus la source : on lit `user_entitlements`, comme le mobile.
 *
 * Le résultat est partagé entre composants (un seul aller-retour par session
 * et par compte) ; `refresh()` relit la table.
 */
import { useEffect } from "react";
import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import {
  KAIKA_PLUS_OFFERED,
  isContentUnlocked,
  isEntitlementActive,
  type EntitlementRow,
} from "@/lib/shared/premium-status";

interface PremiumState {
  ownerId: string | null;
  entitlement: EntitlementRow | null;
  loaded: boolean;
  loading: boolean;
  load: (force?: boolean) => Promise<void>;
}

let inflight: Promise<void> | null = null;

const usePremiumStore = create<PremiumState>((set, get) => ({
  ownerId: null,
  entitlement: null,
  loaded: false,
  loading: false,
  load: async (force = false) => {
    if (inflight) return inflight;
    inflight = (async () => {
      set({ loading: true });
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          set({ ownerId: null, entitlement: null, loaded: true, loading: false });
          return;
        }
        if (!force && get().loaded && get().ownerId === user.id) {
          set({ loading: false });
          return;
        }
        const { data, error } = await supabase
          .from("user_entitlements")
          .select("product_id,store,expires_at")
          .eq("owner_id", user.id)
          .maybeSingle();
        // En cas d'erreur (table absente, réseau), on reste prudent : pas d'accès.
        set({
          ownerId: user.id,
          entitlement: error ? null : ((data as EntitlementRow | null) ?? null),
          loaded: true,
          loading: false,
        });
      } catch {
        set({ entitlement: null, loaded: true, loading: false });
      } finally {
        inflight = null;
      }
    })();
    return inflight;
  },
}));

export interface PremiumStatus {
  /**
   * Contenus Kaika+ ouverts. Toujours vrai tant que Kaika+ n'est pas proposé
   * (`KAIKA_PLUS_OFFERED`) ; sinon, abonnement actif (faux avant chargement).
   */
  isPremium: boolean;
  /** Abonnement réellement actif (`user_entitlements`), offre proposée ou non. */
  hasKaikaPlus: boolean;
  /** Statut lu au moins une fois. */
  loaded: boolean;
  entitlement: EntitlementRow | null;
  refresh: () => Promise<void>;
}

export function usePremium(): PremiumStatus {
  const entitlement = usePremiumStore((s) => s.entitlement);
  const loaded = usePremiumStore((s) => s.loaded);
  const load = usePremiumStore((s) => s.load);

  useEffect(() => {
    void load();
  }, [load]);

  const hasKaikaPlus = loaded && isEntitlementActive(entitlement);
  return {
    isPremium: isContentUnlocked(KAIKA_PLUS_OFFERED, hasKaikaPlus),
    hasKaikaPlus,
    loaded,
    entitlement,
    refresh: () => load(true),
  };
}

/** Abonnement réellement actif, lu hors React (ex. avant un appel d'edge function). */
export async function readPremium(): Promise<boolean> {
  await usePremiumStore.getState().load();
  return isEntitlementActive(usePremiumStore.getState().entitlement);
}
