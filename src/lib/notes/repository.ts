/**
 * Accès Supabase à `public.notes`, au format du mobile.
 *
 * Toutes les écritures passent par ici : c'est le seul endroit qui sait
 * qu'il faut fournir `updated_at` en UTC, sérialiser `tags` / `media_items`
 * en texte JSON, et remettre `content_rich` en cohérence quand `content`
 * change (contrat : tout client qui écrit `content` réécrit `content_rich`
 * ou le met à `null`).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  newNoteId,
  noteFromRow,
  serializeMediaItems,
  serializeTags,
  type ContentRichV1,
  type Note,
  type NoteEmotion,
  type NoteMediaItem,
  type NoteRow,
} from "@/lib/notes/model";
import { removeAllMediaOfNote } from "@/lib/notes/media";

/** Colonnes chargées pour les listes (sans la mise en forme, plus lourde). */
export const NOTE_LIST_COLUMNS =
  "id,owner_id,binder_id,title,content,tags,emotion,is_favorite,is_archived,deleted_at,created_at,updated_at,media_items,journal_date,story_question";

const PAGE = 1000;

export class NoteConflictError extends Error {
  constructor(message = "Une note existe déjà pour ce jour ou cette question.") {
    super(message);
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

/** Messages lisibles pour les erreurs PostgREST les plus probables. */
export function describeNotesError(error: { code?: string | null; message?: string | null } | null | undefined): string {
  const code = error?.code ?? "";
  if (code === "42501") return "Accès refusé : vérifie que tu es bien connecté(e).";
  if (code === "23505") return "Une note existe déjà pour ce jour ou cette question.";
  if (code === "PGRST204" || code === "42703") {
    return "La base n'est pas encore à jour (migration de parité web/mobile à appliquer).";
  }
  return error?.message || "Une erreur est survenue.";
}

/** Toutes les notes de la personne (par lots, PostgREST plafonne à 1000 lignes). */
export async function fetchAllNotes(supabase: SupabaseClient, ownerId: string): Promise<Note[]> {
  const out: Note[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("notes")
      .select(NOTE_LIST_COLUMNS)
      .eq("owner_id", ownerId)
      .order("updated_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(describeNotesError(error));
    const rows = (data ?? []) as unknown as NoteRow[];
    out.push(...rows.map(noteFromRow));
    if (rows.length < PAGE) break;
  }
  return out;
}

/** Une note complète (avec `content_rich`). */
export async function fetchNote(supabase: SupabaseClient, id: string): Promise<Note | null> {
  const { data, error } = await supabase.from("notes").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(describeNotesError(error));
  return data ? noteFromRow(data as NoteRow) : null;
}

export interface NoteDraft {
  id?: string;
  ownerId: string;
  title?: string;
  content?: string;
  contentRich?: ContentRichV1 | null;
  tags?: string[];
  emotion?: NoteEmotion | null;
  binderId?: string | null;
  isFavorite?: boolean;
  isArchived?: boolean;
  media?: NoteMediaItem[];
  journalDate?: string | null;
  storyQuestion?: string | null;
  createdAt?: string;
}

export async function insertNote(supabase: SupabaseClient, draft: NoteDraft): Promise<Note> {
  const now = nowIso();
  const row = {
    id: draft.id ?? newNoteId(),
    owner_id: draft.ownerId,
    binder_id: draft.binderId ?? null,
    title: draft.title ?? "",
    content: draft.content ?? "",
    content_rich: draft.contentRich ?? null,
    tags: serializeTags(draft.tags ?? []),
    emotion: draft.emotion ?? null,
    is_favorite: draft.isFavorite ?? false,
    is_archived: draft.isArchived ?? false,
    deleted_at: null,
    created_at: draft.createdAt ?? now,
    updated_at: now,
    media_items: serializeMediaItems(draft.media ?? []),
    journal_date: draft.journalDate ?? null,
    story_question: draft.storyQuestion ?? null,
  };
  const { data, error } = await supabase.from("notes").insert(row).select("*").single();
  if (error) {
    if (error.code === "23505") throw new NoteConflictError();
    throw new Error(describeNotesError(error));
  }
  return noteFromRow(data as NoteRow);
}

export interface NotePatch {
  title?: string;
  content?: string;
  contentRich?: ContentRichV1 | null;
  tags?: string[];
  emotion?: NoteEmotion | null;
  binderId?: string | null;
  isFavorite?: boolean;
  isArchived?: boolean;
  deletedAt?: string | null;
  media?: NoteMediaItem[];
  journalDate?: string | null;
  storyQuestion?: string | null;
}

function patchToRow(patch: NotePatch): Record<string, unknown> {
  const row: Record<string, unknown> = { updated_at: nowIso() };
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.content !== undefined) {
    row.content = patch.content;
    // Contrat : écrire `content` impose de réécrire `content_rich` ou de le vider.
    row.content_rich = patch.contentRich ?? null;
  } else if (patch.contentRich !== undefined) {
    row.content_rich = patch.contentRich;
  }
  if (patch.tags !== undefined) row.tags = serializeTags(patch.tags);
  if (patch.emotion !== undefined) row.emotion = patch.emotion;
  if (patch.binderId !== undefined) row.binder_id = patch.binderId;
  if (patch.isFavorite !== undefined) row.is_favorite = patch.isFavorite;
  if (patch.isArchived !== undefined) row.is_archived = patch.isArchived;
  if (patch.deletedAt !== undefined) row.deleted_at = patch.deletedAt;
  if (patch.media !== undefined) row.media_items = serializeMediaItems(patch.media);
  if (patch.journalDate !== undefined) row.journal_date = patch.journalDate;
  if (patch.storyQuestion !== undefined) row.story_question = patch.storyQuestion;
  return row;
}

export async function updateNote(supabase: SupabaseClient, id: string, patch: NotePatch): Promise<Note> {
  const { data, error } = await supabase.from("notes").update(patchToRow(patch)).eq("id", id).select("*").single();
  if (error) {
    if (error.code === "23505") throw new NoteConflictError();
    throw new Error(describeNotesError(error));
  }
  return noteFromRow(data as NoteRow);
}

/** Même modification sur plusieurs notes (ex. détacher les notes d'un classeur). */
export async function updateNotes(supabase: SupabaseClient, ids: string[], patch: NotePatch): Promise<void> {
  if (ids.length === 0) return;
  for (let i = 0; i < ids.length; i += 200) {
    const { error } = await supabase.from("notes").update(patchToRow(patch)).in("id", ids.slice(i, i + 200));
    if (error) throw new Error(describeNotesError(error));
  }
}

/** Corbeille : suppression logique, réversible, propagée au mobile. */
export function trashNote(supabase: SupabaseClient, id: string) {
  return updateNote(supabase, id, { deletedAt: nowIso() });
}

export function restoreNote(supabase: SupabaseClient, id: string) {
  return updateNote(supabase, id, { deletedAt: null });
}

/**
 * Suppression définitive : la ligne serveur d'abord (comme `purgeNote` du
 * mobile), puis les fichiers joints.
 */
export async function purgeNote(supabase: SupabaseClient, ownerId: string, id: string): Promise<void> {
  const { error } = await supabase.from("notes").delete().eq("id", id);
  if (error) throw new Error(describeNotesError(error));
  await removeAllMediaOfNote(supabase, ownerId, id);
}

/* ------------------------------------------------------------------ */
/* Notes rattachées à un jour (journal) ou à une question (récit)      */
/* ------------------------------------------------------------------ */

/** Note du jour, hors corbeille. */
export async function fetchJournalNote(supabase: SupabaseClient, ownerId: string, day: string): Promise<Note | null> {
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("journal_date", day)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) throw new Error(describeNotesError(error));
  return data ? noteFromRow(data as NoteRow) : null;
}

/** Notes du journal entre deux jours inclus (comparaison lexicographique `yyyy-MM-dd`). */
export async function fetchJournalNotesBetween(
  supabase: SupabaseClient,
  ownerId: string,
  fromDay: string,
  toDay: string
): Promise<Note[]> {
  const { data, error } = await supabase
    .from("notes")
    .select(NOTE_LIST_COLUMNS)
    .eq("owner_id", ownerId)
    .not("journal_date", "is", null)
    .gte("journal_date", fromDay)
    .lte("journal_date", toDay)
    .is("deleted_at", null)
    .order("journal_date", { ascending: true });
  if (error) throw new Error(describeNotesError(error));
  return ((data ?? []) as unknown as NoteRow[]).map(noteFromRow);
}

/**
 * L'index unique `(owner_id, journal_date)` couvre aussi la corbeille : une
 * note du jour mise à la corbeille bloque la création d'une nouvelle. On la
 * restaure alors plutôt que d'échouer.
 */
async function reviveByUniqueKey(
  supabase: SupabaseClient,
  ownerId: string,
  column: "journal_date" | "story_question",
  value: string
): Promise<Note | null> {
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .eq("owner_id", ownerId)
    .eq(column, value)
    .maybeSingle();
  if (error || !data) return null;
  const note = noteFromRow(data as NoteRow);
  if (note.deletedAt) return restoreNote(supabase, note.id);
  return note;
}

/** Crée la note du jour, ou relit la gagnante en cas de course. */
export async function createJournalNote(
  supabase: SupabaseClient,
  draft: NoteDraft & { journalDate: string }
): Promise<Note> {
  try {
    return await insertNote(supabase, draft);
  } catch (e) {
    if (e instanceof NoteConflictError) {
      const winner = await reviveByUniqueKey(supabase, draft.ownerId, "journal_date", draft.journalDate);
      if (winner) return winner;
    }
    throw e;
  }
}

/**
 * Libère le jour d'une note de journal avant de la mettre à la corbeille :
 * « Effacer » une journée doit permettre d'en réécrire une neuve. La note
 * reste récupérable dans la corbeille, titrée par sa date (même convention
 * que la migration pour les doublons).
 */
export async function trashJournalNote(supabase: SupabaseClient, note: Note): Promise<void> {
  let title = note.title;
  if (!title.trim() && note.journalDate) {
    const [y, m, d] = note.journalDate.split("-");
    title = `Journal du ${d}/${m}/${y}`;
  }
  await updateNote(supabase, note.id, { journalDate: null, title, deletedAt: nowIso() });
}

/** Réponses du récit (hors corbeille). */
export async function fetchStoryNotes(supabase: SupabaseClient, ownerId: string): Promise<Note[]> {
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .eq("owner_id", ownerId)
    .not("story_question", "is", null)
    .is("deleted_at", null);
  if (error) throw new Error(describeNotesError(error));
  return ((data ?? []) as NoteRow[]).map(noteFromRow);
}

/** Note répondant à une question du récit, créée avec la question pour titre. */
export async function openOrCreateStoryAnswer(
  supabase: SupabaseClient,
  ownerId: string,
  question: { id: string; label: string }
): Promise<Note> {
  try {
    return await insertNote(supabase, { ownerId, title: question.label, content: "", storyQuestion: question.id });
  } catch (e) {
    if (e instanceof NoteConflictError) {
      const winner = await reviveByUniqueKey(supabase, ownerId, "story_question", question.id);
      if (winner) return winner;
    }
    throw e;
  }
}
