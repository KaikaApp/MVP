/**
 * Modèle des notes partagé avec l'app mobile (table `public.notes`).
 *
 * Référence : section 6 de PARITE_WEB_MOBILE.md (« Contrat de données commun »)
 * et le modèle Flutter `NoteMediaItem` / `NoteMood`
 * (Kaika/lib/features/notes/presentation/widgets/note_editor/note_editor_models.dart).
 *
 * Règles à ne jamais enfreindre :
 * - `tags` et `media_items` sont du **texte JSON** (`'["a"]'`), pas des tableaux ;
 * - `emotion` ∈ {good, neutral, sad, stressed, inspired} (clé, jamais le libellé) ;
 * - `content` est du texte brut et fait foi ; `content_rich` n'est qu'une
 *   mise en forme facultative (voir `rich.ts`) ;
 * - `id`, `created_at` et `updated_at` n'ont pas de valeur par défaut côté
 *   serveur : le client les fournit, en UTC.
 */

/* ------------------------------------------------------------------ */
/* Émotions                                                            */
/* ------------------------------------------------------------------ */

export type NoteEmotion = "good" | "neutral" | "sad" | "stressed" | "inspired";

/** Les 5 émotions du contrat, mêmes libellés et emojis que le mobile. */
export const NOTE_EMOTIONS: { value: NoteEmotion; label: string; emoji: string }[] = [
  { value: "good", label: "Bien", emoji: "😊" },
  { value: "neutral", label: "Neutre", emoji: "😐" },
  { value: "sad", label: "Triste", emoji: "😔" },
  { value: "stressed", label: "Stressé", emoji: "😡" },
  { value: "inspired", label: "Inspiré", emoji: "😍" },
];

/**
 * Valeurs historiques encore présentes en base : libellés français du mobile,
 * ancien vocabulaire `NoteEmotion`, et les 10 humeurs de l'ancien web
 * (même projection que `private.legacy_mood_to_emotion`).
 */
const LEGACY_EMOTIONS: Record<string, NoteEmotion> = {
  bien: "good",
  neutre: "neutral",
  triste: "sad",
  "stressé": "stressed",
  stresse: "stressed",
  "inspiré": "inspired",
  inspire: "inspired",
  joie: "good",
  tristesse: "sad",
  "colère": "stressed",
  colere: "stressed",
  peur: "stressed",
  amour: "inspired",
  paix: "neutral",
  happy: "good",
  calm: "good",
  excited: "good",
  grateful: "good",
  loved: "good",
  peaceful: "good",
  anxious: "stressed",
  reflective: "neutral",
};

/** Relit une émotion persistée, quelle que soit sa génération. */
export function emotionFromStored(value: string | null | undefined): NoteEmotion | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;
  const direct = NOTE_EMOTIONS.find((e) => e.value === normalized);
  if (direct) return direct.value;
  return LEGACY_EMOTIONS[normalized] ?? null;
}

export function emotionInfo(value: string | null | undefined) {
  const key = emotionFromStored(value);
  return key ? NOTE_EMOTIONS.find((e) => e.value === key) ?? null : null;
}

/* ------------------------------------------------------------------ */
/* Pièces jointes (format Flutter `NoteMediaItem.toJson`)              */
/* ------------------------------------------------------------------ */

export type NoteMediaType = "image" | "audio" | "video" | "file" | "link" | "location" | "checklist";

const MEDIA_TYPES: NoteMediaType[] = ["image", "audio", "video", "file", "link", "location", "checklist"];

export interface NoteMediaItem {
  id: string;
  type: NoteMediaType;
  title: string;
  subtitle: string;
  /** Chemin local propre à un appareil mobile : jamais envoyé par le web. */
  filePath?: string;
  /** Chemin dans le bucket `note-media` : `{uid}/{noteId}/{mediaId}.ext`. */
  storagePath?: string;
  url?: string;
  latitude?: number;
  longitude?: number;
  checklistItems?: string[];
}

/** Types qui portent un fichier binaire (les autres tiennent dans le JSON). */
export function mediaHasBinaryFile(type: NoteMediaType): boolean {
  return type === "image" || type === "audio" || type === "video" || type === "file";
}

/**
 * Décode `media_items` en ignorant les entrées illisibles : une entrée
 * corrompue ne doit pas faire perdre les autres (même règle que le mobile).
 */
export function parseMediaItems(raw: unknown): NoteMediaItem[] {
  let decoded: unknown = raw;
  if (typeof raw === "string") {
    if (!raw.trim()) return [];
    try {
      decoded = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(decoded)) return [];

  const items: NoteMediaItem[] = [];
  for (const entry of decoded) {
    if (!entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    if (typeof e.id !== "string" || typeof e.title !== "string" || typeof e.subtitle !== "string") continue;
    const type = MEDIA_TYPES.includes(e.type as NoteMediaType) ? (e.type as NoteMediaType) : "file";
    const item: NoteMediaItem = { id: e.id, type, title: e.title, subtitle: e.subtitle };
    if (typeof e.filePath === "string") item.filePath = e.filePath;
    if (typeof e.storagePath === "string") item.storagePath = e.storagePath;
    if (typeof e.url === "string") item.url = e.url;
    if (typeof e.latitude === "number") item.latitude = e.latitude;
    if (typeof e.longitude === "number") item.longitude = e.longitude;
    if (Array.isArray(e.checklistItems)) item.checklistItems = e.checklistItems.map((x) => String(x));
    items.push(item);
  }
  return items;
}

/**
 * Sérialise pour la base, dans l'ordre des clés de `NoteMediaItem.toJson`.
 * Le `filePath` (chemin local d'un téléphone) n'est jamais renvoyé : il n'a
 * rien à faire dans une base partagée (`stripLocalPaths` côté mobile).
 */
export function serializeMediaItems(items: NoteMediaItem[]): string {
  return JSON.stringify(
    items.map((item) => {
      const out: Record<string, unknown> = {
        id: item.id,
        type: item.type,
        title: item.title,
        subtitle: item.subtitle,
      };
      if (item.storagePath != null) out.storagePath = item.storagePath;
      if (item.url != null) out.url = item.url;
      if (item.latitude != null) out.latitude = item.latitude;
      if (item.longitude != null) out.longitude = item.longitude;
      if (item.checklistItems != null) out.checklistItems = item.checklistItems;
      return out;
    })
  );
}

/** Identifiant de média au format mobile (`m_<microsecondes>`). */
export function newMediaId(): string {
  const micros = Date.now() * 1000 + Math.floor(Math.random() * 1000);
  return `m_${micros}`;
}

/** Taille lisible, même format que l'éditeur mobile (`_formatBytes`). */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

/* ------------------------------------------------------------------ */
/* Mise en forme partagée (content_rich v1)                            */
/* ------------------------------------------------------------------ */

export interface ContentRichV1 {
  v: 1;
  format: "html" | "plain";
  html?: string;
  plain: string;
  meta: Record<string, unknown>;
}

export function parseContentRich(raw: unknown): ContentRichV1 | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (r.v !== 1) return null;
  const format = r.format === "html" ? "html" : "plain";
  return {
    v: 1,
    format,
    html: typeof r.html === "string" ? r.html : undefined,
    plain: typeof r.plain === "string" ? r.plain : "",
    meta: r.meta && typeof r.meta === "object" ? (r.meta as Record<string, unknown>) : {},
  };
}

/* ------------------------------------------------------------------ */
/* Notes                                                               */
/* ------------------------------------------------------------------ */

/** Ligne brute de `public.notes`. */
export interface NoteRow {
  id: string;
  owner_id: string;
  binder_id: string | null;
  title: string;
  content: string;
  tags: string;
  emotion: string | null;
  is_favorite: boolean;
  is_archived: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  media_items: string;
  journal_date: string | null;
  story_question: string | null;
  content_rich?: unknown;
}

/** Note décodée, telle que l'interface la manipule. */
export interface Note {
  id: string;
  ownerId: string;
  binderId: string | null;
  title: string;
  content: string;
  tags: string[];
  emotion: NoteEmotion | null;
  /** Valeur brute de la colonne (conservée si elle n'est pas reconnue). */
  emotionRaw: string | null;
  isFavorite: boolean;
  isArchived: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  media: NoteMediaItem[];
  journalDate: string | null;
  storyQuestion: string | null;
  /** `undefined` quand la colonne n'a pas été chargée (listes). */
  contentRich?: ContentRichV1 | null;
}

export function parseTags(raw: unknown): string[] {
  let decoded: unknown = raw;
  if (typeof raw === "string") {
    try {
      decoded = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(decoded)) return [];
  return decoded.map((t) => String(t).trim()).filter(Boolean);
}

export function serializeTags(tags: string[]): string {
  const unique = Array.from(new Set(tags.map((t) => t.trim()).filter(Boolean)));
  return JSON.stringify(unique);
}

export function noteFromRow(row: NoteRow): Note {
  return {
    id: row.id,
    ownerId: row.owner_id,
    binderId: row.binder_id ?? null,
    title: row.title ?? "",
    content: row.content ?? "",
    tags: parseTags(row.tags),
    emotion: emotionFromStored(row.emotion),
    emotionRaw: row.emotion ?? null,
    isFavorite: !!row.is_favorite,
    isArchived: !!row.is_archived,
    deletedAt: row.deleted_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    media: parseMediaItems(row.media_items),
    journalDate: row.journal_date ?? null,
    storyQuestion: row.story_question ?? null,
    contentRich: "content_rich" in row ? parseContentRich(row.content_rich) : undefined,
  };
}

/** Nombre de mots, même règle que `TextStats.countWords` (mobile). */
export function countWords(text: string): number {
  const t = (text || "").trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}

/** Identifiant de note : UUID v4 généré côté client, comme le mobile. */
export function newNoteId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Repli (très vieux navigateurs) : UUID v4 à partir de getRandomValues.
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Titre affichable d'une note (les entrées de journal n'ont souvent pas de titre). */
export function displayTitle(note: Pick<Note, "title" | "journalDate">): string {
  const t = note.title.trim();
  if (t) return t;
  if (note.journalDate) {
    const d = new Date(`${note.journalDate}T12:00:00`);
    if (!isNaN(d.getTime())) {
      return `Journal du ${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(d)}`;
    }
  }
  return "Sans titre";
}

/** Aperçu court du texte brut. */
export function notePreview(content: string, max = 140): string {
  const t = (content || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

/* ------------------------------------------------------------------ */
/* Dates locales                                                       */
/* ------------------------------------------------------------------ */

/** `yyyy-MM-dd` dans le fuseau local (et non UTC, contrairement à toISOString). */
export function localDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isValidDayKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00`);
  return !isNaN(d.getTime()) && localDayKey(d) === value;
}

export function shiftDayKey(day: string, offset: number): string {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + offset);
  return localDayKey(d);
}
