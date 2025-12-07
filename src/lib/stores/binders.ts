import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { Binder, BinderNote } from "@/lib/types";
import { useShallow } from "zustand/react/shallow";

interface BindersState {
  binders: Binder[];
  notes: BinderNote[];
  currentBinder: Binder | null;
  currentNote: BinderNote | null;
  loading: boolean;
  error: string | null;

  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Binders CRUD
  fetchBinders: () => Promise<void>;
  createBinder: (binder: Omit<Binder, "id" | "user_id" | "created_at" | "updated_at">) => Promise<Binder | null>;
  updateBinder: (id: string, binder: Partial<Binder>) => Promise<Binder | null>;
  deleteBinder: (id: string) => Promise<boolean>;

  // Notes CRUD
  fetchNotes: (binderId: string) => Promise<BinderNote[]>;
  createNote: (note: Omit<BinderNote, "id" | "user_id" | "created_at" | "updated_at">) => Promise<BinderNote | null>;
  updateNote: (id: string, note: Partial<BinderNote>) => Promise<BinderNote | null>;
  deleteNote: (id: string) => Promise<boolean>;

  // Helpers
  getBinderById: (id: string) => Binder | undefined;
  getNotesByBinder: (binderId: string) => BinderNote[];
  setCurrentBinder: (binder: Binder | null) => void;
  setCurrentNote: (note: BinderNote | null) => void;
}

export const useBindersStore = create<BindersState>((set, get) => ({
  binders: [],
  notes: [],
  currentBinder: null,
  currentNote: null,
  loading: false,
  error: null,

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setCurrentBinder: (binder) => set({ currentBinder: binder }),
  setCurrentNote: (note) => set({ currentNote: note }),

  // Binders CRUD
  fetchBinders: async () => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { data, error } = await supabase
      .from("binders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      set({ loading: false, error: error.message });
      return;
    }

    set({ binders: data || [], loading: false });
  },

  createBinder: async (binder) => {
    set({ loading: true, error: null });

    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError || !user) {
        const errorMsg = "Non authentifié. Veuillez vous reconnecter.";
        console.error("[Binders Store] Erreur d'authentification:", authError);
        set({ loading: false, error: errorMsg });
        return null;
      }

      console.log("[Binders Store] Création d'un classeur pour l'utilisateur:", user.id);
      console.log("[Binders Store] Données du classeur:", { 
        name: binder.name, 
        description: binder.description,
        icon: binder.icon,
        color: binder.color
      });

      const { data, error } = await supabase
        .from("binders")
        .insert({ ...binder, user_id: user.id })
        .select()
        .single();

      if (error) {
        console.error("[Binders Store] Erreur lors de l'insertion:", error);
        console.error("[Binders Store] Code d'erreur:", error.code);
        console.error("[Binders Store] Détails:", error.details);
        console.error("[Binders Store] Message:", error.message);
        
        // Messages d'erreur plus explicites
        let errorMessage = "Une erreur est survenue lors de la création du classeur.";
        if (error.code === "42P01") {
          errorMessage = "La table binders n'existe pas. Veuillez exécuter la migration SQL.";
        } else if (error.code === "42501") {
          errorMessage = "Permission refusée. Vérifiez les politiques RLS dans Supabase.";
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        set({ loading: false, error: errorMessage });
        return null;
      }

      if (!data) {
        console.error("[Binders Store] Aucune donnée retournée après l'insertion");
        set({ loading: false, error: "Le classeur a été créé mais aucune donnée n'a été retournée." });
        return null;
      }

      console.log("[Binders Store] Classeur créé avec succès:", data.id);
      set({ binders: [data, ...get().binders], loading: false });
      return data;
    } catch (unexpectedError: unknown) {
      console.error("[Binders Store] Erreur inattendue lors de la création:", unexpectedError);
      const errorMessage = unexpectedError instanceof Error 
        ? unexpectedError.message 
        : "Une erreur inattendue est survenue lors de la création du classeur.";
      set({ loading: false, error: errorMessage });
      return null;
    }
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

    const binders = get().binders.map((b) => (b.id === id ? data : b));
    set({ binders, loading: false });
    return data;
  },

  deleteBinder: async (id) => {
    set({ loading: true, error: null });

    const supabase = createClient();
    // Supprimer d'abord les notes du classeur
    await supabase.from("binder_notes").delete().eq("binder_id", id);
    
    const { error } = await supabase.from("binders").delete().eq("id", id);

    if (error) {
      set({ loading: false, error: error.message });
      return false;
    }

    const binders = get().binders.filter((b) => b.id !== id);
    const notes = get().notes.filter((n) => n.binder_id !== id);
    set({ binders, notes, loading: false });
    return true;
  },

  // Notes CRUD
  fetchNotes: async (binderId: string) => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { data, error } = await supabase
      .from("binder_notes")
      .select("*")
      .eq("binder_id", binderId)
      .order("created_at", { ascending: false });

    if (error) {
      set({ loading: false, error: error.message });
      return [];
    }

    // Merge avec les notes existantes
    const existingNotes = get().notes.filter((n) => n.binder_id !== binderId);
    set({ notes: [...existingNotes, ...(data || [])], loading: false });
    return data || [];
  },

  createNote: async (note) => {
    set({ loading: true, error: null });

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      set({ loading: false, error: "Non authentifié" });
      return null;
    }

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

    const notes = get().notes.map((n) => (n.id === id ? data : n));
    set({ notes, currentNote: data, loading: false });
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

    const notes = get().notes.filter((n) => n.id !== id);
    set({ notes, loading: false });
    return true;
  },

  // Helpers
  getBinderById: (id: string) => {
    return get().binders.find((b) => b.id === id);
  },

  getNotesByBinder: (binderId: string) => {
    return get().notes.filter((n) => n.binder_id === binderId);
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
      createBinder: state.createBinder,
      updateBinder: state.updateBinder,
      deleteBinder: state.deleteBinder,
      fetchNotes: state.fetchNotes,
      createNote: state.createNote,
      updateNote: state.updateNote,
      deleteNote: state.deleteNote,
      getBinderById: state.getBinderById,
      getNotesByBinder: state.getNotesByBinder,
      setCurrentBinder: state.setCurrentBinder,
      setCurrentNote: state.setCurrentNote,
    }))
  );



