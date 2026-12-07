"use client";

/**
 * Pièces jointes d'une note, au format `media_items` du mobile :
 * photo, vidéo, mémo vocal, document (fichiers dans le bucket privé
 * `note-media`, affichés via URL signées), lien, position et checklist.
 *
 * En mode édition (`onChange` fourni), propose l'ajout et le retrait. Les
 * fichiers retirés ne sont effacés du stockage qu'après l'enregistrement de
 * la note (voir l'éditeur), pour ne jamais casser une note déjà synchronisée.
 */
import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  CheckSquare,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Link2,
  Loader2,
  MapPin,
  Mic,
  Paperclip,
  Square,
  Trash2,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { Textarea } from "@/components/m3/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/m3/ui/dialog";
import { cn } from "@/lib/utils";
import type { NoteMediaItem } from "@/lib/notes/model";
import {
  MediaTooLargeError,
  createSignedMediaUrls,
  locationUrl,
  makeChecklistItem,
  makeLinkItem,
  makeLocationItem,
  uploadNoteMedia,
} from "@/lib/notes/media";

/** Média hérité des anciens classeurs web (`content_rich.meta.legacyMedia`). */
export interface LegacyMedia {
  id?: string;
  type?: string;
  url?: string;
  name?: string;
}

export function legacyMediaFromMeta(meta: Record<string, unknown> | null | undefined): LegacyMedia[] {
  const raw = meta?.legacyMedia;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m): m is Record<string, unknown> => !!m && typeof m === "object")
    .map((m) => ({
      id: typeof m.id === "string" ? m.id : undefined,
      type: typeof m.type === "string" ? m.type : undefined,
      url: typeof m.url === "string" ? m.url : undefined,
      name: typeof m.name === "string" ? m.name : undefined,
    }))
    .filter((m) => !!m.url);
}

/** URL signées des fichiers de la note, renouvelées quand la liste change. */
function useSignedUrls(items: NoteMediaItem[]): Record<string, string> {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = items
    .map((i) => i.storagePath)
    .filter(Boolean)
    .sort()
    .join("|");
  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    createSignedMediaUrls(createClient(), key.split("|"))
      .then((map) => {
        if (!cancelled) setUrls((prev) => ({ ...prev, ...map }));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [key]);
  return urls;
}

type UploadKind = "image" | "video" | "audio" | "file";

const ACCEPT: Record<UploadKind, string> = {
  image: "image/*",
  video: "video/*",
  audio: "audio/*",
  file: "*/*",
};

/** Type d'enregistrement le plus lisible sur mobile (m4a d'abord, sinon webm). */
function pickRecorderMime(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg"];
  return candidates.find((c) => MediaRecorder.isTypeSupported?.(c));
}

export function NoteMediaPanel({
  items,
  onChange,
  userId,
  noteId,
  legacy = [],
  className,
}: {
  items: NoteMediaItem[];
  /** Fourni : mode édition. */
  onChange?: (items: NoteMediaItem[]) => void;
  userId?: string | null;
  noteId?: string | null;
  legacy?: LegacyMedia[];
  className?: string;
}) {
  const editable = !!onChange;
  const urls = useSignedUrls(items);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingKind, setPendingKind] = useState<UploadKind>("image");
  const [uploading, setUploading] = useState(0);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkDraft, setLinkDraft] = useState("");
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [checklistDraft, setChecklistDraft] = useState("");
  const [checklistEditId, setChecklistEditId] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  // Enregistrement audio
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [recording, setRecording] = useState(false);
  // Détecté après le montage : le rendu serveur ne connaît pas le navigateur.
  const [canRecord, setCanRecord] = useState(false);
  useEffect(() => {
    setCanRecord(typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia);
  }, []);

  // Toujours travailler sur la dernière liste (les ajouts sont asynchrones).
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      const rec = recorderRef.current;
      if (rec && rec.state !== "inactive") rec.stop();
      rec?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const append = (item: NoteMediaItem) => {
    const next = [...itemsRef.current, item];
    itemsRef.current = next;
    onChange?.(next);
  };

  const remove = (id: string) => {
    const next = itemsRef.current.filter((i) => i.id !== id);
    itemsRef.current = next;
    onChange?.(next);
  };

  const upload = async (file: File | Blob, kind: UploadKind, fileName?: string) => {
    if (!userId || !noteId) {
      toast.error("Connecte-toi pour joindre des fichiers.");
      return;
    }
    setUploading((n) => n + 1);
    try {
      const item = await uploadNoteMedia(createClient(), { userId, noteId, file, fileName, type: kind });
      append(item);
    } catch (e) {
      toast.error(
        e instanceof MediaTooLargeError
          ? e.message
          : `Impossible d'ajouter le fichier : ${e instanceof Error ? e.message : "erreur inconnue"}`
      );
    } finally {
      setUploading((n) => n - 1);
    }
  };

  const pickFile = (kind: UploadKind) => {
    setPendingKind(kind);
    // Laisser React appliquer `accept` avant d'ouvrir le sélecteur.
    requestAnimationFrame(() => fileInputRef.current?.click());
  };

  const onFilesPicked = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      await upload(file, pendingKind);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const toggleRecording = async () => {
    if (recording) {
      recorderRef.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickRecorderMime();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        const type = (recorder.mimeType || mimeType || "audio/webm").split(";")[0];
        const blob = new Blob(chunksRef.current, { type });
        recorderRef.current = null;
        if (blob.size > 0) {
          const ext = type === "audio/mp4" ? "m4a" : type.split("/")[1] || "webm";
          void upload(blob, "audio", `memo-vocal.${ext}`);
        }
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      toast.error("Micro indisponible : autorise l'accès au micro ou importe un fichier audio.");
    }
  };

  const addLocation = () => {
    if (!navigator.geolocation) {
      toast.error("La géolocalisation n'est pas disponible sur ce navigateur.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        append(makeLocationItem(pos.coords.latitude, pos.coords.longitude));
      },
      () => {
        setLocating(false);
        toast.error("Position introuvable : vérifie l'autorisation de localisation.");
      },
      { enableHighAccuracy: false, timeout: 15000 }
    );
  };

  const submitLink = () => {
    const item = makeLinkItem(linkDraft);
    if (!item) {
      toast.error("Ce lien ne semble pas valide.");
      return;
    }
    append(item);
    setLinkDraft("");
    setLinkOpen(false);
  };

  const openChecklist = (item?: NoteMediaItem) => {
    setChecklistEditId(item?.id ?? null);
    setChecklistDraft((item?.checklistItems ?? []).join("\n"));
    setChecklistOpen(true);
  };

  const submitChecklist = () => {
    const lines = checklistDraft.split("\n");
    if (!lines.some((l) => l.trim())) {
      setChecklistOpen(false);
      return;
    }
    if (checklistEditId) {
      const next = itemsRef.current.map((i) =>
        i.id === checklistEditId ? makeChecklistItem(lines, checklistEditId) : i
      );
      itemsRef.current = next;
      onChange?.(next);
    } else {
      append(makeChecklistItem(lines));
    }
    setChecklistOpen(false);
  };

  if (!editable && items.length === 0 && legacy.length === 0) return null;

  return (
    <section className={cn("space-y-3", className)} aria-label="Pièces jointes">
      <div className="flex items-center gap-2">
        <Paperclip className="h-4 w-4 text-m3-on-surface-variant" aria-hidden="true" />
        <h3 className="type-title-s text-m3-on-surface">Pièces jointes</h3>
        {items.length > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-m3-secondary-container px-1.5 type-label-s text-m3-on-secondary-container">
            {items.length}
          </span>
        )}
        {uploading > 0 && (
          <span className="ml-auto inline-flex items-center gap-1.5 type-label-m text-m3-on-surface-variant" role="status">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Envoi…
          </span>
        )}
      </div>

      {editable && (
        <div className="flex flex-wrap gap-2" role="toolbar" aria-label="Ajouter une pièce jointe">
          <ToolButton icon={<ImageIcon className="h-4 w-4" />} label="Photo" onClick={() => pickFile("image")} />
          <ToolButton icon={<Video className="h-4 w-4" />} label="Vidéo" onClick={() => pickFile("video")} />
          {canRecord && (
            <ToolButton
              icon={recording ? <Square className="h-4 w-4 fill-current" /> : <Mic className="h-4 w-4" />}
              label={recording ? "Arrêter" : "Mémo vocal"}
              onClick={toggleRecording}
              active={recording}
            />
          )}
          <ToolButton icon={<AudioLines className="h-4 w-4" />} label="Fichier audio" onClick={() => pickFile("audio")} />
          <ToolButton icon={<FileText className="h-4 w-4" />} label="Document" onClick={() => pickFile("file")} />
          <ToolButton icon={<Link2 className="h-4 w-4" />} label="Lien" onClick={() => setLinkOpen(true)} />
          <ToolButton
            icon={locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
            label="Position"
            onClick={addLocation}
            disabled={locating}
          />
          <ToolButton icon={<CheckSquare className="h-4 w-4" />} label="Checklist" onClick={() => openChecklist()} />
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT[pendingKind]}
            multiple
            className="hidden"
            onChange={(e) => void onFilesPicked(e.target.files)}
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
      )}

      {(items.length > 0 || legacy.length > 0) && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.id} className="relative overflow-hidden rounded-[20px] bg-m3-surface-container-high">
              <MediaBody item={item} url={item.storagePath ? urls[item.storagePath] : undefined} />
              {editable && (
                <div className="absolute right-2 top-2 flex gap-1">
                  {item.type === "checklist" && (
                    <button
                      type="button"
                      onClick={() => openChecklist(item)}
                      className="flex h-8 items-center rounded-full bg-m3-surface-container-highest px-3 type-label-m text-m3-on-surface"
                    >
                      Modifier
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-m3-surface-container-highest text-m3-on-surface-variant hover:bg-m3-error-container hover:text-m3-on-error-container"
                    aria-label={`Retirer ${item.title}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </li>
          ))}
          {legacy.map((m, index) => (
            <li key={m.id ?? `legacy-${index}`} className="overflow-hidden rounded-[20px] bg-m3-surface-container-high">
              <LegacyBody media={m} />
            </li>
          ))}
        </ul>
      )}

      {/* Lien */}
      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ajouter un lien</DialogTitle>
            <DialogDescription>Une page, une vidéo, un article…</DialogDescription>
          </DialogHeader>
          <Input
            autoFocus
            value={linkDraft}
            onChange={(e) => setLinkDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submitLink();
              }
            }}
            placeholder="https://…"
            aria-label="Adresse du lien"
            icon={<Link2 className="h-4 w-4" aria-hidden="true" />}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setLinkOpen(false)}>
              Annuler
            </Button>
            <Button onClick={submitLink} disabled={!linkDraft.trim()}>
              Ajouter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Checklist */}
      <Dialog open={checklistOpen} onOpenChange={setChecklistOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{checklistEditId ? "Modifier la checklist" : "Nouvelle checklist"}</DialogTitle>
            <DialogDescription>Un élément par ligne.</DialogDescription>
          </DialogHeader>
          <Textarea
            autoFocus
            rows={6}
            value={checklistDraft}
            onChange={(e) => setChecklistDraft(e.target.value)}
            placeholder={"Acheter des fleurs\nAppeler maman"}
            aria-label="Éléments de la checklist"
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setChecklistOpen(false)}>
              Annuler
            </Button>
            <Button onClick={submitChecklist}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function ToolButton({
  icon,
  label,
  onClick,
  active = false,
  disabled = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active || undefined}
      className={cn(
        "state-layer inline-flex h-9 items-center gap-1.5 rounded-full border px-3 type-label-l transition-colors disabled:opacity-50",
        active
          ? "border-transparent bg-m3-error-container text-m3-on-error-container"
          : "border-m3-outline-variant text-m3-on-surface-variant hover:text-m3-on-surface"
      )}
    >
      <span aria-hidden="true" className="flex">
        {icon}
      </span>
      {label}
    </button>
  );
}

function MediaBody({ item, url }: { item: NoteMediaItem; url?: string }) {
  const missingFile = (item.type === "image" || item.type === "video" || item.type === "audio" || item.type === "file") && !item.storagePath;

  if (missingFile) {
    return (
      <div className="flex items-center gap-3 p-4 pr-24">
        <Paperclip className="h-5 w-5 shrink-0 text-m3-on-surface-variant" aria-hidden="true" />
        <div className="min-w-0">
          <p className="truncate type-title-s text-m3-on-surface">{item.title}</p>
          <p className="type-body-s text-m3-on-surface-variant">
            Fichier pas encore synchronisé depuis l&apos;appareil d&apos;origine.
          </p>
        </div>
      </div>
    );
  }

  switch (item.type) {
    case "image":
      return url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="block">
          {/* eslint-disable-next-line @next/next/no-img-element -- URL signée temporaire */}
          <img src={url} alt={item.title} className="max-h-72 w-full object-cover" loading="lazy" />
        </a>
      ) : (
        <MediaPlaceholder label={item.title} />
      );
    case "video":
      return url ? (
        <video src={url} controls preload="metadata" className="max-h-72 w-full bg-black">
          <track kind="captions" />
        </video>
      ) : (
        <MediaPlaceholder label={item.title} />
      );
    case "audio":
      return (
        <div className="space-y-2 p-4 pr-14">
          <p className="type-title-s text-m3-on-surface">
            {item.title} <span className="type-body-s text-m3-on-surface-variant">· {item.subtitle}</span>
          </p>
          {url ? <audio src={url} controls preload="metadata" className="w-full" /> : <Loader2 className="h-4 w-4 animate-spin" />}
        </div>
      );
    case "file":
      return (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn("flex items-center gap-3 p-4 pr-14", !url && "pointer-events-none opacity-70")}
        >
          <FileText className="h-5 w-5 shrink-0 text-m3-primary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate type-title-s text-m3-on-surface">{item.title}</p>
            <p className="type-body-s text-m3-on-surface-variant">{item.subtitle}</p>
          </div>
        </a>
      );
    case "link":
      return (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 pr-14">
          <ExternalLink className="h-5 w-5 shrink-0 text-m3-primary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate type-title-s text-m3-on-surface">{item.title}</p>
            <p className="truncate type-body-s text-m3-on-surface-variant">{item.subtitle}</p>
          </div>
        </a>
      );
    case "location": {
      const href = locationUrl(item);
      return (
        <a
          href={href ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 p-4 pr-14"
        >
          <MapPin className="h-5 w-5 shrink-0 text-m3-primary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="type-title-s text-m3-on-surface">{item.title}</p>
            <p className="type-body-s text-m3-on-surface-variant">{item.subtitle}</p>
          </div>
        </a>
      );
    }
    case "checklist":
      return (
        <div className="p-4 pr-28">
          <p className="mb-2 flex items-center gap-2 type-title-s text-m3-on-surface">
            <CheckSquare className="h-4 w-4 text-m3-primary" aria-hidden="true" />
            {item.title}
          </p>
          <ul className="space-y-1">
            {(item.checklistItems ?? []).map((line, i) => (
              <li key={`${i}-${line}`} className="flex items-start gap-2 type-body-m text-m3-on-surface">
                <span className="mt-1 h-3.5 w-3.5 shrink-0 rounded-[4px] border border-m3-outline" aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      );
    default:
      return <MediaPlaceholder label={item.title} />;
  }
}

function MediaPlaceholder({ label }: { label: string }) {
  return (
    <div className="flex h-32 items-center justify-center gap-2 type-body-m text-m3-on-surface-variant">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      {label}
    </div>
  );
}

function LegacyBody({ media }: { media: LegacyMedia }) {
  if (media.type === "image" && media.url) {
    return (
      <a href={media.url} target="_blank" rel="noopener noreferrer" className="block">
        {/* eslint-disable-next-line @next/next/no-img-element -- média hérité, URL externe */}
        <img src={media.url} alt={media.name ?? "Image"} className="max-h-72 w-full object-cover" loading="lazy" />
      </a>
    );
  }
  if (media.type === "audio" && media.url) {
    return (
      <div className="p-4">
        <p className="mb-2 type-title-s text-m3-on-surface">{media.name ?? "Audio"}</p>
        <audio src={media.url} controls preload="metadata" className="w-full" />
      </div>
    );
  }
  if (media.type === "video" && media.url) {
    return (
      <video src={media.url} controls preload="metadata" className="max-h-72 w-full bg-black">
        <track kind="captions" />
      </video>
    );
  }
  return (
    <a href={media.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4">
      <ExternalLink className="h-5 w-5 shrink-0 text-m3-primary" aria-hidden="true" />
      <span className="truncate type-title-s text-m3-on-surface">{media.name ?? media.url}</span>
    </a>
  );
}
