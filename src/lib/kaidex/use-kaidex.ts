"use client";

/**
 * Animalerie de la personne connectée : catalogue mobile + notes (source du
 * déblocage) + mémoire partagée `kaidex_companions` + statut Kaika+.
 *
 * Les composants lisent `useKaidex()` ; les écritures passent par les
 * actions du store (favori, note associée, mémorisation des découvertes).
 */
import { useEffect, useMemo } from "react";
import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { useNotesStore } from "@/lib/stores/notes";
import { usePremium } from "@/lib/shared/use-premium";
import { KAIDEX_ANIMALS } from "./catalog";
import { fetchCompanions, upsertCompanions } from "./repository";
import {
  buildCollection,
  collectionProgress,
  kaidexStatsFromNotes,
  totemFromCollection,
  type KaidexCompanionRow,
  type KaidexCreatureState,
} from "./unlock";

interface CompanionsState {
  ownerId: string | null;
  rows: KaidexCompanionRow[];
  loaded: boolean;
  /** La table est absente ou illisible : on calcule sans mémoriser. */
  unavailable: boolean;
  load: (force?: boolean) => Promise<void>;
  /** Mémorise de nouvelles découvertes (unlocked_at = maintenant). */
  remember: (slugs: string[]) => Promise<void>;
  setFavorite: (slug: string, favorite: boolean) => Promise<boolean>;
  setNote: (slug: string, noteId: string | null) => Promise<boolean>;
}

let inflight: Promise<void> | null = null;

function merge(rows: KaidexCompanionRow[], updates: KaidexCompanionRow[]): KaidexCompanionRow[] {
  const map = new Map(rows.map((r) => [r.slug, r]));
  for (const u of updates) map.set(u.slug, u);
  return [...map.values()];
}

export const useKaidexCompanions = create<CompanionsState>((set, get) => ({
  ownerId: null,
  rows: [],
  loaded: false,
  unavailable: false,

  load: async (force = false) => {
    if (inflight) return inflight;
    inflight = (async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          set({ ownerId: null, rows: [], loaded: true });
          return;
        }
        if (!force && get().loaded && get().ownerId === user.id) return;
        try {
          const rows = await fetchCompanions(supabase, user.id);
          set({ ownerId: user.id, rows, loaded: true, unavailable: false });
        } catch {
          set({ ownerId: user.id, rows: [], loaded: true, unavailable: true });
        }
      } finally {
        inflight = null;
      }
    })();
    return inflight;
  },

  remember: async (slugs) => {
    const { ownerId, unavailable } = get();
    if (!ownerId || unavailable || slugs.length === 0) return;
    const now = new Date().toISOString();
    try {
      const saved = await upsertCompanions(
        createClient(),
        ownerId,
        slugs.map((slug) => ({ slug, unlocked_at: now }))
      );
      set({ rows: merge(get().rows, saved) });
    } catch {
      // Hors ligne : la découverte sera de nouveau constatée au prochain passage.
    }
  },

  setFavorite: async (slug, favorite) => {
    const { ownerId, rows } = get();
    if (!ownerId) return false;
    const current = rows.find((r) => r.slug === slug);
    try {
      const saved = await upsertCompanions(createClient(), ownerId, [
        { slug, unlocked_at: current?.unlockedAt ?? new Date().toISOString(), is_favorite: favorite },
      ]);
      set({ rows: merge(get().rows, saved) });
      return true;
    } catch {
      return false;
    }
  },

  setNote: async (slug, noteId) => {
    const { ownerId, rows } = get();
    if (!ownerId) return false;
    const current = rows.find((r) => r.slug === slug);
    try {
      const saved = await upsertCompanions(createClient(), ownerId, [
        { slug, unlocked_at: current?.unlockedAt ?? new Date().toISOString(), note_id: noteId },
      ]);
      set({ rows: merge(get().rows, saved) });
      return true;
    } catch {
      return false;
    }
  },
}));

export interface KaidexView {
  loaded: boolean;
  items: KaidexCreatureState[];
  progress: { unlocked: number; total: number; ratio: number };
  totem: KaidexCreatureState | null;
  isPremium: boolean;
  /** Découvertes non encore mémorisées (à célébrer puis enregistrer). */
  fresh: KaidexCreatureState[];
  ownerId: string | null;
}

export function useKaidex(): KaidexView {
  const notes = useNotesStore((s) => s.notes);
  const notesLoaded = useNotesStore((s) => s.loaded);
  const fetchAll = useNotesStore((s) => s.fetchAll);
  const rows = useKaidexCompanions((s) => s.rows);
  const companionsLoaded = useKaidexCompanions((s) => s.loaded);
  const ownerId = useKaidexCompanions((s) => s.ownerId);
  const unavailable = useKaidexCompanions((s) => s.unavailable);
  const load = useKaidexCompanions((s) => s.load);
  const premium = usePremium();

  useEffect(() => {
    void fetchAll();
    void load();
  }, [fetchAll, load]);

  return useMemo(() => {
    const now = new Date();
    const stats = kaidexStatsFromNotes(notes, now);
    const items = buildCollection(KAIDEX_ANIMALS, stats, rows, { isPremium: premium.isPremium, now });
    const totemDef = totemFromCollection(items, stats);
    return {
      loaded: notesLoaded && companionsLoaded && premium.loaded,
      items,
      progress: collectionProgress(items),
      totem: totemDef ? items.find((i) => i.animal.slug === totemDef.slug) ?? null : null,
      isPremium: premium.isPremium,
      // Sans mémoire disponible, chaque visite rejouerait toutes les découvertes.
      fresh: unavailable ? [] : items.filter((i) => i.isNew),
      ownerId,
    };
  }, [notes, rows, premium.isPremium, premium.loaded, notesLoaded, companionsLoaded, ownerId, unavailable]);
}

/** Statistiques pour la fiche (progression des règles). */
export function useKaidexStats() {
  const notes = useNotesStore((s) => s.notes);
  return useMemo(() => kaidexStatsFromNotes(notes), [notes]);
}
