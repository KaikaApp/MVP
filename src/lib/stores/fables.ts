import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { useShallow } from "zustand/react/shallow";
import type {
  Fable,
  FableChapter,
  FableCardData,
  FableFilters,
  WeeklyQuestion,
  WeeklyAnswer,
  WeeklyReactionType,
} from "@/lib/fables/types";
import { generateUniqueSlug } from "@/lib/utils/slug";
import {
  composeBody,
  countWords,
  excerptOf,
  readingMinutes,
  sanitizeSearch,
  toPlainText,
} from "@/lib/fables/content";
import { fetchPublicProfiles } from "@/lib/shared/public-profiles";
import { localDay } from "@/lib/shared/local-day";
import {
  communityErrorMessage,
  isUniqueViolation,
  reportContent,
  type ReportReasonKey,
} from "@/lib/shared/moderation";

// ============================================
// FABLES STORE
// Tables communes avec le mobile : fables (author_id, body, theme, emotion,
// reader_question), fable_chapters, fable_likes, fable_favorites,
// weekly_questions (content), weekly_answers (owner_id, is_anonymous) pour
// les écritures et sa propre réponse, weekly_answers_for_reading pour le fil.
// ============================================

/** État d'une fable vu par l'utilisateur courant (lecteur). */
export interface FableViewerState {
  isLiked: boolean;
  isSaved: boolean;
  authorName: string;
  isAuthor: boolean;
}

type ChapterRow = Pick<FableChapter, "id" | "title" | "content" | "order">;
type FableRow = Fable & { chapters?: ChapterRow[] };

const FABLE_READING_VIEW = "fables_for_reading";
const ANONYMITY_UNAVAILABLE = "La publication anonyme est indisponible sur ce serveur.";

const ANONYMOUS_NAME = "Anonyme";
const AUTHOR_FALLBACK = "Auteur";

/** Message lisible pour une erreur Supabase (garde-fous communautaires inclus). */
function errorMessage(error: unknown): string {
  return (
    communityErrorMessage(error) ??
    (error && typeof error === "object" && "message" in error
      ? String((error as { message: unknown }).message)
      : "Une erreur est survenue.")
  );
}

function sortChapters<T extends { order: number }>(chapters: T[] | null | undefined): T[] {
  return [...(chapters ?? [])].sort((a, b) => a.order - b.order);
}

/**
 * Normalise une fable lue en base : les fables du mobile n'ont ni chapitre,
 * ni compteur de mots, ni extrait ; on les déduit de `body`.
 */
function normalizeFable<T extends FableRow>(row: T): T {
  const body = row.body ?? "";
  const words = row.word_count || countWords(body);
  return {
    ...row,
    body,
    word_count: words,
    reading_time: row.reading_time || (words > 0 ? readingMinutes(words) : 0),
  };
}

function toCardData(
  row: FableRow,
  names: Map<string, string>,
  likes: Set<string>,
  saves: Set<string>
): FableCardData {
  const fable = normalizeFable(row);
  const firstChapter = sortChapters(row.chapters)[0];
  const excerpt =
    fable.excerpt?.trim() ||
    excerptOf(toPlainText(firstChapter?.content) || fable.body, 200);
  return {
    ...fable,
    chapters: undefined,
    isLiked: likes.has(fable.id),
    isSaved: saves.has(fable.id),
    authorName: fable.is_anonymous
      ? ANONYMOUS_NAME
      : (fable.author_id && names.get(fable.author_id)) || AUTHOR_FALLBACK,
    firstChapterExcerpt: excerpt,
  } as FableCardData;
}

async function authorNames(
  supabase: ReturnType<typeof createClient>,
  fables: Array<Pick<Fable, "author_id" | "is_anonymous">>
): Promise<Map<string, string>> {
  const profiles = await fetchPublicProfiles(
    supabase,
    fables.flatMap((f) => !f.is_anonymous && f.author_id ? [f.author_id] : [])
  );
  const names = new Map<string, string>();
  profiles.forEach((p, id) => {
    if (p.firstName) names.set(id, p.firstName);
  });
  return names;
}

/**
 * Ligne weekly_answers (sa propre réponse) ou weekly_answers_for_reading (le
 * fil) → WeeklyAnswer. La vue ne donne owner_id que pour une réponse signée ou
 * pour la sienne, et remplace les colonnes de modération par is_mine.
 */
interface WeeklyAnswerRow {
  id: string;
  question_id: string;
  owner_id: string | null;
  user_id?: string | null;
  is_mine?: boolean | null;
  content: string;
  is_anonymous: boolean | null;
  is_hidden?: boolean | null;
  reports_count?: number | null;
  reactions_heart: number | null;
  reactions_sparkle: number | null;
  reactions_seedling: number | null;
  created_at: string;
  updated_at: string;
}

/** Sa propre réponse, lue ou écrite dans la table (lisible par elle seule). */
const WEEKLY_ANSWER_COLUMNS =
  "id, question_id, owner_id, user_id, content, is_anonymous, is_hidden, reports_count, reactions_heart, reactions_sparkle, reactions_seedling, created_at, updated_at";

/** Le fil communautaire, lu dans la vue qui masque l'autrice des réponses anonymes. */
const WEEKLY_READING_COLUMNS =
  "id, question_id, owner_id, is_mine, content, is_anonymous, reactions_heart, reactions_sparkle, reactions_seedling, created_at, updated_at";

function toWeeklyAnswer(
  row: WeeklyAnswerRow,
  authorName?: string | null,
  isMine = row.is_mine ?? false
): WeeklyAnswer {
  return {
    id: row.id,
    owner_id: row.owner_id ?? row.user_id ?? null,
    isMine,
    question_id: row.question_id,
    content: row.content,
    is_anonymous: row.is_anonymous ?? true,
    authorName: row.is_anonymous === false ? authorName ?? null : null,
    is_hidden: Boolean(row.is_hidden),
    reports_count: row.reports_count ?? 0,
    reactions: {
      heart: row.reactions_heart ?? 0,
      sparkle: row.reactions_sparkle ?? 0,
      seedling: row.reactions_seedling ?? 0,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function bumpReaction(answer: WeeklyAnswer, type: WeeklyReactionType, delta: number): WeeklyAnswer {
  return {
    ...answer,
    reactions: {
      ...answer.reactions,
      [type]: Math.max(0, (answer.reactions[type] ?? 0) + delta),
    },
  };
}

/** Champs qu'un auteur peut écrire sur sa fable. */
export type FableInput = Partial<
  Pick<
    Fable,
    | "title"
    | "category"
    | "cover_image"
    | "excerpt"
    | "is_anonymous"
    | "is_published"
    | "published_at"
    | "theme"
    | "emotion"
    | "reader_question"
    | "body"
    | "word_count"
    | "reading_time"
  >
>;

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
  fetchFableViewerState: (fable: Fable) => Promise<FableViewerState>;
  fetchChapters: (fableId: string) => Promise<FableChapter[]>;
  fetchMyFables: () => Promise<void>;
  fetchSavedFables: () => Promise<void>;

  createFable: (fable: FableInput, chapters: Partial<FableChapter>[]) => Promise<Fable | null>;
  updateFable: (id: string, fable: FableInput) => Promise<Fable | null>;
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
  /** Retire du fil les fables d'un auteur qu'on vient de bloquer. */
  forgetBlockedFable: (fableId: string, authorId: string | null) => void;

  // Filtres
  setFilters: (filters: Partial<FableFilters>) => void;
  resetFilters: () => void;

  // === Actions Question de la semaine ===
  fetchWeeklyQuestion: () => Promise<void>;
  fetchWeeklyAnswers: () => Promise<void>;
  submitWeeklyAnswer: (content: string, isAnonymous?: boolean) => Promise<WeeklyAnswer | null>;
  updateWeeklyAnswer: (content: string, isAnonymous?: boolean) => Promise<WeeklyAnswer | null>;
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

/** Jeton de la dernière requête du fil : ignore les réponses périmées. */
let feedRequestId = 0;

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
    const { filters, page } = get();
    const requestId = ++feedRequestId;

    if (reset) {
      set({ loading: true, page: 0, fables: [], hasMore: true });
    } else {
      set({ loadingMore: true });
    }

    const supabase = createClient();
    const currentPage = reset ? 0 : page;

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // La RLS (fables_select_visible) retire déjà brouillons d'autrui,
      // contenus masqués et auteurs bloqués ; is_published écarte en plus mes
      // propres brouillons du fil public.
      let query = supabase
        .from(FABLE_READING_VIEW)
        .select(`*, chapters:fable_chapters(id, title, content, order)`)
        .eq("is_published", true);

      if (filters.category) query = query.eq("category", filters.category);
      if (filters.theme) query = query.eq("theme", filters.theme);
      if (filters.emotion) query = query.eq("emotion", filters.emotion);

      const search = filters.searchQuery ? sanitizeSearch(filters.searchQuery) : "";
      if (search) {
        query = query.or(
          `title.ilike.%${search}%,excerpt.ilike.%${search}%,body.ilike.%${search}%`
        );
      }

      if (filters.length === "short") {
        query = query.lte("word_count", 1000);
      } else if (filters.length === "medium") {
        query = query.gt("word_count", 1000).lte("word_count", 5000);
      } else if (filters.length === "long") {
        query = query.gt("word_count", 5000);
      }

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
          query = query
            .order("published_at", { ascending: false, nullsFirst: false })
            .order("created_at", { ascending: false });
      }

      query = query.range(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE - 1);

      const { data, error } = await query;
      if (error) throw error;
      const rows = (data ?? []) as FableRow[];

      let likes = new Set<string>();
      let saves = new Set<string>();
      if (user && rows.length > 0) {
        const ids = rows.map((f) => f.id);
        const [likesRes, savesRes] = await Promise.all([
          supabase.from("fable_likes").select("fable_id").eq("user_id", user.id).in("fable_id", ids),
          supabase
            .from("fable_favorites")
            .select("fable_id")
            .eq("user_id", user.id)
            .in("fable_id", ids),
        ]);
        likes = new Set((likesRes.data ?? []).map((l) => l.fable_id as string));
        saves = new Set((savesRes.data ?? []).map((s) => s.fable_id as string));
      }

      const names = await authorNames(supabase, rows);
      const newFables = rows.map((row) => toCardData(row, names, likes, saves));

      if (requestId !== feedRequestId) return;
      set({
        fables: reset ? newFables : [...get().fables, ...newFables],
        page: currentPage + 1,
        hasMore: rows.length === PAGE_SIZE,
        loading: false,
        loadingMore: false,
        error: null,
      });
    } catch (error) {
      if (requestId !== feedRequestId) return;
      set({ loading: false, loadingMore: false, error: errorMessage(error) });
    }
  },

  fetchFableBySlug: async (slug) => {
    set({ loading: true, error: null });
    const supabase = createClient();

    const { data, error } = await supabase
      .from(FABLE_READING_VIEW)
      .select(`*, chapters:fable_chapters(*)`)
      .eq("slug", slug)
      .maybeSingle();

    if (error || !data) {
      set({ loading: false, error: error ? errorMessage(error) : "Fable introuvable", currentFable: null, chapters: [] });
      return null;
    }

    const row = data as Fable & { chapters?: FableChapter[] };
    const chapters = sortChapters(row.chapters);
    const fable = normalizeFable({ ...row, chapters });
    set({ currentFable: fable, chapters, loading: false });
    return fable;
  },

  fetchFableViewerState: async (fable) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const [likeRes, saveRes, names] = await Promise.all([
      user
        ? supabase
            .from("fable_likes")
            .select("fable_id")
            .eq("user_id", user.id)
            .eq("fable_id", fable.id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      user
        ? supabase
            .from("fable_favorites")
            .select("fable_id")
            .eq("user_id", user.id)
            .eq("fable_id", fable.id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      authorNames(supabase, [fable]),
    ]);

    return {
      isLiked: Boolean(likeRes.data),
      isSaved: Boolean(saveRes.data),
      authorName: fable.is_anonymous
        ? ANONYMOUS_NAME
        : (fable.author_id && names.get(fable.author_id)) || AUTHOR_FALLBACK,
      isAuthor: Boolean(user && user.id === fable.author_id),
    };
  },

  fetchChapters: async (fableId) => {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("fable_chapters")
      .select("*")
      .eq("fable_id", fableId)
      .order("order", { ascending: true });

    if (error) {
      set({ error: errorMessage(error) });
      return [];
    }

    set({ chapters: data || [] });
    return data || [];
  },

  fetchMyFables: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      set({ loading: false, error: "Non authentifié" });
      return;
    }

    const { data, error } = await supabase
      .from("fables")
      .select("*")
      .eq("author_id", user.id)
      .order("updated_at", { ascending: false });

    if (error) {
      set({ loading: false, error: errorMessage(error) });
      return;
    }

    set({ myFables: ((data ?? []) as Fable[]).map(normalizeFable), loading: false });
  },

  fetchSavedFables: async () => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      set({ loading: false, error: "Non authentifié" });
      return;
    }

    const { data, error } = await supabase
      .from("fable_favorites")
      .select(`created_at, fable:${FABLE_READING_VIEW}(*, chapters:fable_chapters(id, title, content, order))`)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      set({ loading: false, error: errorMessage(error) });
      return;
    }

    // Une fable supprimée, masquée ou d'un auteur bloqué revient à null.
    const rows = (data ?? [])
      .map((d) => d.fable as unknown as FableRow | null)
      .filter((f): f is FableRow => Boolean(f));
    const names = await authorNames(supabase, rows);
    const saves = new Set(rows.map((r) => r.id));
    const savedFables = rows.map((row) => toCardData(row, names, new Set(), saves));

    set({ savedFables, loading: false });
  },

  // === Create/Update/Delete Fables ===
  createFable: async (fable, chapters) => {
    set({ loading: true, error: null });
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      set({ loading: false, error: "Non authentifié" });
      return null;
    }

    if (fable.is_anonymous) {
      const { error } = await supabase.from(FABLE_READING_VIEW).select("id").limit(0);
      if (error) {
        set({ loading: false, error: ANONYMITY_UNAVAILABLE });
        return null;
      }
    }

    const slug = generateUniqueSlug(fable.title || "fable");
    const normalizedChapters = chapters.map((c, i) => ({
      title: c.title || `Chapitre ${i + 1}`,
      content: c.content || "",
      order: i,
    }));
    // body est écrit dès l'INSERT : le mobile le lit, et le filtre de termes
    // (check_community_text) l'examine avant que les chapitres n'existent.
    const body = fable.body ?? composeBody(normalizedChapters);
    const wordCount = countWords(body);

    const { data: newFable, error: fableError } = await supabase
      .from("fables")
      .insert({
        ...fable,
        author_id: user.id,
        slug,
        body,
        word_count: wordCount,
        reading_time: readingMinutes(wordCount),
        is_published: fable.is_published ?? false,
      })
      .select()
      .single();

    if (fableError || !newFable) {
      set({ loading: false, error: errorMessage(fableError) });
      return null;
    }

    if (normalizedChapters.length > 0) {
      const { error: chaptersError } = await supabase
        .from("fable_chapters")
        .insert(normalizedChapters.map((c) => ({ ...c, fable_id: newFable.id })));

      if (chaptersError) {
        console.error("Erreur création chapitres:", chaptersError);
      }
    }

    const created = normalizeFable(newFable as Fable);
    set({ myFables: [created, ...get().myFables], loading: false });
    return created;
  },

  updateFable: async (id, fable) => {
    set({ loading: true, error: null });
    const supabase = createClient();

    if (fable.is_anonymous) {
      const { error } = await supabase.from(FABLE_READING_VIEW).select("id").limit(0);
      if (error) {
        set({ loading: false, error: ANONYMITY_UNAVAILABLE });
        return null;
      }
    }

    const patch: Record<string, unknown> = { ...fable, updated_at: new Date().toISOString() };
    if (typeof fable.body === "string") {
      const words = countWords(fable.body);
      patch.word_count = words;
      patch.reading_time = readingMinutes(words);
    }

    const { data, error } = await supabase
      .from("fables")
      .update(patch)
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      set({ loading: false, error: errorMessage(error) });
      return null;
    }

    const updated = normalizeFable(data as Fable);
    set({
      myFables: get().myFables.map((f) => (f.id === id ? updated : f)),
      currentFable: get().currentFable?.id === id ? updated : get().currentFable,
      loading: false,
    });

    return updated;
  },

  deleteFable: async (id) => {
    set({ loading: true, error: null });
    const supabase = createClient();

    const { error } = await supabase.from("fables").delete().eq("id", id);

    if (error) {
      set({ loading: false, error: errorMessage(error) });
      return false;
    }

    set({
      myFables: get().myFables.filter((f) => f.id !== id),
      fables: get().fables.filter((f) => f.id !== id),
      loading: false,
    });

    return true;
  },

  publishFable: async (id) => {
    const result = await get().updateFable(id, {
      is_published: true,
      published_at: new Date().toISOString(),
    });
    return result !== null;
  },

  unpublishFable: async (id) => {
    const result = await get().updateFable(id, { is_published: false });
    return result !== null;
  },

  // === Chapters ===
  createChapter: async (chapter) => {
    const supabase = createClient();

    const { data, error } = await supabase.from("fable_chapters").insert(chapter).select().single();

    if (error) {
      set({ error: errorMessage(error) });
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
      set({ error: errorMessage(error) });
      return null;
    }

    set({ chapters: get().chapters.map((c) => (c.id === id ? data : c)) });
    return data;
  },

  deleteChapter: async (id) => {
    const supabase = createClient();

    const { error } = await supabase.from("fable_chapters").delete().eq("id", id);

    if (error) {
      set({ error: errorMessage(error) });
      return false;
    }

    set({ chapters: get().chapters.filter((c) => c.id !== id) });
    return true;
  },

  reorderChapters: async (_fableId, chapterIds) => {
    const supabase = createClient();

    const results = await Promise.all(
      chapterIds.map((id, order) => supabase.from("fable_chapters").update({ order }).eq("id", id))
    );

    if (results.some((r) => r.error)) {
      set({ error: "Erreur lors de la réorganisation" });
      return false;
    }

    const chapters = get().chapters.map((c) => {
      const order = chapterIds.indexOf(c.id);
      return order >= 0 ? { ...c, order } : c;
    });
    set({ chapters: sortChapters(chapters) });
    return true;
  },

  // === Interactions ===
  likeFable: async (fableId) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;

    const toggle = (liked: boolean, delta: number) =>
      set({
        fables: get().fables.map((f) =>
          f.id === fableId ? { ...f, isLiked: liked, likes_count: Math.max(0, f.likes_count + delta) } : f
        ),
      });

    toggle(true, 1);
    const { error } = await supabase.from("fable_likes").insert({ user_id: user.id, fable_id: fableId });

    // Déjà aimée (autre onglet, mobile) : l'intention est satisfaite.
    if (error && !isUniqueViolation(error)) {
      toggle(false, -1);
      return false;
    }
    return true;
  },

  unlikeFable: async (fableId) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;

    const toggle = (liked: boolean, delta: number) =>
      set({
        fables: get().fables.map((f) =>
          f.id === fableId ? { ...f, isLiked: liked, likes_count: Math.max(0, f.likes_count + delta) } : f
        ),
      });

    toggle(false, -1);
    const { error } = await supabase
      .from("fable_likes")
      .delete()
      .eq("user_id", user.id)
      .eq("fable_id", fableId);

    if (error) {
      toggle(true, 1);
      return false;
    }
    return true;
  },

  saveFable: async (fableId) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;

    const toggle = (saved: boolean, delta: number) =>
      set({
        fables: get().fables.map((f) =>
          f.id === fableId ? { ...f, isSaved: saved, saves_count: Math.max(0, f.saves_count + delta) } : f
        ),
      });

    toggle(true, 1);
    const { error } = await supabase
      .from("fable_favorites")
      .insert({ user_id: user.id, fable_id: fableId });

    if (error && !isUniqueViolation(error)) {
      toggle(false, -1);
      return false;
    }
    return true;
  },

  unsaveFable: async (fableId) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;

    const previousSaved = get().savedFables;
    set({
      fables: get().fables.map((f) =>
        f.id === fableId ? { ...f, isSaved: false, saves_count: Math.max(0, f.saves_count - 1) } : f
      ),
      savedFables: previousSaved.filter((f) => f.id !== fableId),
    });

    const { error } = await supabase
      .from("fable_favorites")
      .delete()
      .eq("user_id", user.id)
      .eq("fable_id", fableId);

    if (error) {
      set({
        fables: get().fables.map((f) =>
          f.id === fableId ? { ...f, isSaved: true, saves_count: f.saves_count + 1 } : f
        ),
        savedFables: previousSaved,
      });
      return false;
    }
    return true;
  },

  reportFable: async (fableId, reason, details) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;
    try {
      await reportContent(supabase, user.id, { kind: "fable", id: fableId }, reason as ReportReasonKey, details);
      return true;
    } catch {
      return false;
    }
  },

  forgetBlockedFable: (fableId, authorId) => {
    const keep = (fable: Fable) => fable.id !== fableId && (
      !authorId || fable.is_anonymous || fable.author_id !== authorId
    );
    set({
      fables: get().fables.filter(keep),
      savedFables: get().savedFables.filter(keep),
    });
  },

  // === Filtres ===
  setFilters: (newFilters) => {
    set({ filters: { ...get().filters, ...newFilters } });
    get().fetchFables(true);
  },

  resetFilters: () => {
    set({ filters: DEFAULT_FILTERS });
    get().fetchFables(true);
  },

  // === Question de la semaine ===
  fetchWeeklyQuestion: async () => {
    const supabase = createClient();

    // Même règle que le mobile : la dernière question dont la semaine a
    // commencé (les questions sont semées à l'avance).
    const { data, error } = await supabase
      .from("weekly_questions")
      .select("*")
      .lte("week_start", localDay())
      .order("week_start", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      set({ error: errorMessage(error) });
      return;
    }

    set({ weeklyQuestion: (data as WeeklyQuestion | null) ?? null, myWeeklyAnswer: null });
    if (!data) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: mine } = await supabase
      .from("weekly_answers")
      .select(WEEKLY_ANSWER_COLUMNS)
      .eq("question_id", data.id)
      .eq("owner_id", user.id)
      .maybeSingle();

    set({ myWeeklyAnswer: mine ? toWeeklyAnswer(mine as WeeklyAnswerRow, null, true) : null });
  },

  fetchWeeklyAnswers: async () => {
    const { weeklyQuestion } = get();
    if (!weeklyQuestion) return;

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // La vue écarte déjà les réponses masquées par la modération ou par le
    // lecteur, et les réponses signées des comptes qu'il a bloqués.
    const answersRes = await supabase
      .from("weekly_answers_for_reading")
      .select(WEEKLY_READING_COLUMNS)
      .eq("question_id", weeklyQuestion.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (answersRes.error) {
      set({ error: errorMessage(answersRes.error) });
      return;
    }

    const rows = (answersRes.data ?? []) as WeeklyAnswerRow[];

    const profiles = await fetchPublicProfiles(
      supabase,
      rows.flatMap((r) => (r.is_anonymous === false && r.owner_id ? [r.owner_id] : []))
    );
    const answers = rows.map((r) =>
      toWeeklyAnswer(r, r.owner_id ? profiles.get(r.owner_id)?.firstName : null)
    );
    set({ weeklyAnswers: answers });

    if (user && answers.length > 0) {
      const { data: reactions } = await supabase
        .from("weekly_user_reactions")
        .select("answer_id, reaction_type")
        .eq("user_id", user.id)
        .in(
          "answer_id",
          answers.map((a) => a.id)
        );

      const myReactions: Record<string, WeeklyReactionType[]> = {};
      (reactions ?? []).forEach((r) => {
        (myReactions[r.answer_id] ??= []).push(r.reaction_type as WeeklyReactionType);
      });
      set({ myReactions });
    }
  },

  submitWeeklyAnswer: async (content, isAnonymous = true) => {
    const { weeklyQuestion } = get();
    if (!weeklyQuestion) return null;

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    // Même écriture que le mobile : une réponse par personne et par question.
    const { data, error } = await supabase
      .from("weekly_answers")
      .upsert(
        {
          question_id: weeklyQuestion.id,
          owner_id: user.id,
          content: content.trim(),
          is_anonymous: isAnonymous,
        },
        { onConflict: "owner_id,question_id" }
      )
      .select(WEEKLY_ANSWER_COLUMNS)
      .single();

    if (error || !data) {
      set({ error: errorMessage(error) });
      return null;
    }

    const profiles = isAnonymous ? new Map() : await fetchPublicProfiles(supabase, [user.id]);
    const answer = toWeeklyAnswer(data as WeeklyAnswerRow, profiles.get(user.id)?.firstName, true);
    const others = get().weeklyAnswers.filter((a) => a.id !== answer.id);
    set({
      myWeeklyAnswer: answer,
      weeklyAnswers: [answer, ...others],
      weeklyQuestion:
        others.length === get().weeklyAnswers.length
          ? { ...weeklyQuestion, answers_count: weeklyQuestion.answers_count + 1 }
          : weeklyQuestion,
    });

    return answer;
  },

  updateWeeklyAnswer: async (content, isAnonymous) => {
    const { myWeeklyAnswer } = get();
    if (!myWeeklyAnswer) return null;

    const supabase = createClient();
    const anonymous = isAnonymous ?? myWeeklyAnswer.is_anonymous;

    const { data, error } = await supabase
      .from("weekly_answers")
      .update({ content: content.trim(), is_anonymous: anonymous })
      .eq("id", myWeeklyAnswer.id)
      .select(WEEKLY_ANSWER_COLUMNS)
      .single();

    if (error || !data) {
      set({ error: errorMessage(error) });
      return null;
    }

    const row = data as WeeklyAnswerRow;
    const ownerId = row.owner_id ?? myWeeklyAnswer.owner_id;
    const profiles =
      anonymous || !ownerId ? new Map() : await fetchPublicProfiles(supabase, [ownerId]);
    const answer = toWeeklyAnswer(row, ownerId ? profiles.get(ownerId)?.firstName : null, true);
    set({
      myWeeklyAnswer: answer,
      weeklyAnswers: get().weeklyAnswers.map((a) => (a.id === answer.id ? answer : a)),
    });

    return answer;
  },

  deleteWeeklyAnswer: async () => {
    const { myWeeklyAnswer, weeklyQuestion } = get();
    if (!myWeeklyAnswer) return false;

    const supabase = createClient();
    const { error } = await supabase.from("weekly_answers").delete().eq("id", myWeeklyAnswer.id);

    if (error) {
      set({ error: errorMessage(error) });
      return false;
    }

    set({
      myWeeklyAnswer: null,
      weeklyAnswers: get().weeklyAnswers.filter((a) => a.id !== myWeeklyAnswer.id),
      weeklyQuestion: weeklyQuestion
        ? { ...weeklyQuestion, answers_count: Math.max(0, weeklyQuestion.answers_count - 1) }
        : weeklyQuestion,
    });

    return true;
  },

  addReaction: async (answerId, type) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;

    const apply = (delta: number) => {
      const current = get().myReactions[answerId] ?? [];
      set({
        myReactions: {
          ...get().myReactions,
          [answerId]: delta > 0 ? [...current, type] : current.filter((r) => r !== type),
        },
        weeklyAnswers: get().weeklyAnswers.map((a) =>
          a.id === answerId ? bumpReaction(a, type, delta) : a
        ),
      });
    };

    apply(1);
    const { error } = await supabase
      .from("weekly_user_reactions")
      .insert({ user_id: user.id, answer_id: answerId, reaction_type: type });

    if (error && !isUniqueViolation(error)) {
      apply(-1);
      return false;
    }
    return true;
  },

  removeReaction: async (answerId, type) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;

    const apply = (delta: number) => {
      const current = get().myReactions[answerId] ?? [];
      set({
        myReactions: {
          ...get().myReactions,
          [answerId]: delta > 0 ? [...current, type] : current.filter((r) => r !== type),
        },
        weeklyAnswers: get().weeklyAnswers.map((a) =>
          a.id === answerId ? bumpReaction(a, type, delta) : a
        ),
      });
    };

    apply(-1);
    const { error } = await supabase
      .from("weekly_user_reactions")
      .delete()
      .eq("user_id", user.id)
      .eq("answer_id", answerId)
      .eq("reaction_type", type);

    if (error) {
      apply(1);
      return false;
    }
    return true;
  },

  reportAnswer: async (answerId, reason, details) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;
    try {
      await reportContent(
        supabase,
        user.id,
        { kind: "weekly_answer", id: answerId },
        reason as ReportReasonKey,
        details
      );
      return true;
    } catch {
      return false;
    }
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
      fetchFableViewerState: state.fetchFableViewerState,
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
      forgetBlockedFable: state.forgetBlockedFable,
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
      error: state.error,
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
