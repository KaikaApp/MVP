/**
 * Exports des écrits : TXT, PDF (impression du navigateur) et JSON de
 * portabilité au format de `DataExportService` (mobile,
 * Kaika/lib/core/services/data_export_service.dart).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { textToMinimalHtml } from "@/lib/journal/codec";
import {
  countWords,
  displayTitle,
  emotionFromStored,
  emotionInfo,
  noteFromRow,
  parseMediaItems,
  type Note,
  type NoteRow,
} from "@/lib/notes/model";
import { resolveRichContent } from "@/lib/notes/rich";
import { KAIDEX_ALL_ANIMALS } from "@/lib/kaidex/catalog";
import { fetchCompanions } from "@/lib/kaidex/repository";
import { animalerieExport, buildCollection, kaidexStatsFromNotes, type KaidexCompanionRow } from "@/lib/kaidex/unlock";

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function downloadBlob(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function safeFileName(value: string, fallback = "kaika"): string {
  const base = value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9-_ ]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase()
    .slice(0, 60);
  return base || fallback;
}

function stamp(): string {
  return new Date().toISOString().split("T")[0];
}

function formatLongDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short" }).format(d);
}

/**
 * Ouvre une fenêtre imprimable (« Enregistrer en PDF » du navigateur).
 * Tout le texte injecté est échappé ; le HTML des notes est déjà sanitisé.
 */
export function printHtmlDocument(opts: { title: string; bodyHtml: string }) {
  const win = window.open("", "_blank");
  if (!win) {
    window.alert("Le bloqueur de fenêtres surgissantes empêche l'export PDF. Autorise-le pour ce site.");
    return;
  }
  const title = escapeHtml(opts.title);
  win.document.write(`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>
  @page { size: A4; margin: 2cm; }
  body { font-family: Georgia, "Times New Roman", serif; color: #1f2937; line-height: 1.6; margin: 0; }
  h1 { font-size: 24pt; margin: 0 0 24px; padding-bottom: 12px; border-bottom: 2px solid #eee; }
  h2 { font-size: 16pt; margin: 28px 0 6px; }
  h3 { font-size: 13pt; margin: 18px 0 4px; }
  .meta { color: #6b7280; font-size: 10pt; margin-bottom: 12px; font-family: system-ui, sans-serif; }
  .note { page-break-inside: auto; margin-bottom: 32px; }
  .note + .note { border-top: 1px solid #eee; padding-top: 16px; }
  .chapter { page-break-before: always; }
  .chapter:first-of-type { page-break-before: auto; }
  img { max-width: 100%; }
  iframe, audio, video { display: none; }
  blockquote { border-left: 3px solid #ddd; margin-left: 0; padding-left: 12px; color: #4b5563; }
</style>
</head>
<body>
<h1>${title}</h1>
${opts.bodyHtml}
<script>window.onload = function () { setTimeout(function () { window.print(); }, 400); };</script>
</body>
</html>`);
  win.document.close();
}

/* ------------------------------------------------------------------ */
/* Notes → TXT / HTML                                                  */
/* ------------------------------------------------------------------ */

export function noteToText(note: Note): string {
  const lines: string[] = [displayTitle(note), formatLongDate(note.createdAt)];
  const emo = emotionInfo(note.emotion);
  if (emo) lines.push(`Humeur : ${emo.emoji} ${emo.label}`);
  if (note.tags.length) lines.push(`Tags : ${note.tags.join(", ")}`);
  lines.push("", note.content.trim());
  const media = note.media.filter((m) => m.type === "link" || m.type === "checklist" || m.type === "location");
  for (const m of media) {
    if (m.type === "link" && m.url) lines.push("", `Lien : ${m.url}`);
    if (m.type === "location") lines.push("", `Position : ${m.subtitle}`);
    if (m.type === "checklist" && m.checklistItems?.length) {
      lines.push("", "Checklist :", ...m.checklistItems.map((i) => `- ${i}`));
    }
  }
  return lines.join("\n");
}

export function noteToHtml(note: Note, opts: { withTitle?: boolean } = {}): string {
  const withTitle = opts.withTitle ?? true;
  const resolved = note.contentRich !== undefined ? resolveRichContent(note) : null;
  const body = resolved?.html || textToMinimalHtml(note.content);
  const emo = emotionInfo(note.emotion);
  const meta = [formatLongDate(note.createdAt), emo ? `${emo.emoji} ${emo.label}` : "", note.tags.length ? note.tags.map((t) => `#${t}`).join(" ") : ""]
    .filter(Boolean)
    .map(escapeHtml)
    .join(" · ");
  const heading = withTitle ? `<h2>${escapeHtml(displayTitle(note))}</h2>` : "";
  return `<section class="note">${heading}<div class="meta">${meta}</div><div>${body}</div></section>`;
}

export function exportNoteTxt(note: Note) {
  downloadBlob(`${safeFileName(displayTitle(note), "note")}.txt`, noteToText(note), "text/plain;charset=utf-8");
}

export function exportNotePdf(note: Note) {
  printHtmlDocument({ title: displayTitle(note), bodyHtml: noteToHtml(note, { withTitle: false }) });
}

export function exportNotesTxt(notes: Note[], title = "Mes écrits Kaika") {
  const text = [title, "", ...notes.map((n) => `${noteToText(n)}\n\n————————————————\n`)].join("\n");
  downloadBlob(`kaika-notes-${stamp()}.txt`, text, "text/plain;charset=utf-8");
}

export function exportNotesPdf(notes: Note[], title = "Mes écrits Kaika") {
  printHtmlDocument({ title, bodyHtml: notes.map((n) => noteToHtml(n)).join("\n") });
}

/** Toutes les notes de la personne, avec leur mise en forme. */
export async function fetchAllNotesFull(supabase: SupabaseClient, ownerId: string): Promise<Note[]> {
  const out: Note[] = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + 499);
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as NoteRow[];
    out.push(...rows.map(noteFromRow));
    if (rows.length < 500) break;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* JSON de portabilité (format 1, identique au mobile)                 */
/* ------------------------------------------------------------------ */

function decodeList(raw: string): unknown[] {
  try {
    const decoded = JSON.parse(raw);
    return Array.isArray(decoded) ? decoded : [];
  } catch {
    return [];
  }
}

function noteToPortableJson(row: NoteRow) {
  return {
    id: row.id,
    titre: row.title,
    contenu: row.content,
    tags: decodeList(row.tags ?? "[]"),
    emotion: row.emotion,
    favori: row.is_favorite,
    jour_du_journal: row.journal_date,
    question_du_recit: row.story_question,
    classeur: row.binder_id,
    nombre_de_mots: countWords(row.content ?? ""),
    creee_le: row.created_at,
    modifiee_le: row.updated_at,
    supprimee_le: row.deleted_at,
    // Le mobile exporte les métadonnées des pièces jointes, sans les fichiers.
    pieces_jointes: parseMediaItems(row.media_items).map((m) => ({ ...m, filePath: undefined })),
  };
}

/**
 * Rassemble les données de la personne au format de portabilité du mobile.
 * Les fichiers joints ne sont pas inclus (seulement leurs descriptions).
 */
export async function collectPortableExport(supabase: SupabaseClient, ownerId: string) {
  const rows: NoteRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("notes")
      .select("id,owner_id,binder_id,title,content,tags,emotion,is_favorite,is_archived,deleted_at,created_at,updated_at,media_items,journal_date,story_question")
      .eq("owner_id", ownerId)
      .order("updated_at", { ascending: false })
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    const page = (data ?? []) as unknown as NoteRow[];
    rows.push(...page);
    if (page.length < 1000) break;
  }

  const active = rows.filter((r) => !r.deleted_at && !r.is_archived);
  const archived = rows.filter((r) => !r.deleted_at && r.is_archived);
  const trashed = rows.filter((r) => !!r.deleted_at);

  const { data: binders } = await supabase
    .from("binders")
    .select("id,name,created_at,deleted_at")
    .eq("owner_id", ownerId)
    .is("deleted_at", null)
    .order("created_at", { ascending: true });

  // Conversations Emma synchronisées (mêmes tables que le mobile).
  const emma: { id: string; titre: string; creee_le: string; messages: { role: string; contenu: string; ecrit_le: string }[] }[] = [];
  const { data: conversations } = await supabase
    .from("emma_conversations")
    .select("id,title,created_at")
    .eq("owner_id", ownerId)
    .order("updated_at", { ascending: false });
  for (const c of (conversations ?? []) as { id: string; title: string; created_at: string }[]) {
    const { data: messages } = await supabase
      .from("emma_messages")
      .select("role,content,created_at")
      .eq("conversation_id", c.id)
      .order("created_at", { ascending: true });
    emma.push({
      id: c.id,
      titre: c.title,
      creee_le: c.created_at,
      messages: ((messages ?? []) as { role: string; content: string; created_at: string }[]).map((m) => ({
        role: m.role,
        contenu: m.content,
        ecrit_le: m.created_at,
      })),
    });
  }

  // Animalerie : déblocage recalculé depuis les notes (règles du mobile) et
  // mémoire partagée `kaidex_companions` (table absente → règles seules).
  let companions: KaidexCompanionRow[] = [];
  try {
    companions = await fetchCompanions(supabase, ownerId);
  } catch {
    companions = [];
  }
  const kaidexStats = kaidexStatsFromNotes(
    rows.map((r) => ({
      createdAt: r.created_at,
      emotion: emotionFromStored(r.emotion),
      deletedAt: r.deleted_at,
      isArchived: !!r.is_archived,
    }))
  );
  // Le mérite s'exporte même pour une créature Kaika+ close à l'affichage.
  const animalerie = animalerieExport(ownerId, buildCollection(KAIDEX_ALL_ANIMALS, kaidexStats, companions, { isPremium: true }));

  return {
    format: 1,
    application: "Kaika",
    exporte_le: new Date().toISOString(),
    avertissement:
      "Les fichiers joints aux notes (photos, mémos vocaux, vidéos) ne sont pas inclus dans cet export ; seules leurs descriptions le sont.",
    notes: active.map(noteToPortableJson),
    notes_archivees: archived.map(noteToPortableJson),
    corbeille: trashed.map(noteToPortableJson),
    classeurs: ((binders ?? []) as { id: string; name: string; created_at: string }[]).map((b) => ({
      id: b.id,
      nom: b.name,
      creee_le: b.created_at,
    })),
    animalerie,
    conversations_emma: emma,
  };
}

export async function downloadPortableExport(supabase: SupabaseClient, ownerId: string) {
  const data = await collectPortableExport(supabase, ownerId);
  downloadBlob(`kaika-export-${stamp()}.json`, JSON.stringify(data, null, 2), "application/json;charset=utf-8");
}
