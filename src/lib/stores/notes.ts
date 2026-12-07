"use client";

/**
 * Store des notes (table `public.notes`, schéma commun avec le mobile).
 *
 * Il garde en mémoire toutes les notes de la personne, sans leur mise en
 * forme : c'est ce qui permet des compteurs exacts par onglet, une recherche
 * sans accents et des statistiques calculées depuis la source de vérité.
 */
import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { Note } from "@/lib/notes/model";
import {
  fetchAllNotes,
  purgeNote,
  restoreNote,
  trashNote,
  updateNote,
  type NotePatch,
} from "@/lib/notes/repository";

interface NotesState {
  notes: Note[];
  ownerId: string | null;
  loaded: boolean;
  loading: boolean;
  error: string | null;

  /** Charge (ou recharge avec `force`) les notes de la personne connectée. */
  fetchAll: (force?: boolean) => Promise<Note[]>;
  /** Insère ou remplace une note dans le cache (après une écriture). */
  upsertLocal: (note: Note) => void;
  removeLocal: (id: string) => void;
  /** Vide le cache (changement de compte, déconnexion). */
  reset: () => void;

  patch: (id: string, patch: NotePatch) => Promise<Note | null>;
  toggleFavorite: (id: string) => Promise<void>;
  setArchived: (id: string, archived: boolean) => Promise<void>;
  moveToBinder: (id: string, binderId: string | null) => Promise<void>;
  trash: (id: string) => Promise<void>;
  restore: (id: string) => Promise<void>;
  purge: (id: string) => Promise<void>;
  emptyTrash: () => Promise<number>;
}

let inflight: Promise<Note[]> | null = null;

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  ownerId: null,
  loaded: false,
  loading: false,
  error: null,

  fetchAll: async (force = false) => {
    if (get().loaded && !force) return get().notes;
    if (inflight) return inflight;
    set({ loading: true, error: null });
    inflight = (async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          set({ loading: false, error: "Non authentifié", notes: [], loaded: false });
          return [];
        }
        const notes = await fetchAllNotes(supabase, user.id);
        set({ notes, ownerId: user.id, loaded: true, loading: false });
        return notes;
      } catch (e) {
        set({ loading: false, error: e instanceof Error ? e.message : "Chargement impossible" });
        return get().notes;
      } finally {
        inflight = null;
      }
    })();
    return inflight;
  },

  upsertLocal: (note) => {
    // On ne garde pas `content_rich` dans le cache des listes.
    const light: Note = { ...note, contentRich: undefined };
    const notes = get().notes;
    const idx = notes.findIndex((n) => n.id === note.id);
    if (idx >= 0) {
      const next = notes.slice();
      next[idx] = light;
      set({ notes: next });
    } else {
      set({ notes: [light, ...notes] });
    }
  },

  removeLocal: (id) => set({ notes: get().notes.filter((n) => n.id !== id) }),

  reset: () => set({ notes: [], ownerId: null, loaded: false, loading: false, error: null }),

  patch: async (id, patch) => {
    try {
      const updated = await updateNote(createClient(), id, patch);
      get().upsertLocal(updated);
      set({ error: null });
      return updated;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Modification impossible" });
      return null;
    }
  },

  toggleFavorite: async (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;
    await get().patch(id, { isFavorite: !note.isFavorite });
  },

  setArchived: async (id, archived) => {
    await get().patch(id, { isArchived: archived });
  },

  moveToBinder: async (id, binderId) => {
    await get().patch(id, { binderId });
  },

  trash: async (id) => {
    try {
      const updated = await trashNote(createClient(), id);
      get().upsertLocal(updated);
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Suppression impossible" });
    }
  },

  restore: async (id) => {
    try {
      const updated = await restoreNote(createClient(), id);
      get().upsertLocal(updated);
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Restauration impossible" });
    }
  },

  purge: async (id) => {
    const supabase = createClient();
    const ownerId = get().ownerId ?? (await supabase.auth.getUser()).data.user?.id;
    if (!ownerId) return;
    try {
      await purgeNote(supabase, ownerId, id);
      get().removeLocal(id);
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Suppression impossible" });
    }
  },

  /** Vide la corbeille ; s'arrête à la première note qui résiste (comme le mobile). */
  emptyTrash: async () => {
    const trashed = get().notes.filter((n) => n.deletedAt);
    const supabase = createClient();
    const ownerId = get().ownerId ?? (await supabase.auth.getUser()).data.user?.id;
    if (!ownerId) return 0;
    let purged = 0;
    try {
      for (const note of trashed) {
        await purgeNote(supabase, ownerId, note.id);
        get().removeLocal(note.id);
        purged += 1;
      }
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "La corbeille n'a pas pu être entièrement vidée." });
    }
    return purged;
  },
}));
