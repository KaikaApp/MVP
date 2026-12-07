/**
 * Pièces jointes des notes : bucket privé `note-media`, partagé avec le mobile
 * (Kaika/lib/core/services/note_media_sync_service.dart).
 *
 * Chemin : `{uid}/{noteId}/{mediaId}{.ext}` — le premier segment est
 * l'identifiant du propriétaire, sur lequel s'appuient les policies RLS du
 * bucket. Les fichiers ne sont jamais publics : on les affiche via des URL
 * signées de courte durée.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { formatBytes, newMediaId, type NoteMediaItem } from "@/lib/notes/model";

export const NOTE_MEDIA_BUCKET = "note-media";

/** Limite du bucket (50 Mio par fichier). */
export const NOTE_MEDIA_MAX_BYTES = 50 * 1024 * 1024;

/** Durée de validité des URL signées affichées dans l'interface. */
const SIGNED_URL_TTL = 60 * 60;

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/heic": ".heic",
  "video/mp4": ".mp4",
  "video/quicktime": ".mov",
  "video/webm": ".webm",
  "audio/webm": ".webm",
  "audio/ogg": ".ogg",
  "audio/mp4": ".m4a",
  "audio/mpeg": ".mp3",
  "audio/aac": ".aac",
  "application/pdf": ".pdf",
  "text/plain": ".txt",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
};

/** Extension (avec le point) tirée du nom de fichier, sinon du type MIME. */
export function fileExtension(file: { name?: string; type?: string }): string {
  const fromName = file.name?.match(/\.[a-z0-9]{1,8}$/i)?.[0];
  if (fromName) return fromName.toLowerCase();
  const mime = (file.type || "").split(";")[0].trim().toLowerCase();
  return MIME_EXTENSIONS[mime] ?? "";
}

export function buildStoragePath(opts: { userId: string; noteId: string; mediaId: string; ext: string }): string {
  return `${opts.userId}/${opts.noteId}/${opts.mediaId}${opts.ext}`;
}

export class MediaTooLargeError extends Error {
  constructor() {
    super("Ce fichier dépasse 50 Mo, la limite d'une pièce jointe.");
  }
}

/**
 * Téléverse un fichier et renvoie le média prêt à être ajouté à la note.
 * Le titre et le sous-titre suivent ceux de l'éditeur mobile.
 */
export async function uploadNoteMedia(
  supabase: SupabaseClient,
  opts: {
    userId: string;
    noteId: string;
    file: File | Blob;
    fileName?: string;
    type: "image" | "video" | "audio" | "file";
  }
): Promise<NoteMediaItem> {
  const size = opts.file.size;
  if (size > NOTE_MEDIA_MAX_BYTES) throw new MediaTooLargeError();

  const id = newMediaId();
  const name = opts.fileName ?? (opts.file instanceof File ? opts.file.name : undefined);
  const ext = fileExtension({ name, type: opts.file.type });
  const storagePath = buildStoragePath({ userId: opts.userId, noteId: opts.noteId, mediaId: id, ext });

  const { error } = await supabase.storage.from(NOTE_MEDIA_BUCKET).upload(storagePath, opts.file, {
    upsert: true,
    contentType: opts.file.type || undefined,
  });
  if (error) throw new Error(error.message || "Téléversement impossible.");

  const sizeLabel = formatBytes(size);
  switch (opts.type) {
    case "image":
      return { id, type: "image", title: "Photo", subtitle: `Galerie · ${sizeLabel}`, storagePath };
    case "video":
      return { id, type: "video", title: "Vidéo", subtitle: sizeLabel, storagePath };
    case "audio":
      return { id, type: "audio", title: "Mémo vocal", subtitle: sizeLabel, storagePath };
    default:
      return { id, type: "file", title: name || "Document", subtitle: sizeLabel, storagePath };
  }
}

/** URL signées pour une série de chemins (un seul aller-retour). */
export async function createSignedMediaUrls(
  supabase: SupabaseClient,
  paths: string[],
  opts?: { download?: boolean }
): Promise<Record<string, string>> {
  const unique = Array.from(new Set(paths.filter(Boolean)));
  if (unique.length === 0) return {};
  const out: Record<string, string> = {};
  if (opts?.download) {
    // createSignedUrls ne prend pas l'option download : un appel par fichier.
    await Promise.all(
      unique.map(async (p) => {
        const { data } = await supabase.storage.from(NOTE_MEDIA_BUCKET).createSignedUrl(p, SIGNED_URL_TTL, { download: true });
        if (data?.signedUrl) out[p] = data.signedUrl;
      })
    );
    return out;
  }
  const { data, error } = await supabase.storage.from(NOTE_MEDIA_BUCKET).createSignedUrls(unique, SIGNED_URL_TTL);
  if (error || !data) return out;
  for (const entry of data) {
    if (entry.path && entry.signedUrl) out[entry.path] = entry.signedUrl;
  }
  return out;
}

/** Supprime des fichiers du bucket (best-effort : un orphelin coûte moins qu'un blocage). */
export async function removeMediaFiles(supabase: SupabaseClient, paths: string[]): Promise<void> {
  const unique = Array.from(new Set(paths.filter(Boolean)));
  if (unique.length === 0) return;
  try {
    await supabase.storage.from(NOTE_MEDIA_BUCKET).remove(unique);
  } catch {
    /* best-effort */
  }
}

/** Supprime tous les fichiers d'une note effacée définitivement. */
export async function removeAllMediaOfNote(supabase: SupabaseClient, userId: string, noteId: string): Promise<void> {
  try {
    const prefix = `${userId}/${noteId}`;
    const { data } = await supabase.storage.from(NOTE_MEDIA_BUCKET).list(prefix);
    if (!data || data.length === 0) return;
    await supabase.storage.from(NOTE_MEDIA_BUCKET).remove(data.map((e) => `${prefix}/${e.name}`));
  } catch {
    /* best-effort, comme le mobile */
  }
}

/* ---------------- Médias sans fichier (lien, position, checklist) ---------------- */

export function makeLinkItem(rawUrl: string): NoteMediaItem | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const url = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
  let host = trimmed;
  try {
    host = new URL(url).host || trimmed;
  } catch {
    return null;
  }
  return { id: newMediaId(), type: "link", title: host, subtitle: trimmed, url };
}

export function makeLocationItem(latitude: number, longitude: number): NoteMediaItem {
  return {
    id: newMediaId(),
    type: "location",
    title: "Position",
    subtitle: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
    latitude,
    longitude,
  };
}

export function makeChecklistItem(items: string[], id?: string): NoteMediaItem {
  const clean = items.map((i) => i.trim()).filter(Boolean);
  return {
    id: id ?? newMediaId(),
    type: "checklist",
    title: "Checklist",
    subtitle: `${clean.length} élément${clean.length > 1 ? "s" : ""}`,
    checklistItems: clean,
  };
}

/** Lien cartographique d'une position (OpenStreetMap, sans clé d'API). */
export function locationUrl(item: Pick<NoteMediaItem, "latitude" | "longitude">): string | null {
  if (item.latitude == null || item.longitude == null) return null;
  return `https://www.openstreetmap.org/?mlat=${item.latitude}&mlon=${item.longitude}#map=16/${item.latitude}/${item.longitude}`;
}
