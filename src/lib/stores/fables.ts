import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { useShallow } from "zustand/react/shallow";
import type {
  Fable,
  FableChapter,
  FableCardData,
  FableFilters,
  FableSortBy,
  FableCategory,
  WeeklyQuestion,
  WeeklyAnswer,
  WeeklyReactionType,
} from "@/lib/fables/types";
import { generateUniqueSlug } from "@/lib/utils/slug";

// ============================================
// FABLES STORE
// ============================================

interface FablesState {
  // === État ===
  fables: FableCardData[];
  currentFable: Fable | null;
  chapters: FableChapter[];
  myFables: Fable[];
  savedFables: FableCardData[];
  
  // Pagination
  page: number;
  hasMore: boolean;
  
  // Filtres
  filters: FableFilters;
  
  // Question de la semaine
  weeklyQuestion: WeeklyQuestion | null;
  weeklyAnswers: WeeklyAnswer[];
  myWeeklyAnswer: WeeklyAnswer | null;
  myReactions: Record<string, WeeklyReactionType[]>; // answer_id -> reactions[]
  
  // UI State
  loading: boolean;
  loadingMore: boolean;
  error: string | null;

  // === Actions Fables ===
  fetchFables: (reset?: boolean) => Promise<void>;
  fetchFableBySlug: (slug: string) => Promise<Fable | null>;
  fetchChapters: (fableId: string) => Promise<FableChapter[]>;
  fetchMyFables: () => Promise<void>;
  fetchSavedFables: () => Promise<void>;
  
  createFable: (fable: Partial<Fable>, chapters: Partial<FableChapter>[]) => Promise<Fable | null>;
  updateFable: (id: string, fable: Partial<Fable>) => Promise<Fable | null>;
  deleteFable: (id: string) => Promise<boolean>;
  publishFable: (id: string) => Promise<boolean>;
  unpublishFable: (id: string) => Promise<boolean>;
  
  // Chapitres
  createChapter: (chapter: Partial<FableChapter>) => Promise<FableChapter | null>;
  updateChapter: (id: string, chapter: Partial<FableChapter>) => Promise<FableChapter | null>;
  deleteChapter: (id: string) => Promise<boolean>;
  reorderChapters: (fableId: string, chapterIds: string[]) => Promise<boolean>;
  
  // Interactions
  likeFable: (fableId: string) => Promise<boolean>;
  unlikeFable: (fableId: string) => Promise<boolean>;
  saveFable: (fableId: string) => Promise<boolean>;
  unsaveFable: (fableId: string) => Promise<boolean>;
  reportFable: (fableId: string, reason: string, details?: string) => Promise<boolean>;
  
  // Filtres
  setFilters: (filters: Partial<FableFilters>) => void;
  resetFilters: () => void;
  
  // === Actions Question de la semaine ===
  fetchWeeklyQuestion: () => Promise<void>;
  fetchWeeklyAnswers: () => Promise<void>;
  submitWeeklyAnswer: (content: string) => Promise<WeeklyAnswer | null>;
  updateWeeklyAnswer: (content: string) => Promise<WeeklyAnswer | null>;
  deleteWeeklyAnswer: () => Promise<boolean>;
  addReaction: (answerId: string, type: WeeklyReactionType) => Promise<boolean>;
  removeReaction: (answerId: string, type: WeeklyReactionType) => Promise<boolean>;
  reportAnswer: (answerId: string, reason: string, details?: string) => Promise<boolean>;
  
  // === Helpers ===
  setCurrentFable: (fable: Fable | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const DEFAULT_FILTERS: FableFilters = {
  sortBy: "recent",
};

const PAGE_SIZE = 10;

export const useFablesStore = create<FablesState>((set, get) => ({
  // État initial
  fables: [],
  currentFable: null,
  chapters: [],
  myFables: [],
  savedFables: [],
  page: 0,
  hasMore: true,
  filters: DEFAULT_FILTERS,
  weeklyQuestion: null,
  weeklyAnswers: [],
  myWeeklyAnswer: null,
  myReactions: {},
  loading: false,
  loadingMore: false,
  error: null,

  // === Setters ===
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setCurrentFable: (fable) => set({ currentFable: fable }),

  // === Fetch Fables ===
  fetchFables: async (reset = false) => {
    const { filters, page, fables } = get();
    
    if (reset) {
      set({ loading: true, page: 0, fables: [], hasMore: true });
    } else {
      set({ loadingMore: true });
    }
    
    const supabase = createClient();
    const currentPage = reset ? 0 : page;
    
    try {
      // Récupérer l'utilisateur courant pour les likes/saves
      const { data: { user } } = await supabase.auth.getUser();
      
      let query = supabase
        .from("fables")
        .select(`
          *,
          chapters:fable_chapters(id, title, content, order)
        `)
        .eq("is_published", true);
      
      // Filtres
      if (filters.category) {
        query = query.eq("category", filters.category);
      }
      
      if (filters.searchQuery) {
        query = query.or(`title.ilike.%${filters.searchQuery}%,excerpt.ilike.%${filters.searchQuery}%`);
      }
      
      if (filters.length) {
        if (filters.length === "short") {
          query = query.lte("word_count", 1000);
        } else if (filters.length === "medium") {
          query = query.gt("word_count", 1000).lte("word_count", 5000);
        } else if (filters.length === "long") {
          query = query.gt("word_count", 5000);
        }
      }
      
      // Tri
      switch (filters.sortBy) {
        case "popular":
          query = query.order("likes_count", { ascending: false });
          break;
        case "saved":
          query = query.order("saves_count", { ascending: false });
          break;
        case "length":
          query = query.order("word_count", { ascending: true });
          break;
        case "recent":
        default:
          query = query.order("published_at", { ascending: false });
      }
      
      // Pagination
      query = query.range(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE - 1);
      
      const { data, error } = await query;
      
      if (error) throw error;
      
      // Récupérer les likes et saves de l'utilisateur
      let userLikes: string[] = [];
      let userSaves: string[] = [];
      
      if (user && data && data.length > 0) {
        const fableIds = data.map(f => f.id);
        
        const [likesRes, savesRes] = await Promise.all([
          supabase
            .from("fable_likes")
            .select("fable_id")
            .eq("user_id", user.id)
            .in("fable_id", fableIds),
          supabase
            .from("fable_saves")
            .select("fable_id")
            .eq("user_id", user.id)
            .in("fable_id", fableIds),
        ]);
        
        userLikes = (likesRes.data || []).map(l => l.fable_id);
        userSaves = (savesRes.data || []).map(s => s.fable_id);
      }
      
      // Récupérer les profils des auteurs non-anonymes
      const nonAnonymousFableIds = (data || [])
        .filter(f => !f.is_anonymous)
        .map(f => f.user_id);
      
      let authorProfiles: Record<string, string> = {};
      
      if (nonAnonymousFableIds.length > 0) {
        const { data: profiles } = await supabase
          .from("user_profiles")
          .select("user_id, display_name, first_name, last_name")
          .in("user_id", nonAnonymousFableIds);
        
        if (profiles) {
          profiles.forEach(p => {
            authorProfiles[p.user_id] = p.display_name || 
              [p.first_name, p.last_name].filter(Boolean).join(" ") || 
              "Auteur";
          });
        }
      }
      
      // Transformer en FableCardData
      const newFables: FableCardData[] = (data || []).map(fable => {
        const sortedChapters = (fable.chapters || []).sort((a: { order: number }, b: { order: number }) => a.order - b.order);
        const firstChapter = sortedChapters[0];
        
        return {
          ...fable,
          isLiked: userLikes.includes(fable.id),
          isSaved: userSaves.includes(fable.id),
          authorName: fable.is_anonymous 
            ? "Anonyme" 
            : (authorProfiles[fable.user_id] || "Auteur"),
          firstChapterExcerpt: fable.excerpt || 
            (firstChapter?.content?.slice(0, 200) + "..." || ""),
        } as FableCardData;
      });
      
      set({
        fables: reset ? newFables : [...fables, ...newFables],
        page: currentPage + 1,
        hasMore: newFables.length === PAGE_SIZE,
        loading: false,
        loadingMore: false,
        error: null,
      });
    } catch (error) {
      set({
        loading: false,
        loadingMore: false,
        error: (error as Error).message,
      });
    }
  },

  fetchFableBySlug: async (slug) => {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from("fables")
      .select(`
        *,
        chapters:fable_chapters(*)
      `)
      .eq("slug", slug)
      .single();
    
    if (error) {
      set({ error: error.message });
      return null;
    }
    
    // Trier les chapitres
    if (data.chapters) {
      data.chapters.sort((a: FableChapter, b: FableChapter) => a.order - b.order);
    }
    
    set({ currentFable: data, chapters: data.chapters || [] });
    return data;
  },

  fetchChapters: async (fableId) => {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from("fable_chapters")
      .select("*")
      .eq("fable_id", fableId)
      .order("order", { ascending: true });
    
    if (error) {
      set({ error: error.message });
      return [];
    }
    
    set({ chapters: data || [] });
    return data || [];
  },

  fetchMyFables: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      set({ loading: false, error: "Non authentifié" });
      return;
    }
    
    const { data, error } = await supabase
      .from("fables")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });
    
    if (error) {
      set({ loading: false, error: error.message });
      return;
    }
    
    set({ myFables: data || [], loading: false });
  },

  fetchSavedFables: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      set({ loading: false, error: "Non authentifié" });
      return;
    }
    
    const { data, error } = await supabase
      .from("fable_saves")
      .select(`
        fable:fables(
          *,
          chapters:fable_chapters(id, title, content, order)
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    
    if (error) {
      set({ loading: false, error: error.message });
      return;
    }
    
    // Récupérer les profils des auteurs
    const fablesList = (data || []).filter(d => d.fable).map(d => d.fable as unknown as Fable);
    const nonAnonymousUserIds = fablesList
      .filter(f => !f.is_anonymous)
      .map(f => f.user_id);
    
    let authorProfiles: Record<string, string> = {};
    
    if (nonAnonymousUserIds.length > 0) {
      const { data: profiles } = await supabase
        .from("user_profiles")
        .select("user_id, display_name, first_name, last_name")
        .in("user_id", nonAnonymousUserIds);
      
      if (profiles) {
        profiles.forEach(p => {
          authorProfiles[p.user_id] = p.display_name || 
            [p.first_name, p.last_name].filter(Boolean).join(" ") || 
            "Auteur";
        });
      }
    }
    
    // Transformer les données
    const savedFables: FableCardData[] = (data || [])
      .filter(d => d.fable)
      .map(d => {
        const fable = d.fable as unknown as Fable & {
          chapters: FableChapter[];
        };
        const sortedChapters = (fable.chapters || []).sort((a: { order: number }, b: { order: number }) => a.order - b.order);
        const firstChapter = sortedChapters[0];
        
        return {
          ...fable,
          isLiked: false, // On ne charge pas cette info pour les favoris
          isSaved: true,
          authorName: fable.is_anonymous 
            ? "Anonyme" 
            : (authorProfiles[fable.user_id] || "Auteur"),
          firstChapterExcerpt: fable.excerpt || 
            (firstChapter?.content?.slice(0, 200) + "..." || ""),
        } as FableCardData;
      });
    
    set({ savedFables, loading: false });
  },

  // === Create/Update/Delete Fables ===
  createFable: async (fable, chapters) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      set({ loading: false, error: "Non authentifié" });
      return null;
    }
    
    // Générer le slug
    const slug = generateUniqueSlug(fable.title || "fable");
    
    // Calculer le nombre de mots et le temps de lecture
    const allContent = chapters.map(c => c.content || "").join(" ");
    const wordCount = allContent.split(/\s+/).filter(Boolean).length;
    const readingTime = Math.ceil(wordCount / 200); // 200 mots/minute
    
    // Créer la fable
    const { data: newFable, error: fableError } = await supabase
      .from("fables")
      .insert({
        ...fable,
        user_id: user.id,
        slug,
        word_count: wordCount,
        reading_time: readingTime,
      })
      .select()
      .single();
    
    if (fableError) {
      set({ loading: false, error: fableError.message });
      return null;
    }
    
    // Créer les chapitres
    if (chapters.length > 0) {
      const chaptersToInsert = chapters.map((c, i) => ({
        fable_id: newFable.id,
        title: c.title || `Chapitre ${i + 1}`,
        content: c.content || "",
        order: i,
      }));
      
      const { error: chaptersError } = await supabase
        .from("fable_chapters")
        .insert(chaptersToInsert);
      
      if (chaptersError) {
        console.error("Erreur création chapitres:", chaptersError);
      }
    }
    
    set({ 
      myFables: [newFable, ...get().myFables],
      loading: false 
    });
    
    return newFable;
  },

  updateFable: async (id, fable) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from("fables")
      .update({ ...fable, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    
    if (error) {
      set({ loading: false, error: error.message });
      return null;
    }
    
    set({
      myFables: get().myFables.map(f => f.id === id ? data : f),
      currentFable: get().currentFable?.id === id ? data : get().currentFable,
      loading: false,
    });
    
    return data;
  },

  deleteFable: async (id) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    
    const { error } = await supabase
      .from("fables")
      .delete()
      .eq("id", id);
    
    if (error) {
      set({ loading: false, error: error.message });
      return false;
    }
    
    set({
      myFables: get().myFables.filter(f => f.id !== id),
      fables: get().fables.filter(f => f.id !== id),
      loading: false,
    });
    
    return true;
  },

  publishFable: async (id) => {
    return get().updateFable(id, { 
      is_published: true, 
      published_at: new Date().toISOString() 
    }) !== null;
  },

  unpublishFable: async (id) => {
    return get().updateFable(id, { is_published: false }) !== null;
  },

  // === Chapters ===
  createChapter: async (chapter) => {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from("fable_chapters")
      .insert(chapter)
      .select()
      .single();
    
    if (error) {
      set({ error: error.message });
      return null;
    }
    
    set({ chapters: [...get().chapters, data] });
    return data;
  },

  updateChapter: async (id, chapter) => {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from("fable_chapters")
      .update(chapter)
      .eq("id", id)
      .select()
      .single();
    
    if (error) {
      set({ error: error.message });
      return null;
    }
    
    set({ 
      chapters: get().chapters.map(c => c.id === id ? data : c) 
    });
    return data;
  },

  deleteChapter: async (id) => {
    const supabase = createClient();
    
    const { error } = await supabase
      .from("fable_chapters")
      .delete()
      .eq("id", id);
    
    if (error) {
      set({ error: error.message });
      return false;
    }
    
    set({ chapters: get().chapters.filter(c => c.id !== id) });
    return true;
  },

  reorderChapters: async (fableId, chapterIds) => {
    const supabase = createClient();
    
    const updates = chapterIds.map((id, order) => 
      supabase
        .from("fable_chapters")
        .update({ order })
        .eq("id", id)
    );
    
    const results = await Promise.all(updates);
    const hasError = results.some(r => r.error);
    
    if (hasError) {
      set({ error: "Erreur lors de la réorganisation" });
      return false;
    }
    
    // Mettre à jour l'ordre local
    const chapters = [...get().chapters];
    chapterIds.forEach((id, order) => {
      const chapter = chapters.find(c => c.id === id);
      if (chapter) chapter.order = order;
    });
    chapters.sort((a: { order: number }, b: { order: number }) => a.order - b.order);
    
    set({ chapters });
    return true;
  },

  // === Interactions ===
  likeFable: async (fableId) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    // Optimistic update
    set({
      fables: get().fables.map(f => 
        f.id === fableId 
          ? { ...f, isLiked: true, likes_count: f.likes_count + 1 }
          : f
      ),
    });
    
    const { error } = await supabase
      .from("fable_likes")
      .insert({ user_id: user.id, fable_id: fableId });
    
    if (error) {
      // Rollback
      set({
        fables: get().fables.map(f => 
          f.id === fableId 
            ? { ...f, isLiked: false, likes_count: f.likes_count - 1 }
            : f
        ),
      });
      return false;
    }
    
    return true;
  },

  unlikeFable: async (fableId) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    // Optimistic update
    set({
      fables: get().fables.map(f => 
        f.id === fableId 
          ? { ...f, isLiked: false, likes_count: Math.max(0, f.likes_count - 1) }
          : f
      ),
    });
    
    const { error } = await supabase
      .from("fable_likes")
      .delete()
      .eq("user_id", user.id)
      .eq("fable_id", fableId);
    
    if (error) {
      // Rollback
      set({
        fables: get().fables.map(f => 
          f.id === fableId 
            ? { ...f, isLiked: true, likes_count: f.likes_count + 1 }
            : f
        ),
      });
      return false;
    }
    
    return true;
  },

  saveFable: async (fableId) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    // Optimistic update
    set({
      fables: get().fables.map(f => 
        f.id === fableId 
          ? { ...f, isSaved: true, saves_count: f.saves_count + 1 }
          : f
      ),
    });
    
    const { error } = await supabase
      .from("fable_saves")
      .insert({ user_id: user.id, fable_id: fableId });
    
    if (error) {
      // Rollback
      set({
        fables: get().fables.map(f => 
          f.id === fableId 
            ? { ...f, isSaved: false, saves_count: f.saves_count - 1 }
            : f
        ),
      });
      return false;
    }
    
    return true;
  },

  unsaveFable: async (fableId) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    // Optimistic update
    set({
      fables: get().fables.map(f => 
        f.id === fableId 
          ? { ...f, isSaved: false, saves_count: Math.max(0, f.saves_count - 1) }
          : f
      ),
      savedFables: get().savedFables.filter(f => f.id !== fableId),
    });
    
    const { error } = await supabase
      .from("fable_saves")
      .delete()
      .eq("user_id", user.id)
      .eq("fable_id", fableId);
    
    if (error) {
      return false;
    }
    
    return true;
  },

  reportFable: async (fableId, reason, details) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    const { error } = await supabase
      .from("fable_reports")
      .insert({
        user_id: user.id,
        fable_id: fableId,
        reason,
        details,
      });
    
    return !error;
  },

  // === Filtres ===
  setFilters: (newFilters) => {
    set({
      filters: { ...get().filters, ...newFilters },
    });
    // Recharger les fables avec les nouveaux filtres
    get().fetchFables(true);
  },

  resetFilters: () => {
    set({ filters: DEFAULT_FILTERS });
    get().fetchFables(true);
  },

  // === Question de la semaine ===
  fetchWeeklyQuestion: async () => {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from("weekly_questions")
      .select("*")
      .eq("is_active", true)
      .single();
    
    if (error) {
      if (error.code !== "PGRST116") { // Pas d'erreur si aucune question
        set({ error: error.message });
      }
      return;
    }
    
    set({ weeklyQuestion: data });
    
    // Récupérer ma réponse
    const { data: { user } } = await supabase.auth.getUser();
    if (user && data) {
      const { data: myAnswer } = await supabase
        .from("weekly_answers")
        .select("*")
        .eq("question_id", data.id)
        .eq("user_id", user.id)
        .single();
      
      set({ myWeeklyAnswer: myAnswer || null });
    }
  },

  fetchWeeklyAnswers: async () => {
    const { weeklyQuestion } = get();
    if (!weeklyQuestion) return;
    
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from("weekly_answers")
      .select("*")
      .eq("question_id", weeklyQuestion.id)
      .eq("is_hidden", false)
      .order("created_at", { ascending: false })
      .limit(50);
    
    if (error) {
      set({ error: error.message });
      return;
    }
    
    set({ weeklyAnswers: data || [] });
    
    // Récupérer mes réactions
    if (user && data && data.length > 0) {
      const answerIds = data.map(a => a.id);
      
      const { data: reactions } = await supabase
        .from("weekly_user_reactions")
        .select("answer_id, reaction_type")
        .eq("user_id", user.id)
        .in("answer_id", answerIds);
      
      if (reactions) {
        const myReactions: Record<string, WeeklyReactionType[]> = {};
        reactions.forEach(r => {
          if (!myReactions[r.answer_id]) {
            myReactions[r.answer_id] = [];
          }
          myReactions[r.answer_id].push(r.reaction_type as WeeklyReactionType);
        });
        set({ myReactions });
      }
    }
  },

  submitWeeklyAnswer: async (content) => {
    const { weeklyQuestion } = get();
    if (!weeklyQuestion) return null;
    
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    
    const { data, error } = await supabase
      .from("weekly_answers")
      .insert({
        user_id: user.id,
        question_id: weeklyQuestion.id,
        content,
      })
      .select()
      .single();
    
    if (error) {
      set({ error: error.message });
      return null;
    }
    
    set({
      myWeeklyAnswer: data,
      weeklyAnswers: [data, ...get().weeklyAnswers],
    });
    
    return data;
  },

  updateWeeklyAnswer: async (content) => {
    const { myWeeklyAnswer } = get();
    if (!myWeeklyAnswer) return null;
    
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from("weekly_answers")
      .update({ content })
      .eq("id", myWeeklyAnswer.id)
      .select()
      .single();
    
    if (error) {
      set({ error: error.message });
      return null;
    }
    
    set({
      myWeeklyAnswer: data,
      weeklyAnswers: get().weeklyAnswers.map(a => 
        a.id === data.id ? data : a
      ),
    });
    
    return data;
  },

  deleteWeeklyAnswer: async () => {
    const { myWeeklyAnswer } = get();
    if (!myWeeklyAnswer) return false;
    
    const supabase = createClient();
    
    const { error } = await supabase
      .from("weekly_answers")
      .delete()
      .eq("id", myWeeklyAnswer.id);
    
    if (error) {
      set({ error: error.message });
      return false;
    }
    
    set({
      myWeeklyAnswer: null,
      weeklyAnswers: get().weeklyAnswers.filter(a => a.id !== myWeeklyAnswer.id),
    });
    
    return true;
  },

  addReaction: async (answerId, type) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    // Optimistic update
    const myReactions = { ...get().myReactions };
    if (!myReactions[answerId]) myReactions[answerId] = [];
    myReactions[answerId].push(type);
    
    const reactionField = `reactions_${type}` as const;
    set({
      myReactions,
      weeklyAnswers: get().weeklyAnswers.map(a => {
        if (a.id !== answerId) return a;
        return {
          ...a,
          [reactionField]: (a[reactionField as keyof WeeklyAnswer] as number) + 1,
        };
      }),
    });
    
    const { error } = await supabase
      .from("weekly_user_reactions")
      .insert({
        user_id: user.id,
        answer_id: answerId,
        reaction_type: type,
      });
    
    if (error) {
      // Rollback
      myReactions[answerId] = myReactions[answerId].filter(r => r !== type);
      set({
        myReactions,
        weeklyAnswers: get().weeklyAnswers.map(a => {
          if (a.id !== answerId) return a;
          return {
            ...a,
            [reactionField]: Math.max(0, (a[reactionField as keyof WeeklyAnswer] as number) - 1),
          };
        }),
      });
      return false;
    }
    
    return true;
  },

  removeReaction: async (answerId, type) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    // Optimistic update
    const myReactions = { ...get().myReactions };
    if (myReactions[answerId]) {
      myReactions[answerId] = myReactions[answerId].filter(r => r !== type);
    }
    
    const reactionField = `reactions_${type}` as const;
    set({
      myReactions,
      weeklyAnswers: get().weeklyAnswers.map(a => {
        if (a.id !== answerId) return a;
        return {
          ...a,
          [reactionField]: Math.max(0, (a[reactionField as keyof WeeklyAnswer] as number) - 1),
        };
      }),
    });
    
    const { error } = await supabase
      .from("weekly_user_reactions")
      .delete()
      .eq("user_id", user.id)
      .eq("answer_id", answerId)
      .eq("reaction_type", type);
    
    if (error) {
      return false;
    }
    
    return true;
  },

  reportAnswer: async (answerId, reason, details) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    const { error } = await supabase
      .from("fable_reports")
      .insert({
        user_id: user.id,
        answer_id: answerId,
        reason,
        details,
      });
    
    return !error;
  },
}));

// === Selectors optimisés ===
export const useFables = () => useFablesStore((state) => state.fables);
export const useMyFables = () => useFablesStore((state) => state.myFables);
export const useSavedFables = () => useFablesStore((state) => state.savedFables);
export const useFablesLoading = () => useFablesStore((state) => state.loading);
export const useWeeklyQuestion = () => useFablesStore((state) => state.weeklyQuestion);

export const useFablesData = () =>
  useFablesStore(
    useShallow((state) => ({
      fables: state.fables,
      currentFable: state.currentFable,
      chapters: state.chapters,
      loading: state.loading,
      loadingMore: state.loadingMore,
      hasMore: state.hasMore,
      error: state.error,
    }))
  );

export const useFablesFilters = () =>
  useFablesStore(
    useShallow((state) => ({
      filters: state.filters,
      setFilters: state.setFilters,
      resetFilters: state.resetFilters,
    }))
  );

export const useFablesActions = () =>
  useFablesStore(
    useShallow((state) => ({
      fetchFables: state.fetchFables,
      fetchFableBySlug: state.fetchFableBySlug,
      fetchChapters: state.fetchChapters,
      fetchMyFables: state.fetchMyFables,
      fetchSavedFables: state.fetchSavedFables,
      createFable: state.createFable,
      updateFable: state.updateFable,
      deleteFable: state.deleteFable,
      publishFable: state.publishFable,
      unpublishFable: state.unpublishFable,
      createChapter: state.createChapter,
      updateChapter: state.updateChapter,
      deleteChapter: state.deleteChapter,
      reorderChapters: state.reorderChapters,
      likeFable: state.likeFable,
      unlikeFable: state.unlikeFable,
      saveFable: state.saveFable,
      unsaveFable: state.unsaveFable,
      reportFable: state.reportFable,
      setCurrentFable: state.setCurrentFable,
    }))
  );

export const useWeeklyActions = () =>
  useFablesStore(
    useShallow((state) => ({
      weeklyQuestion: state.weeklyQuestion,
      weeklyAnswers: state.weeklyAnswers,
      myWeeklyAnswer: state.myWeeklyAnswer,
      myReactions: state.myReactions,
      fetchWeeklyQuestion: state.fetchWeeklyQuestion,
      fetchWeeklyAnswers: state.fetchWeeklyAnswers,
      submitWeeklyAnswer: state.submitWeeklyAnswer,
      updateWeeklyAnswer: state.updateWeeklyAnswer,
      deleteWeeklyAnswer: state.deleteWeeklyAnswer,
      addReaction: state.addReaction,
      removeReaction: state.removeReaction,
      reportAnswer: state.reportAnswer,
    }))
  );

