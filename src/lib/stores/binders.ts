"use client";

/**
 * Store des classeurs, branché sur le schéma commun web / mobile :
 *
 * - `public.binders` : classeurs racines (`parent_id = null`) et leurs
 *   chapitres (classeurs enfants, qui remplacent `binder_folders`) ;
 *   suppression logique par `deleted_at` ;
 * - `public.notes.binder_id` : la note est rangée dans un classeur ou un de
 *   ses chapitres (qui remplacent `binder_notes`).
 *
 * L'interface exposée (types `Binder`, `BinderFolder`, `BinderNote`) reste
 * celle des écrans existants : seules les lectures / écritures changent.
 */
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { createClient } from "@/lib/supabase/client";
import type { Binder, BinderNote, BinderFolder } from "@/lib/types";
import { generateUniqueSlug } from "@/lib/utils/slug";
import { useNotesStore } from "@/lib/stores/notes";
import { emotionFromStored, localDayKey, newNoteId, type Note } from "@/lib/notes/model";
import { insertNote, updateNotes, type NotePatch } from "@/lib/notes/repository";
import { matchesSearch, noteSearchText } from "@/lib/notes/search";
import {
  binderIconEmoji,
  binderIconToStored,
  binderOptions,
  binderToneKey,
  binderToneToStored,
  descendantIds,
  fetchBinderRows,
  rootBinderId,
  type BinderOption,
  type BinderRow,
} from "@/lib/notes/binders";

interface BindersState {
  /** Lignes brutes (racines + chapitres) de la personne, hors corbeille. */
  rows: BinderRow[];
  binders: Binder[];
  folders: BinderFolder[];
  notes: BinderNote[];
  currentBinder: Binder | null;
  currentFolder: BinderFolder | null;
  currentNote: BinderNote | null;
  loading: boolean;
  error: string | null;

  // Filtres
  searchQuery: string;
  filters: {
    emotions: string[];
    tags: string[];
    isFavorite: boolean | null;
    isArchived: boolean;
    dateRange: { start: string | null; end: string | null };
  };

  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSearchQuery: (query: string) => void;
  setFilters: (filters: Partial<BindersState["filters"]>) => void;
  reset: () => void;

  // Binders CRUD
  fetchBinders: () => Promise<void>;
  fetchBinderBySlug: (slug: string) => Promise<Binder | null>;
  createBinder: (
    binder: Omit<Binder, "id" | "user_id" | "created_at" | "updated_at" | "order" | "slug"> & { order?: number }
  ) => Promise<Binder | null>;
  updateBinder: (id: string, binder: Partial<Binder>) => Promise<Binder | null>;
  deleteBinder: (id: string) => Promise<boolean>;

  // Chapitres (classeurs enfants)
  fetchFolders: (binderId: string) => Promise<void>;
  createFolder: (folder: Omit<BinderFolder, "id" | "user_id" | "created_at" | "updated_at">) => Promise<BinderFolder | null>;
  updateFolder: (id: string, folder: Partial<BinderFolder>) => Promise<BinderFolder | null>;
  deleteFolder: (id: string) => Promise<boolean>;
  moveFolder: (folderId: string, newParentId: string | null, newOrder: number) => Promise<boolean>;
  deleteFolderAndReassignNotes: (folderId: string) => Promise<boolean>;

  // Notes du classeur (table `notes`)
  fetchNotes: (binderId: string, folderId?: string | null) => Promise<BinderNote[]>;
  createNote: (note: Omit<BinderNote, "id" | "user_id" | "created_at" | "updated_at">) => Promise<BinderNote | null>;
  updateNote: (id: string, note: Partial<BinderNote>) => Promise<BinderNote | null>;
  /** Met la note à la corbeille (récupérable, comme sur le mobile). */
  deleteNote: (id: string) => Promise<boolean>;

  // Helpers
  setCurrentBinder: (binder: Binder | null) => void;
  setCurrentFolder: (folder: BinderFolder | null) => void;
  setCurrentNote: (note: BinderNote | null) => void;
  getNotesByBinder: (binderId: string) => BinderNote[];
  getFilteredNotes: () => BinderNote[];
  /** Tous les classeurs et chapitres, à plat, pour les sélecteurs. */
  getBinderOptions: () => BinderOption[];
}

/* ------------------------------------------------------------------ */
/* Conversions                                                         */
/* ------------------------------------------------------------------ */

function nowIso(): string {
  return new Date().toISOString();
}

function newId(): string {
  return newNoteId();
}

function rowToBinder(row: BinderRow): Binder {
  return {
    id: row.id,
    user_id: row.owner_id ?? row.user_id ?? "",
    name: row.name,
    slug: row.slug ?? "",
    description: row.description ?? undefined,
    icon: binderIconEmoji(row.icon),
    icon_image: row.icon_image ?? undefined,
    cover_image: row.cover_image ?? undefined,
    color: binderToneKey(row.color),
    order: row.order_index ?? 0,
    created_at: row.created_at ?? "",
    updated_at: row.updated_at ?? "",
  };
}

function rowToFolder(row: BinderRow, rootId: string): BinderFolder {
  return {
    id: row.id,
    user_id: row.owner_id ?? row.user_id ?? "",
    binder_id: rootId,
    // Les chapitres de premier niveau ont le classeur racine pour parent.
    parent_id: row.parent_id === rootId ? null : row.parent_id,
    title: row.name,
    order: row.order_index ?? 0,
    created_at: row.created_at ?? "",
    updated_at: row.updated_at ?? "",
  };
}

function noteToBinderNote(note: Note, rootId: string): BinderNote {
  return {
    id: note.id,
    user_id: note.ownerId,
    binder_id: rootId,
    folder_id: note.binderId && note.binderId !== rootId ? note.binderId : null,
    title: note.title,
    content: note.content,
    emotions: note.emotion ? [note.emotion] : [],
    tags: note.tags,
    media: [],
    date: note.createdAt,
    is_favorite: note.isFavorite,
    is_archived: note.isArchived,
    order: 0,
    created_at: note.createdAt,
    updated_at: note.updatedAt,
  };
}

function sortRows(rows: BinderRow[]): BinderRow[] {
  return rows
    .slice()
    .sort(
      (a, b) =>
        (a.order_index ?? 0) - (b.order_index ?? 0) ||
        (a.created_at ?? "").localeCompare(b.created_at ?? "")
    );
}

function rootsOf(rows: BinderRow[]): Binder[] {
  const ids = new Set(rows.map((r) => r.id));
  return sortRows(rows.filter((r) => !r.parent_id || !ids.has(r.parent_id))).map(rowToBinder);
}

function foldersOf(rows: BinderRow[], rootId: string): BinderFolder[] {
  const ids = new Set(descendantIds(rootId, rows));
  return sortRows(rows.filter((r) => ids.has(r.id))).map((r) => rowToFolder(r, rootId));
}

/** Notes (hors corbeille) rangées dans le classeur ou un de ses chapitres. */
function notesOfBinder(rows: BinderRow[], notes: Note[], rootId: string): BinderNote[] {
  const subtree = new Set([rootId, ...descendantIds(rootId, rows)]);
  return notes
    .filter((n) => !n.deletedAt && n.binderId && subtree.has(n.binderId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((n) => noteToBinderNote(n, rootId));
}

/** Le schéma de production peut ne pas encore avoir `icon_image`. */
function isMissingColumn(error: { code?: string; message?: string } | null, column: string): boolean {
  if (!error) return false;
  return (error.code === "PGRST204" || error.code === "42703") && (error.message ?? "").includes(column);
}

async function currentUserId(): Promise<string | null> {
  const { data } = await createClient().auth.getUser();
  return data.user?.id ?? null;
}

/** Insère ou modifie une ligne `binders`, en retirant `icon_image` si la base ne la connaît pas. */
async function writeBinderRow(
  mode: "insert" | "update",
  payload: Record<string, unknown>,
  id?: string
): Promise<{ data: BinderRow | null; error: string | null }> {
  const supabase = createClient();
  const run = (body: Record<string, unknown>) =>
    mode === "insert"
      ? supabase.from("binders").insert(body).select("*").single()
      : supabase.from("binders").update(body).eq("id", id as string).select("*").single();
  let { data, error } = await run(payload);
  if (error && "icon_image" in payload && isMissingColumn(error, "icon_image")) {
    const rest = { ...payload };
    delete rest.icon_image;
    ({ data, error } = await run(rest));
  }
  return { data: (data as BinderRow | null) ?? null, error: error ? error.message : null };
}

const EMPTY_FILTERS: BindersState["filters"] = {
  emotions: [],
  tags: [],
  isFavorite: null,
  isArchived: false,
  dateRange: { start: null, end: null },
};

export const useBindersStore = create<BindersState>((set, get) => {
  /** Recalcule les vues (racines, chapitres, notes) depuis les lignes. */
  const refreshViews = (rows: BinderRow[]) => {
    const binders = rootsOf(rows);
    const current = get().currentBinder;
    const currentBinder = current ? binders.find((b) => b.id === current.id) ?? null : null;
    const folders = currentBinder ? foldersOf(rows, currentBinder.id) : [];
    const currentFolder = get().currentFolder
      ? folders.find((f) => f.id === get().currentFolder?.id) ?? null
      : null;
    const notes = currentBinder ? notesOfBinder(rows, useNotesStore.getState().notes, currentBinder.id) : [];
    set({ rows, binders, currentBinder, folders, currentFolder, notes });
  };

  return {
    rows: [],
    binders: [],
    folders: [],
    notes: [],
    currentBinder: null,
    currentFolder: null,
    currentNote: null,
    loading: false,
    error: null,

    searchQuery: "",
    filters: EMPTY_FILTERS,

    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setFilters: (newFilters) => set((state) => ({ filters: { ...state.filters, ...newFilters } })),
    reset: () =>
      set({
        rows: [],
        binders: [],
        folders: [],
        notes: [],
        currentBinder: null,
        currentFolder: null,
        currentNote: null,
        searchQuery: "",
        filters: EMPTY_FILTERS,
        error: null,
      }),

    setCurrentBinder: (binder) => {
      const rows = get().rows;
      set({
        currentBinder: binder,
        currentFolder: null,
        currentNote: null,
        folders: binder ? foldersOf(rows, binder.id) : [],
        notes: binder ? notesOfBinder(rows, useNotesStore.getState().notes, binder.id) : [],
      });
    },
    setCurrentFolder: (folder) => set({ currentFolder: folder, currentNote: null }),
    setCurrentNote: (note) => set({ currentNote: note }),
    getNotesByBinder: (binderId) => notesOfBinder(get().rows, useNotesStore.getState().notes, binderId),
    getBinderOptions: () => binderOptions(get().rows),

    /* ---------------------------- Classeurs ---------------------------- */

    fetchBinders: async () => {
      set({ loading: true, error: null });
      try {
        const ownerId = await currentUserId();
        if (!ownerId) {
          set({ loading: false, error: "Non authentifié" });
          return;
        }
        const [rows] = await Promise.all([
          fetchBinderRows(createClient(), ownerId),
          useNotesStore.getState().fetchAll(),
        ]);
        refreshViews(rows);
        set({ loading: false });
      } catch (e) {
        set({ loading: false, error: e instanceof Error ? e.message : "Chargement impossible" });
      }
    },

    fetchBinderBySlug: async (slug) => {
      const { data, error } = await createClient()
        .from("binders")
        .select("*")
        .eq("slug", slug)
        .is("deleted_at", null)
        .maybeSingle();
      if (error || !data) return null;
      return rowToBinder(data as BinderRow);
    },

    createBinder: async (binder) => {
      set({ loading: true, error: null });
      const ownerId = await currentUserId();
      if (!ownerId) {
        set({ loading: false, error: "Non authentifié" });
        return null;
      }
      const roots = get().binders;
      const order = binder.order ?? (roots.length > 0 ? Math.max(...roots.map((b) => b.order)) + 1 : 0);
      const now = nowIso();
      const payload: Record<string, unknown> = {
        id: newId(),
        owner_id: ownerId,
        user_id: ownerId,
        name: binder.name.trim(),
        description: binder.description || null,
        icon: binder.icon_image ? null : binderIconToStored(binder.icon),
        color: binderToneToStored(binder.color),
        cover_image: binder.cover_image || null,
        slug: generateUniqueSlug(binder.name),
        parent_id: null,
        order_index: order,
        created_at: now,
        updated_at: now,
      };
      if (binder.icon_image) payload.icon_image = binder.icon_image;
      const { data, error } = await writeBinderRow("insert", payload);
      if (error || !data) {
        set({ loading: false, error: error ?? "Création impossible" });
        return null;
      }
      refreshViews([...get().rows, data]);
      set({ loading: false });
      return rowToBinder(data);
    },

    updateBinder: async (id, binder) => {
      set({ loading: true, error: null });
      const payload: Record<string, unknown> = { updated_at: nowIso() };
      if (binder.name !== undefined) payload.name = binder.name.trim();
      if (binder.description !== undefined) payload.description = binder.description || null;
      if ("icon_image" in binder) {
        payload.icon_image = binder.icon_image || null;
        if (binder.icon_image) payload.icon = null;
      }
      if (binder.icon !== undefined && !binder.icon_image) payload.icon = binderIconToStored(binder.icon);
      if (binder.color !== undefined) payload.color = binderToneToStored(binder.color);
      if ("cover_image" in binder) payload.cover_image = binder.cover_image || null;
      if (binder.order !== undefined) {
        payload.order_index = binder.order;
      }
      const { data, error } = await writeBinderRow("update", payload, id);
      if (error || !data) {
        set({ loading: false, error: error ?? "Modification impossible" });
        return null;
      }
      refreshViews(get().rows.map((r) => (r.id === id ? data : r)));
      set({ loading: false });
      return rowToBinder(data);
    },

    /**
     * Met le classeur et ses chapitres à la corbeille (suppression logique,
     * propagée au mobile). Les notes ne sont pas supprimées : elles quittent
     * le classeur et restent dans « Mes notes ».
     */
    deleteBinder: async (id) => {
      set({ loading: true, error: null });
      const supabase = createClient();
      const rows = get().rows;
      const subtree = [id, ...descendantIds(id, rows)];
      const now = nowIso();
      try {
        const notes = useNotesStore.getState().notes;
        const noteIds = notes.filter((n) => n.binderId && subtree.includes(n.binderId)).map((n) => n.id);
        await updateNotes(supabase, noteIds, { binderId: null });
        const { error } = await supabase
          .from("binders")
          .update({ deleted_at: now, updated_at: now })
          .in("id", subtree);
        if (error) throw new Error(error.message);
        if (noteIds.length) await useNotesStore.getState().fetchAll(true);
        refreshViews(rows.filter((r) => !subtree.includes(r.id)));
        set({ loading: false });
        return true;
      } catch (e) {
        set({ loading: false, error: e instanceof Error ? e.message : "Suppression impossible" });
        return false;
      }
    },

    /* ---------------------------- Chapitres ---------------------------- */

    fetchFolders: async (binderId) => {
      set({ loading: true, error: null });
      try {
        const ownerId = await currentUserId();
        if (!ownerId) {
          set({ loading: false, error: "Non authentifié" });
          return;
        }
        const rows = await fetchBinderRows(createClient(), ownerId);
        set({ rows, binders: rootsOf(rows), folders: foldersOf(rows, binderId), loading: false });
      } catch (e) {
        set({ loading: false, error: e instanceof Error ? e.message : "Chargement impossible" });
      }
    },

    createFolder: async (folder) => {
      set({ loading: true, error: null });
      const ownerId = await currentUserId();
      if (!ownerId) {
        set({ loading: false, error: "Non authentifié" });
        return null;
      }
      const now = nowIso();
      const { data, error } = await writeBinderRow("insert", {
        id: newId(),
        owner_id: ownerId,
        user_id: ownerId,
        name: folder.title.trim(),
        parent_id: folder.parent_id || folder.binder_id,
        order_index: folder.order ?? 0,
        created_at: now,
        updated_at: now,
      });
      if (error || !data) {
        set({ loading: false, error: error ?? "Création du chapitre impossible" });
        return null;
      }
      const rows = [...get().rows, data];
      refreshViews(rows);
      set({ folders: foldersOf(rows, folder.binder_id), loading: false });
      return rowToFolder(data, folder.binder_id);
    },

    updateFolder: async (id, folder) => {
      set({ loading: true, error: null });
      const rows = get().rows;
      const byId = new Map(rows.map((r) => [r.id, r]));
      const rootId = rootBinderId(id, byId) ?? id;
      const payload: Record<string, unknown> = { updated_at: nowIso() };
      if (folder.title !== undefined) payload.name = folder.title.trim();
      if (folder.order !== undefined) {
        payload.order_index = folder.order;
      }
      if (folder.parent_id !== undefined) payload.parent_id = folder.parent_id || rootId;
      const { data, error } = await writeBinderRow("update", payload, id);
      if (error || !data) {
        set({ loading: false, error: error ?? "Modification impossible" });
        return null;
      }
      refreshViews(rows.map((r) => (r.id === id ? data : r)));
      set({ loading: false });
      return rowToFolder(data, rootId);
    },

    deleteFolder: async (id) => get().deleteFolderAndReassignNotes(id),

    // Déplacer un chapitre vers un nouveau parent (glisser-déposer)
    moveFolder: async (folderId, newParentId, newOrder) => {
      set({ loading: true, error: null });
      const rows = get().rows;
      const byId = new Map(rows.map((r) => [r.id, r]));
      const rootId = rootBinderId(folderId, byId);
      if (!rootId) {
        set({ loading: false, error: "Chapitre introuvable" });
        return false;
      }
      // Pas de cycle : on ne range pas un chapitre dans un de ses descendants.
      if (newParentId && (newParentId === folderId || descendantIds(folderId, rows).includes(newParentId))) {
        set({ loading: false });
        return false;
      }
      const now = nowIso();
      const { error } = await createClient()
        .from("binders")
        .update({ parent_id: newParentId || rootId, order_index: newOrder, updated_at: now })
        .eq("id", folderId);
      if (error) {
        set({ loading: false, error: error.message });
        return false;
      }
      refreshViews(
        rows.map((r) =>
          r.id === folderId ? { ...r, parent_id: newParentId || rootId, order_index: newOrder, updated_at: now } : r
        )
      );
      set({ loading: false });
      return true;
    },

    // Supprimer un chapitre : ses notes et sous-chapitres remontent au parent.
    deleteFolderAndReassignNotes: async (folderId) => {
      set({ loading: true, error: null });
      const supabase = createClient();
      const rows = get().rows;
      const folder = rows.find((r) => r.id === folderId);
      if (!folder || !folder.parent_id) {
        set({ loading: false, error: "Chapitre introuvable" });
        return false;
      }
      const parentId = folder.parent_id;
      const now = nowIso();
      try {
        const noteIds = useNotesStore
          .getState()
          .notes.filter((n) => n.binderId === folderId)
          .map((n) => n.id);
        await updateNotes(supabase, noteIds, { binderId: parentId });

        const { error: subError } = await supabase
          .from("binders")
          .update({ parent_id: parentId, updated_at: now })
          .eq("parent_id", folderId)
          .is("deleted_at", null);
        if (subError) throw new Error(subError.message);

        const { error: delError } = await supabase
          .from("binders")
          .update({ deleted_at: now, updated_at: now })
          .eq("id", folderId);
        if (delError) throw new Error(delError.message);

        if (noteIds.length) await useNotesStore.getState().fetchAll(true);
        refreshViews(
          rows
            .filter((r) => r.id !== folderId)
            .map((r) => (r.parent_id === folderId ? { ...r, parent_id: parentId, updated_at: now } : r))
        );
        set({ loading: false });
        return true;
      } catch (e) {
        set({ loading: false, error: e instanceof Error ? e.message : "Suppression impossible" });
        return false;
      }
    },

    /* ------------------------------ Notes ------------------------------ */

    fetchNotes: async (binderId, folderId = null) => {
      set({ loading: true, error: null });
      const all = await useNotesStore.getState().fetchAll();
      const notes = notesOfBinder(get().rows, all, binderId).filter((n) => !folderId || n.folder_id === folderId);
      set({ notes, loading: false, error: useNotesStore.getState().error });
      return notes;
    },

    createNote: async (note) => {
      set({ loading: true, error: null });
      const ownerId = await currentUserId();
      if (!ownerId) {
        set({ loading: false, error: "Non authentifié" });
        return null;
      }
      try {
        const created = await insertNote(createClient(), {
          ownerId,
          binderId: note.folder_id || note.binder_id,
          title: note.title,
          content: note.content,
          tags: note.tags ?? [],
          emotion: emotionFromStored(note.emotions?.[0]),
          isFavorite: note.is_favorite,
          isArchived: note.is_archived,
        });
        useNotesStore.getState().upsertLocal(created);
        set({ loading: false });
        return noteToBinderNote(created, note.binder_id);
      } catch (e) {
        set({ loading: false, error: e instanceof Error ? e.message : "Création impossible" });
        return null;
      }
    },

    updateNote: async (id, note) => {
      set({ loading: true, error: null });
      const patch: NotePatch = {};
      if (note.title !== undefined) patch.title = note.title;
      // Contenu texte brut : la mise en forme éventuelle est remise à zéro.
      if (note.content !== undefined) patch.content = note.content;
      if (note.tags !== undefined) patch.tags = note.tags;
      if (note.emotions !== undefined) patch.emotion = emotionFromStored(note.emotions[0]);
      if (note.is_favorite !== undefined) patch.isFavorite = note.is_favorite;
      if (note.is_archived !== undefined) patch.isArchived = note.is_archived;
      if (note.folder_id !== undefined || note.binder_id !== undefined) {
        patch.binderId = note.folder_id || note.binder_id || null;
      }
      const updated = await useNotesStore.getState().patch(id, patch);
      if (!updated) {
        set({ loading: false, error: useNotesStore.getState().error ?? "Modification impossible" });
        return null;
      }
      const byId = new Map(get().rows.map((r) => [r.id, r]));
      const rootId = rootBinderId(updated.binderId, byId) ?? updated.binderId ?? "";
      const mapped = noteToBinderNote(updated, rootId);
      set({ loading: false, currentNote: get().currentNote?.id === id ? mapped : get().currentNote });
      return mapped;
    },

    deleteNote: async (id) => {
      set({ loading: true, error: null });
      await useNotesStore.getState().trash(id);
      const error = useNotesStore.getState().error;
      set({ loading: false, error });
      return !error;
    },

    /* ----------------------------- Filtres ----------------------------- */

    getFilteredNotes: () => {
      const { notes, searchQuery, filters, currentFolder } = get();
      const start = filters.dateRange.start;
      const end = filters.dateRange.end;
      return notes.filter((note) => {
        // Chapitre sélectionné : ses notes seulement ; sinon, tout le classeur.
        if (currentFolder !== null && note.folder_id !== currentFolder.id) return false;

        // Recherche sans accents ni casse, sur le titre, le texte et les tags.
        if (searchQuery.trim()) {
          const haystack = noteSearchText({ title: note.title, content: note.content, tags: note.tags ?? [] });
          if (!matchesSearch(haystack, searchQuery)) return false;
        }

        if (filters.isArchived !== note.is_archived) return false;
        if (filters.isFavorite !== null && filters.isFavorite !== note.is_favorite) return false;
        if (filters.emotions.length > 0 && !note.emotions?.some((e) => filters.emotions.includes(e))) return false;
        if (filters.tags.length > 0 && !note.tags?.some((t) => filters.tags.includes(t))) return false;

        const day = localDayKey(new Date(note.date));
        if (start && day < start) return false;
        if (end && day > end) return false;
        return true;
      });
    },
  };
});

/**
 * Les notes vivent dans le store des notes : quand elles changent (favori,
 * archivage, corbeille… depuis n'importe quel écran), la vue du classeur
 * ouvert est recalculée.
 */
useNotesStore.subscribe((state, previous) => {
  if (state.notes === previous.notes) return;
  const binders = useBindersStore.getState();
  if (!binders.currentBinder) return;
  useBindersStore.setState({ notes: notesOfBinder(binders.rows, state.notes, binders.currentBinder.id) });
});

// Selectors optimisés
export const useBinders = () => useBindersStore((state) => state.binders);
export const useBinderNotes = () => useBindersStore((state) => state.notes);
export const useBindersLoading = () => useBindersStore((state) => state.loading);

export const useBindersData = () =>
  useBindersStore(
    useShallow((state) => ({
      binders: state.binders,
      notes: state.notes,
      currentBinder: state.currentBinder,
      currentNote: state.currentNote,
      loading: state.loading,
      error: state.error,
    }))
  );

export const useBindersActions = () =>
  useBindersStore(
    useShallow((state) => ({
      fetchBinders: state.fetchBinders,
      fetchBinderBySlug: state.fetchBinderBySlug,
      createBinder: state.createBinder,
      updateBinder: state.updateBinder,
      deleteBinder: state.deleteBinder,
      fetchFolders: state.fetchFolders,
      createFolder: state.createFolder,
      updateFolder: state.updateFolder,
      deleteFolder: state.deleteFolder,
      moveFolder: state.moveFolder,
      deleteFolderAndReassignNotes: state.deleteFolderAndReassignNotes,
      fetchNotes: state.fetchNotes,
      createNote: state.createNote,
      updateNote: state.updateNote,
      deleteNote: state.deleteNote,
      setCurrentBinder: state.setCurrentBinder,
      setCurrentFolder: state.setCurrentFolder,
      setCurrentNote: state.setCurrentNote,
      setSearchQuery: state.setSearchQuery,
      setFilters: state.setFilters,
      getFilteredNotes: state.getFilteredNotes,
      reset: state.reset,
    }))
  );
