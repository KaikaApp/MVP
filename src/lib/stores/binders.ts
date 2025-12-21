import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { Binder, BinderNote, BinderFolder } from "@/lib/types";
import { useShallow } from "zustand/react/shallow";
import { generateUniqueSlug } from "@/lib/utils/slug";

interface BindersState {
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

  // Binders CRUD
  fetchBinders: () => Promise<void>;
  fetchBinderBySlug: (slug: string) => Promise<Binder | null>;
  createBinder: (
    binder: Omit<Binder, "id" | "user_id" | "created_at" | "updated_at" | "order" | "slug"> & { order?: number }
  ) => Promise<Binder | null>;
  updateBinder: (id: string, binder: Partial<Binder>) => Promise<Binder | null>;
  deleteBinder: (id: string) => Promise<boolean>;

  // Folders CRUD
  fetchFolders: (binderId: string) => Promise<void>;
  createFolder: (folder: Omit<BinderFolder, "id" | "user_id" | "created_at" | "updated_at">) => Promise<BinderFolder | null>;
  updateFolder: (id: string, folder: Partial<BinderFolder>) => Promise<BinderFolder | null>;
  deleteFolder: (id: string) => Promise<boolean>;
  moveFolder: (folderId: string, newParentId: string | null, newOrder: number) => Promise<boolean>;
  deleteFolderAndReassignNotes: (folderId: string) => Promise<boolean>;

  // Notes CRUD
  fetchNotes: (binderId: string, folderId?: string | null) => Promise<BinderNote[]>;
  createNote: (note: Omit<BinderNote, "id" | "user_id" | "created_at" | "updated_at">) => Promise<BinderNote | null>;
  updateNote: (id: string, note: Partial<BinderNote>) => Promise<BinderNote | null>;
  deleteNote: (id: string) => Promise<boolean>;

  // Helpers
  setCurrentBinder: (binder: Binder | null) => void;
  setCurrentFolder: (folder: BinderFolder | null) => void;
  setCurrentNote: (note: BinderNote | null) => void;
  getNotesByBinder: (binderId: string) => BinderNote[];
  getFilteredNotes: () => BinderNote[];
}

export const useBindersStore = create<BindersState>((set, get) => ({
  binders: [],
  folders: [],
  notes: [],
  currentBinder: null,
  currentFolder: null,
  currentNote: null,
  loading: false,
  error: null,

  searchQuery: "",
  filters: {
    emotions: [],
    tags: [],
    isFavorite: null,
    isArchived: false,
    dateRange: { start: null, end: null },
  },

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setFilters: (newFilters) => 
    set((state) => ({ filters: { ...state.filters, ...newFilters } })),
    
  setCurrentBinder: (binder) => set({ currentBinder: binder, currentFolder: null, currentNote: null }),
  setCurrentFolder: (folder) => set({ currentFolder: folder, currentNote: null }),
  setCurrentNote: (note) => set({ currentNote: note }),
  getNotesByBinder: (binderId) => get().notes.filter((n) => n.binder_id === binderId),

  // Binders CRUD
  fetchBinders: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data, error } = await supabase
      .from("binders")
      .select("*")
      .order("order", { ascending: true });

    if (error) {
      set({ loading: false, error: error.message });
      return;
    }
    set({ binders: data || [], loading: false });
  },

  fetchBinderBySlug: async (slug) => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("binders")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) {
      return null;
    }
    return data;
  },

  createBinder: async (binder) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const computedOrder =
      binder.order ??
      (get().binders.length > 0
        ? Math.max(...get().binders.map((b) => b.order)) + 1
        : 0);

    // Générer un slug unique basé sur le nom
    const slug = generateUniqueSlug(binder.name);

    const { data, error } = await supabase
      .from("binders")
      .insert({ ...binder, slug, order: computedOrder, user_id: user.id })
      .select()
      .single();

    if (error) {
      set({ loading: false, error: error.message });
      return null;
    }

    set({ binders: [...get().binders, data], loading: false });
    return data;
  },

  updateBinder: async (id, binder) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data, error } = await supabase
      .from("binders")
      .update({ ...binder, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      set({ loading: false, error: error.message });
      return null;
    }

    set({ 
      binders: get().binders.map((b) => (b.id === id ? data : b)), 
      loading: false 
    });
    return data;
  },

  deleteBinder: async (id) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { error } = await supabase.from("binders").delete().eq("id", id);

    if (error) {
      set({ loading: false, error: error.message });
      return false;
    }

    set({
      binders: get().binders.filter((b) => b.id !== id),
      folders: get().folders.filter((f) => f.binder_id !== id),
      notes: get().notes.filter((n) => n.binder_id !== id),
      loading: false
    });
    return true;
  },

  // Folders CRUD
  fetchFolders: async (binderId) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data, error } = await supabase
      .from("binder_folders")
      .select("*")
      .eq("binder_id", binderId)
      .order("order", { ascending: true });

    if (error) {
      set({ loading: false, error: error.message });
      return;
    }
    set({ folders: data || [], loading: false });
  },

  createFolder: async (folder) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from("binder_folders")
      .insert({ ...folder, user_id: user.id })
      .select()
      .single();

    if (error) {
      set({ loading: false, error: error.message });
      return null;
    }

    set({ folders: [...get().folders, data], loading: false });
    return data;
  },

  updateFolder: async (id, folder) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data, error } = await supabase
      .from("binder_folders")
      .update({ ...folder, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      set({ loading: false, error: error.message });
      return null;
    }

    set({ 
      folders: get().folders.map((f) => (f.id === id ? data : f)), 
      loading: false 
    });
    return data;
  },

  deleteFolder: async (id) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { error } = await supabase.from("binder_folders").delete().eq("id", id);

    if (error) {
      set({ loading: false, error: error.message });
      return false;
    }

    set({
      folders: get().folders.filter((f) => f.id !== id),
      notes: get().notes.filter((n) => n.folder_id !== id),
      loading: false
    });
    return true;
  },

  // Déplacer un dossier vers un nouveau parent
  moveFolder: async (folderId, newParentId, newOrder) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    
    const { error } = await supabase
      .from("binder_folders")
      .update({ 
        parent_id: newParentId, 
        order: newOrder,
        updated_at: new Date().toISOString() 
      })
      .eq("id", folderId);

    if (error) {
      set({ loading: false, error: error.message });
      return false;
    }

    set({ 
      folders: get().folders.map((f) => 
        f.id === folderId 
          ? { ...f, parent_id: newParentId, order: newOrder } 
          : f
      ), 
      loading: false 
    });
    return true;
  },

  // Supprimer un dossier et réassigner ses notes au parent (ou racine)
  deleteFolderAndReassignNotes: async (folderId) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    
    const folderToDelete = get().folders.find(f => f.id === folderId);
    if (!folderToDelete) {
      set({ loading: false, error: "Dossier non trouvé" });
      return false;
    }

    const parentId = folderToDelete.parent_id || null;
    
    // 1. Réassigner les notes du dossier au parent
    const { error: notesError } = await supabase
      .from("binder_notes")
      .update({ folder_id: parentId, updated_at: new Date().toISOString() })
      .eq("folder_id", folderId);

    if (notesError) {
      set({ loading: false, error: notesError.message });
      return false;
    }

    // 2. Réassigner les sous-dossiers au parent
    const { error: subFoldersError } = await supabase
      .from("binder_folders")
      .update({ parent_id: parentId, updated_at: new Date().toISOString() })
      .eq("parent_id", folderId);

    if (subFoldersError) {
      set({ loading: false, error: subFoldersError.message });
      return false;
    }

    // 3. Supprimer le dossier
    const { error: deleteError } = await supabase
      .from("binder_folders")
      .delete()
      .eq("id", folderId);

    if (deleteError) {
      set({ loading: false, error: deleteError.message });
      return false;
    }

    // 4. Mettre à jour l'état local
    set({
      folders: get().folders
        .filter((f) => f.id !== folderId)
        .map((f) => f.parent_id === folderId ? { ...f, parent_id: parentId } : f),
      notes: get().notes.map((n) => 
        n.folder_id === folderId ? { ...n, folder_id: parentId } : n
      ),
      loading: false
    });
    
    return true;
  },

  // Notes CRUD
  fetchNotes: async (binderId, folderId = null) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    let query = supabase
      .from("binder_notes")
      .select("*")
      .eq("binder_id", binderId);

    if (folderId) {
      query = query.eq("folder_id", folderId);
    } 

    const { data, error } = await query.order("order", { ascending: true });

    if (error) {
      set({ loading: false, error: error.message });
      return [];
    }

    set({ notes: data || [], loading: false });
    return data || [];
  },

  createNote: async (note) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from("binder_notes")
      .insert({ ...note, user_id: user.id })
      .select()
      .single();

    if (error) {
      set({ loading: false, error: error.message });
      return null;
    }

    set({ notes: [data, ...get().notes], loading: false });
    return data;
  },

  updateNote: async (id, note) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data, error } = await supabase
      .from("binder_notes")
      .update({ ...note, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      set({ loading: false, error: error.message });
      return null;
    }

    set({
      notes: get().notes.map((n) => (n.id === id ? data : n)),
      currentNote: get().currentNote?.id === id ? data : get().currentNote,
      loading: false,
    });
    return data;
  },

  deleteNote: async (id) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { error } = await supabase.from("binder_notes").delete().eq("id", id);

    if (error) {
      set({ loading: false, error: error.message });
      return false;
    }

    set({ notes: get().notes.filter((n) => n.id !== id), loading: false });
    return true;
  },

  // Helpers & Logic
  getFilteredNotes: () => {
    const { notes, searchQuery, filters, currentFolder } = get();
    return notes.filter((note) => {
      // Filtrer par chapitre : si un chapitre est sélectionné, ne montrer que ses notes
      // Si aucun chapitre (currentFolder = null), montrer toutes les notes ("Tout")
      if (currentFolder !== null) {
        if (note.folder_id !== currentFolder.id) return false;
      }

      // Recherche plein texte
      const matchesSearch = !searchQuery || 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // Filtres combinables
      if (filters.isArchived !== note.is_archived) return false;
      if (filters.isFavorite !== null && filters.isFavorite !== note.is_favorite) return false;
      
      if (filters.emotions.length > 0 && 
          !note.emotions?.some(e => filters.emotions.includes(e))) return false;

      if (filters.tags.length > 0 && 
          !note.tags?.some(t => filters.tags.includes(t))) return false;

      if (filters.dateRange.start && new Date(note.date) < new Date(filters.dateRange.start)) return false;
      if (filters.dateRange.end && new Date(note.date) > new Date(filters.dateRange.end)) return false;

      return true;
    });
  },
}));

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
    }))
  );



