"use client";

/**
 * Lecture d'une note : mise en forme (papier, cadre, police), sommaire,
 * ambiance sonore, pièces jointes, et actions (favori, archive, classeur,
 * export PDF / TXT, partage, corbeille, restauration, suppression définitive).
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Archive,
  ArchiveRestore,
  Calendar,
  Edit2,
  FileDown,
  FileText,
  FolderInput,
  MoreHorizontal,
  Music,
  Share2,
  Star,
  Trash2,
  CalendarDays,
  BookOpenText,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/m3/ui/button";
import { Card, CardContent } from "@/components/m3/ui/card";
import { PageHeader, Skeleton, enterUp } from "@/components/m3";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/m3/ui/dialog";
import { AnimatedPage } from "@/components/app/animated-page";
import { EmotionBadge } from "@/components/notes/emotion-selector";
import { BinderPickerDialog, binderLabel, useBinderOptions } from "@/components/notes/binder-picker";
import { NoteMediaPanel, legacyMediaFromMeta } from "@/components/notes/note-media-panel";
import { useNotesStore } from "@/lib/stores/notes";
import { fetchNote, updateNote } from "@/lib/notes/repository";
import { displayTitle, countWords, type Note } from "@/lib/notes/model";
import { metaTextStyle, paperClasses, resolveRichContent } from "@/lib/notes/rich";
import { exportNotePdf, exportNoteTxt, noteToText } from "@/lib/notes/export";
import { extractHeadingsFromHtml, type JournalHeading } from "@/lib/journal/richText";
import { ambianceIdFromPreset } from "@/lib/ambiance/catalog";
import { canPlayAmbiance, useAmbiancePlayer } from "@/lib/ambiance/player";
import { usePremium } from "@/lib/shared/use-premium";
import { useUserSettings } from "@/lib/stores/user-settings";
import { cn, formatDate } from "@/lib/utils";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";

export function NoteViewer({ noteId }: { noteId: string }) {
  const router = useRouter();
  const upsertLocal = useNotesStore((s) => s.upsertLocal);
  const purge = useNotesStore((s) => s.purge);
  const binderOptions = useBinderOptions();

  const [note, setNote] = useState<Note | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [headings, setHeadings] = useState<JournalHeading[]>([]);
  const [busy, setBusy] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [purgeOpen, setPurgeOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEscapeKey(menuOpen, () => setMenuOpen(false));

  // Ambiance de la note : lecteur global (elle continue d'une page à l'autre).
  const { isPremium } = usePremium();
  const { settings: syncedSettings } = useUserSettings();
  const playerId = useAmbiancePlayer((s) => s.currentId);
  const playerPlaying = useAmbiancePlayer((s) => s.playing);

  useEffect(() => {
    let cancelled = false;
    fetchNote(createClient(), noteId)
      .then((n) => {
        if (cancelled) return;
        if (!n) {
          setPhase("missing");
          return;
        }
        setNote(n);
        setPhase("ready");
      })
      .catch((e) => {
        if (cancelled) return;
        setLoadError(e instanceof Error ? e.message : "Chargement impossible");
        setPhase("error");
      });
    return () => {
      cancelled = true;
    };
  }, [noteId]);

  const resolved = note ? resolveRichContent(note) : null;
  const html = resolved?.html ?? "";

  // Le sommaire se calcule dans le navigateur (DOMParser).
  useEffect(() => {
    setHeadings(html ? extractHeadingsFromHtml(html) : []);
  }, [html]);

  const noteTrackId = ambianceIdFromPreset(resolved?.meta.ambience?.preset) ?? "rain";
  const ambiencePlaying = playerPlaying && playerId === noteTrackId;

  const apply = async (patch: Parameters<typeof updateNote>[2], message?: string) => {
    if (!note) return;
    setBusy(true);
    try {
      const updated = await updateNote(createClient(), note.id, patch);
      setNote(updated);
      upsertLocal(updated);
      if (message) toast.success(message);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Modification impossible");
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    if (!note) return;
    const text = noteToText(note);
    try {
      if (navigator.share) {
        await navigator.share({ title: displayTitle(note), text });
        return;
      }
      await navigator.clipboard.writeText(text);
      toast.success("Note copiée dans le presse-papiers.");
    } catch (e) {
      // Partage annulé par la personne : rien à signaler.
      if (e instanceof DOMException && e.name === "AbortError") return;
      toast.error("Partage impossible sur ce navigateur.");
    }
  };

  const toggleAmbience = async () => {
    const settings = resolved?.meta.ambience;
    if (!settings?.enabled) return;
    const player = useAmbiancePlayer.getState();
    if (ambiencePlaying) {
      await player.stop();
      return;
    }
    // Piste Kaika+ sans abonnement : bruit doux de repli (la note garde son ambiance).
    const allowed = canPlayAmbiance(noteTrackId, isPremium);
    const result = await player.play(noteTrackId, { origin: "note", synthetic: !allowed });
    if (result === "blocked") toast.error("Le navigateur a bloqué le son. Réessayez.");
  };

  const doPurge = async () => {
    if (!note) return;
    setBusy(true);
    await purge(note.id);
    setBusy(false);
    const error = useNotesStore.getState().error;
    if (error) {
      toast.error(error);
      return;
    }
    toast.success("Note supprimée définitivement.");
    router.push("/notes?tab=trash");
  };

  if (phase === "loading") {
    return (
      <AnimatedPage>
        <div className="space-y-6" role="status" aria-label="Chargement de la note">
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-56" />
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
          <Skeleton className="h-72 w-full" />
        </div>
      </AnimatedPage>
    );
  }

  if (phase !== "ready" || !note || !resolved) {
    return (
      <AnimatedPage>
        <div className="py-16 text-center">
          <h2 className="mb-2 type-headline-s text-m3-on-surface">
            {phase === "missing" ? "Note introuvable" : "Impossible d'ouvrir la note"}
          </h2>
          <p className="mb-6 type-body-l text-m3-on-surface-variant">
            {phase === "missing" ? "Cette note n'existe pas ou a été supprimée définitivement." : loadError}
          </p>
          <Button variant="outline" asChild>
            <Link href="/notes">Retour à mes notes</Link>
          </Button>
        </div>
      </AnimatedPage>
    );
  }

  const trashed = !!note.deletedAt;
  const binderName = binderLabel(binderOptions, note.binderId);
  const legacy = legacyMediaFromMeta(resolved.rawMeta);
  const words = countWords(note.content);

  return (
    <AnimatedPage>
      <PageHeader
        backHref={trashed ? "/notes?tab=trash" : note.isArchived ? "/notes?tab=archived" : "/notes"}
        backLabel="Retour à mes notes"
        title={displayTitle(note)}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 type-label-l">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {formatDate(note.createdAt)}
            </span>
            <EmotionBadge emotion={note.emotion} />
            <span className="type-label-l">
              {words} mot{words > 1 ? "s" : ""}
            </span>
          </span>
        }
        actions={
          trashed ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => void apply({ deletedAt: null }, "Note restaurée.")} disabled={busy}>
                <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                Restaurer
              </Button>
              <Button variant="destructive" size="sm" onClick={() => setPurgeOpen(true)} disabled={busy}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Supprimer définitivement</span>
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="sm" className="gap-2" asChild>
                <Link href={`/notes/${note.id}/edit`}>
                  <Edit2 className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Modifier</span>
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => void apply({ isFavorite: !note.isFavorite })}
                aria-pressed={note.isFavorite}
                aria-label={note.isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                title={note.isFavorite ? "Retirer des favoris" : "Favori"}
                disabled={busy}
              >
                <Star className={cn("h-5 w-5", note.isFavorite && "fill-m3-tertiary text-m3-tertiary")} aria-hidden="true" />
              </Button>
              {resolved.meta.ambience?.enabled && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void toggleAmbience()}
                  className="gap-2"
                  title="Ambiance sonore douce"
                  aria-pressed={ambiencePlaying}
                >
                  <Music className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{ambiencePlaying ? "Stop" : "Ambiance"}</span>
                </Button>
              )}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label="Plus d'actions"
                >
                  <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
                </Button>
                {menuOpen && (
                  <>
                    <button
                      type="button"
                      className="fixed inset-0 z-30 cursor-default"
                      aria-label="Fermer le menu"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div
                      role="menu"
                      className="absolute right-0 top-full z-40 mt-2 w-60 overflow-hidden rounded-[16px] bg-m3-surface-container py-2 text-m3-on-surface elev-2"
                    >
                      <MenuItem icon={<FolderInput className="h-4 w-4" />} label="Ranger dans un classeur" onClick={() => { setMenuOpen(false); setPickerOpen(true); }} />
                      <MenuItem
                        icon={note.isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                        label={note.isArchived ? "Désarchiver" : "Archiver"}
                        onClick={() => {
                          setMenuOpen(false);
                          void apply({ isArchived: !note.isArchived }, note.isArchived ? "Note désarchivée." : "Note archivée.");
                        }}
                      />
                      <MenuItem icon={<FileDown className="h-4 w-4" />} label="Exporter en PDF" onClick={() => { setMenuOpen(false); exportNotePdf(note); }} />
                      <MenuItem icon={<FileText className="h-4 w-4" />} label="Exporter en TXT" onClick={() => { setMenuOpen(false); exportNoteTxt(note); }} />
                      <MenuItem icon={<Share2 className="h-4 w-4" />} label="Partager" onClick={() => { setMenuOpen(false); void share(); }} />
                      <div className="my-1 h-px bg-m3-outline-variant" aria-hidden="true" />
                      <MenuItem
                        icon={<Trash2 className="h-4 w-4" />}
                        label="Mettre à la corbeille"
                        destructive
                        onClick={() => {
                          setMenuOpen(false);
                          void apply({ deletedAt: new Date().toISOString() }, "Note mise à la corbeille.");
                        }}
                      />
                    </div>
                  </>
                )}
              </div>
            </>
          )
        }
      />

      {trashed && (
        <div className="mb-4 rounded-[20px] bg-m3-error-container p-4 type-body-m text-m3-on-error-container" role="status">
          Cette note est dans la corbeille. Restaure-la pour la modifier.
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {note.isArchived && !trashed && (
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-m3-surface-container-high px-3 type-label-l text-m3-on-surface-variant">
            <Archive className="h-4 w-4" aria-hidden="true" />
            Archivée
          </span>
        )}
        {binderName && note.binderId && (
          <Link
            href={`/binders/${note.binderId}`}
            className="state-layer inline-flex h-8 items-center gap-1.5 rounded-full bg-m3-surface-container-high px-3 type-label-l text-m3-on-surface"
          >
            <FolderInput className="h-4 w-4" aria-hidden="true" />
            {binderName}
          </Link>
        )}
        {note.journalDate && (
          <Link
            href={`/daily/${note.journalDate}`}
            className="state-layer inline-flex h-8 items-center gap-1.5 rounded-full bg-m3-secondary-container px-3 type-label-l text-m3-on-secondary-container"
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Journal du jour
          </Link>
        )}
        {note.storyQuestion && (
          <Link
            href="/story"
            className="state-layer inline-flex h-8 items-center gap-1.5 rounded-full bg-m3-tertiary-container px-3 type-label-l text-m3-on-tertiary-container"
          >
            <BookOpenText className="h-4 w-4" aria-hidden="true" />
            Mon récit
          </Link>
        )}
        {note.tags.map((t) => (
          <Link
            key={t}
            href={`/notes?q=${encodeURIComponent(t)}`}
            className="state-layer inline-flex h-8 items-center rounded-[8px] bg-m3-secondary-container px-2.5 type-label-l text-m3-on-secondary-container"
          >
            #{t}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
        <motion.div className="space-y-6" {...enterUp(0.15)}>
          <Card className={cn("m3-paper", paperClasses(resolved.meta, syncedSettings.atelier_paper_theme))}>
            <CardContent className="p-6 sm:p-8">
              {note.content.trim() || html.trim() ? (
                <div
                  className="journal-content"
                  style={metaTextStyle(resolved.meta, syncedSettings.atelier_paper_theme)}
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              ) : (
                <p className="type-body-l text-m3-on-surface-variant">Cette note est vide.</p>
              )}
            </CardContent>
          </Card>
          <NoteMediaPanel items={note.media} legacy={legacy} />
        </motion.div>

        {headings.length > 0 && (
          <motion.aside className="hidden lg:block" {...enterUp(0.25)}>
            <nav className="sticky top-6 rounded-[24px] bg-m3-surface-container-low p-3" aria-label="Sommaire">
              <div className="mb-2 flex items-center justify-between px-3 pt-1">
                <div className="type-title-m text-m3-on-surface">Sommaire</div>
                <div className="flex h-6 min-w-6 items-center justify-center rounded-full bg-m3-secondary-container px-2 type-label-m text-m3-on-secondary-container">
                  {headings.length}
                </div>
              </div>
              <div className="space-y-0.5">
                {headings.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth", block: "center" })}
                    className={cn(
                      "state-layer w-full rounded-full px-3 py-2.5 text-left type-body-m text-m3-on-surface-variant hover:text-m3-on-surface",
                      h.level === 2 && "pl-6",
                      h.level === 3 && "pl-9"
                    )}
                  >
                    {h.text}
                  </button>
                ))}
              </div>
            </nav>
          </motion.aside>
        )}
      </div>

      {note.updatedAt !== note.createdAt && (
        <p className="mt-4 text-right type-body-s text-m3-on-surface-variant">
          Dernière modification : {formatDate(note.updatedAt)}
        </p>
      )}

      <BinderPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        value={note.binderId}
        onSelect={(binderId) => void apply({ binderId }, binderId ? "Note rangée." : "Note retirée du classeur.")}
      />

      <Dialog open={purgeOpen} onOpenChange={setPurgeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer définitivement ?</DialogTitle>
            <DialogDescription>
              La note et ses pièces jointes seront effacées de tous tes appareils. Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPurgeOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={() => void doPurge()} loading={busy}>
              Supprimer définitivement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AnimatedPage>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  destructive = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        "state-layer flex h-12 w-full items-center gap-3 px-4 text-left type-body-l",
        destructive ? "text-m3-error" : "text-m3-on-surface"
      )}
    >
      <span aria-hidden="true" className="flex text-m3-on-surface-variant">
        {icon}
      </span>
      {label}
    </button>
  );
}
