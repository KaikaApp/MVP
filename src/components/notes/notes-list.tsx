"use client";

/**
 * « Mes notes » : même organisation que la liste du mobile.
 * Onglets Tous / Favoris / Archives / Corbeille (avec compteurs), tri
 * (modifiées récemment, plus anciennes, titre), recherche sans accents,
 * affichage liste groupée par jour ou grille, pagination.
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  Archive,
  ArchiveRestore,
  FileDown,
  FileText,
  FolderInput,
  LayoutGrid,
  List as ListIcon,
  MoreVertical,
  NotebookPen,
  Plus,
  Search,
  Star,
  Trash2,
  Paperclip,
  CalendarDays,
  BookOpenText,
  X,
} from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/m3/ui/dialog";
import { PageHeader, Skeleton, ShapeBadge, enterUp, spatialFast } from "@/components/m3";
import { AnimatedPage } from "@/components/app/animated-page";
import { BinderPickerDialog, binderLabel, useBinderOptions } from "@/components/notes/binder-picker";
import { useNotesStore } from "@/lib/stores/notes";
import { countWords, displayTitle, emotionInfo, localDayKey, notePreview, shiftDayKey, type Note } from "@/lib/notes/model";
import { matchesSearch, noteSearchText, normalizeSearch } from "@/lib/notes/search";
import { exportNotesPdf, exportNotesTxt } from "@/lib/notes/export";
import { cn } from "@/lib/utils";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";

type Tab = "all" | "favorites" | "archived" | "trash";
type Sort = "updatedDesc" | "updatedAsc" | "titleAsc";
type View = "list" | "grid";

const PAGE_SIZE = 30;
const VIEW_KEY = "kaika_notes_view";

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "favorites", label: "Favoris" },
  { id: "archived", label: "Archives" },
  { id: "trash", label: "Corbeille" },
];

function inTab(note: Note, tab: Tab): boolean {
  switch (tab) {
    case "all":
      return !note.deletedAt && !note.isArchived;
    case "favorites":
      return !note.deletedAt && !note.isArchived && note.isFavorite;
    case "archived":
      return !note.deletedAt && note.isArchived;
    case "trash":
      return !!note.deletedAt;
  }
}

function parseTab(value: string | null): Tab {
  return value === "favorites" || value === "archived" || value === "trash" ? value : "all";
}

function dayLabel(day: string, today: string): string {
  if (day === today) return "Aujourd'hui";
  if (day === shiftDayKey(today, -1)) return "Hier";
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const sameYear = day.slice(0, 4) === today.slice(0, 4);
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(date);
}

export function NotesList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const notes = useNotesStore((s) => s.notes);
  const loaded = useNotesStore((s) => s.loaded);
  const loading = useNotesStore((s) => s.loading);
  const error = useNotesStore((s) => s.error);
  const fetchAll = useNotesStore((s) => s.fetchAll);
  const toggleFavorite = useNotesStore((s) => s.toggleFavorite);
  const setArchived = useNotesStore((s) => s.setArchived);
  const moveToBinder = useNotesStore((s) => s.moveToBinder);
  const trash = useNotesStore((s) => s.trash);
  const restore = useNotesStore((s) => s.restore);
  const purge = useNotesStore((s) => s.purge);
  const emptyTrash = useNotesStore((s) => s.emptyTrash);
  const binderOptions = useBinderOptions();

  const [tab, setTab] = useState<Tab>(() => parseTab(searchParams.get("tab")));
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sort, setSort] = useState<Sort>("updatedDesc");
  const [view, setView] = useState<View>("list");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [today, setToday] = useState("");
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [moveFor, setMoveFor] = useState<Note | null>(null);
  const [purgeFor, setPurgeFor] = useState<Note | null>(null);
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [busy, setBusy] = useState(false);
  useEscapeKey(menuFor !== null, () => setMenuFor(null));

  useEffect(() => {
    void fetchAll(true);
  }, [fetchAll]);

  useEffect(() => {
    setToday(localDayKey(new Date()));
    try {
      const saved = window.localStorage.getItem(VIEW_KEY);
      if (saved === "grid" || saved === "list") setView(saved);
    } catch {
      /* stockage indisponible : vue par défaut */
    }
  }, []);

  const changeView = (next: View) => {
    setView(next);
    try {
      window.localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* sans conséquence */
    }
  };

  const changeTab = (next: Tab) => {
    setTab(next);
    setLimit(PAGE_SIZE);
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") params.delete("tab");
    else params.set("tab", next);
    router.replace(`/notes${params.toString() ? `?${params}` : ""}`, { scroll: false });
  };

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { all: 0, favorites: 0, archived: 0, trash: 0 };
    let words = 0;
    for (const n of notes) {
      if (inTab(n, "all")) {
        c.all += 1;
        words += countWords(n.content);
      }
      if (inTab(n, "favorites")) c.favorites += 1;
      if (inTab(n, "archived")) c.archived += 1;
      if (inTab(n, "trash")) c.trash += 1;
    }
    return { ...c, words };
  }, [notes]);

  const filtered = useMemo(() => {
    const list = notes.filter((n) => inTab(n, tab));
    const searched = query.trim() ? list.filter((n) => matchesSearch(noteSearchText(n), query)) : list;
    const sorted = searched.slice();
    if (sort === "titleAsc") {
      sorted.sort((a, b) => normalizeSearch(displayTitle(a)).localeCompare(normalizeSearch(displayTitle(b)), "fr"));
    } else {
      sorted.sort((a, b) =>
        sort === "updatedDesc" ? b.updatedAt.localeCompare(a.updatedAt) : a.updatedAt.localeCompare(b.updatedAt)
      );
    }
    return sorted;
  }, [notes, tab, query, sort]);

  const visible = filtered.slice(0, limit);

  const groups = useMemo(() => {
    if (sort === "titleAsc" || !today) return [{ key: "all", label: "", notes: visible }];
    const out: { key: string; label: string; notes: Note[] }[] = [];
    for (const n of visible) {
      const day = localDayKey(new Date(n.updatedAt));
      const last = out[out.length - 1];
      if (last && last.key === day) last.notes.push(n);
      else out.push({ key: day, label: dayLabel(day, today), notes: [n] });
    }
    return out;
  }, [visible, sort, today]);

  const run = async (action: () => Promise<void>, message?: string) => {
    setBusy(true);
    await action();
    setBusy(false);
    const err = useNotesStore.getState().error;
    if (err) toast.error(err);
    else if (message) toast.success(message);
  };

  const onEmptyTrash = async () => {
    setBusy(true);
    const total = counts.trash;
    const purged = await emptyTrash();
    setBusy(false);
    setConfirmEmpty(false);
    if (purged < total) toast.error(useNotesStore.getState().error ?? "La corbeille n'a pas pu être entièrement vidée.");
    else toast.success("Corbeille vidée.");
  };

  const exportVisible = (format: "pdf" | "txt") => {
    const title = `Mes notes — ${TABS.find((t) => t.id === tab)?.label ?? ""}`;
    if (filtered.length === 0) {
      toast.info("Aucune note à exporter.");
      return;
    }
    if (format === "pdf") exportNotesPdf(filtered, title);
    else exportNotesTxt(filtered, title);
  };

  return (
    <AnimatedPage>
      <PageHeader
        icon={<NotebookPen className="h-6 w-6" aria-hidden="true" />}
        shape="cookie9"
        tone="primary"
        title="Mes notes"
        subtitle={
          loaded
            ? `${counts.all} note${counts.all > 1 ? "s" : ""} · ${counts.words.toLocaleString("fr-FR")} mot${counts.words > 1 ? "s" : ""}`
            : "Tous tes écrits, au même endroit"
        }
        actions={
          <Button asChild variant="premium">
            <Link href="/notes/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nouvelle note
            </Link>
          </Button>
        }
      />

      {/* Onglets */}
      <motion.div
        className="mb-4 flex gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Filtrer les notes"
        {...enterUp(0.06)}
      >
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => changeTab(t.id)}
              className={cn(
                "state-layer flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 type-label-l transition-colors",
                active
                  ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
                  : "border-m3-outline-variant text-m3-on-surface-variant"
              )}
            >
              {t.label}
              <span
                className={cn(
                  "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 type-label-s",
                  active ? "bg-m3-on-secondary-container/15" : "bg-m3-surface-container-highest"
                )}
              >
                {counts[t.id]}
              </span>
            </button>
          );
        })}
      </motion.div>

      {/* Recherche, tri, vue */}
      <motion.div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center" {...enterUp(0.1)}>
        <div className="relative flex-1">
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
            placeholder="Rechercher (titre, texte, tags)…"
            aria-label="Rechercher dans mes notes"
            icon={<Search className="h-5 w-5" aria-hidden="true" />}
            className="h-12 rounded-full border-transparent bg-m3-surface-container-high pr-12 hover:border-transparent"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="state-layer absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-m3-on-surface-variant"
              aria-label="Effacer la recherche"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="notes-sort" className="sr-only">
            Trier
          </label>
          <select
            id="notes-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="h-12 rounded-full border border-m3-outline-variant bg-transparent px-4 type-label-l text-m3-on-surface focus:border-m3-primary focus:outline-none"
          >
            <option value="updatedDesc">Plus récentes</option>
            <option value="updatedAsc">Plus anciennes</option>
            <option value="titleAsc">Titre (A → Z)</option>
          </select>
          <div className="flex rounded-full bg-m3-surface-container-high p-1" role="group" aria-label="Affichage">
            <button
              type="button"
              onClick={() => changeView("list")}
              aria-pressed={view === "list"}
              aria-label="Liste"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                view === "list" ? "bg-m3-secondary-container text-m3-on-secondary-container" : "text-m3-on-surface-variant"
              )}
            >
              <ListIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => changeView("grid")}
              aria-pressed={view === "grid"}
              aria-label="Grille"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                view === "grid" ? "bg-m3-secondary-container text-m3-on-secondary-container" : "text-m3-on-surface-variant"
              )}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Barre d'actions de l'onglet */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <p className="mr-auto type-body-m text-m3-on-surface-variant" aria-live="polite">
          {query.trim()
            ? `${filtered.length} résultat${filtered.length > 1 ? "s" : ""}`
            : `${filtered.length} note${filtered.length > 1 ? "s" : ""}`}
        </p>
        <Button variant="ghost" size="sm" onClick={() => exportVisible("pdf")} disabled={filtered.length === 0}>
          <FileDown className="h-4 w-4" aria-hidden="true" />
          PDF
        </Button>
        <Button variant="ghost" size="sm" onClick={() => exportVisible("txt")} disabled={filtered.length === 0}>
          <FileText className="h-4 w-4" aria-hidden="true" />
          TXT
        </Button>
        {tab === "trash" && counts.trash > 0 && (
          <Button variant="destructive" size="sm" onClick={() => setConfirmEmpty(true)} disabled={busy}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Vider la corbeille
          </Button>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-[20px] bg-m3-error-container p-4 type-body-m text-m3-on-error-container" role="alert">
          {error}
        </div>
      )}

      {!loaded && loading ? (
        <div className="space-y-3" role="status" aria-label="Chargement des notes">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState tab={tab} searching={!!query.trim()} />
      ) : (
        <div className="space-y-8">
          {groups.map((group) => (
            <section key={group.key} aria-label={group.label || undefined}>
              {group.label && (
                <h2 className="mb-3 px-1 type-title-s capitalize text-m3-on-surface-variant">{group.label}</h2>
              )}
              <ul
                className={cn(
                  view === "grid"
                    ? "grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
                    : "space-y-2"
                )}
              >
                <AnimatePresence initial={false}>
                  {group.notes.map((note) => (
                    <motion.li
                      key={note.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={spatialFast}
                      className="relative"
                    >
                      <NoteRowCard
                        note={note}
                        view={view}
                        binderName={binderLabel(binderOptions, note.binderId)}
                        menuOpen={menuFor === note.id}
                        onToggleMenu={() => setMenuFor(menuFor === note.id ? null : note.id)}
                      />
                      {menuFor === note.id && (
                        <>
                          <button
                            type="button"
                            className="fixed inset-0 z-30 cursor-default"
                            aria-label="Fermer le menu"
                            onClick={() => setMenuFor(null)}
                          />
                          <div
                            role="menu"
                            className="absolute right-2 top-12 z-40 w-60 overflow-hidden rounded-[16px] bg-m3-surface-container py-2 text-m3-on-surface elev-2"
                          >
                            {note.deletedAt ? (
                              <>
                                <MenuItem
                                  icon={<ArchiveRestore className="h-4 w-4" />}
                                  label="Restaurer"
                                  onClick={() => {
                                    setMenuFor(null);
                                    void run(() => restore(note.id), "Note restaurée.");
                                  }}
                                />
                                <MenuItem
                                  icon={<Trash2 className="h-4 w-4" />}
                                  label="Supprimer définitivement"
                                  destructive
                                  onClick={() => {
                                    setMenuFor(null);
                                    setPurgeFor(note);
                                  }}
                                />
                              </>
                            ) : (
                              <>
                                <MenuItem
                                  icon={<Star className={cn("h-4 w-4", note.isFavorite && "fill-current")} />}
                                  label={note.isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                                  onClick={() => {
                                    setMenuFor(null);
                                    void run(() => toggleFavorite(note.id));
                                  }}
                                />
                                <MenuItem
                                  icon={note.isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                                  label={note.isArchived ? "Désarchiver" : "Archiver"}
                                  onClick={() => {
                                    setMenuFor(null);
                                    void run(
                                      () => setArchived(note.id, !note.isArchived),
                                      note.isArchived ? "Note désarchivée." : "Note archivée."
                                    );
                                  }}
                                />
                                <MenuItem
                                  icon={<FolderInput className="h-4 w-4" />}
                                  label="Ranger dans un classeur"
                                  onClick={() => {
                                    setMenuFor(null);
                                    setMoveFor(note);
                                  }}
                                />
                                <div className="my-1 h-px bg-m3-outline-variant" aria-hidden="true" />
                                <MenuItem
                                  icon={<Trash2 className="h-4 w-4" />}
                                  label="Mettre à la corbeille"
                                  destructive
                                  onClick={() => {
                                    setMenuFor(null);
                                    void run(() => trash(note.id), "Note mise à la corbeille.");
                                  }}
                                />
                              </>
                            )}
                          </div>
                        </>
                      )}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </section>
          ))}

          {filtered.length > visible.length && (
            <div className="flex justify-center">
              <Button variant="outline" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                Charger plus ({filtered.length - visible.length} restante{filtered.length - visible.length > 1 ? "s" : ""})
              </Button>
            </div>
          )}
        </div>
      )}

      <BinderPickerDialog
        open={!!moveFor}
        onOpenChange={(open) => !open && setMoveFor(null)}
        value={moveFor?.binderId ?? null}
        onSelect={(binderId) => {
          const target = moveFor;
          if (!target) return;
          void run(() => moveToBinder(target.id, binderId), binderId ? "Note rangée." : "Note retirée du classeur.");
        }}
      />

      <Dialog open={!!purgeFor} onOpenChange={(open) => !open && setPurgeFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer définitivement ?</DialogTitle>
            <DialogDescription>
              « {purgeFor ? displayTitle(purgeFor) : ""} » et ses pièces jointes seront effacées de tous tes appareils.
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPurgeFor(null)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              loading={busy}
              onClick={() => {
                const target = purgeFor;
                if (!target) return;
                void run(() => purge(target.id), "Note supprimée définitivement.").then(() => setPurgeFor(null));
              }}
            >
              Supprimer définitivement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmEmpty} onOpenChange={setConfirmEmpty}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Vider la corbeille ?</DialogTitle>
            <DialogDescription>
              {counts.trash} note{counts.trash > 1 ? "s" : ""} et leurs pièces jointes seront effacées de tous tes
              appareils. Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirmEmpty(false)}>
              Annuler
            </Button>
            <Button variant="destructive" loading={busy} onClick={() => void onEmptyTrash()}>
              Vider la corbeille
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AnimatedPage>
  );
}

function NoteRowCard({
  note,
  view,
  binderName,
  menuOpen,
  onToggleMenu,
}: {
  note: Note;
  view: View;
  binderName: string | null;
  menuOpen: boolean;
  onToggleMenu: () => void;
}) {
  const emo = emotionInfo(note.emotion);
  const preview = notePreview(note.content, view === "grid" ? 220 : 160);
  const time = new Date(note.updatedAt);
  const timeLabel = isNaN(time.getTime())
    ? ""
    : new Intl.DateTimeFormat("fr-FR", view === "grid" ? { day: "numeric", month: "short" } : { hour: "2-digit", minute: "2-digit" }).format(time);
  const files = note.media.length;

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-[20px] bg-m3-surface-container text-m3-on-surface transition-[border-radius] hover:rounded-[28px]",
        view === "grid" && "h-full"
      )}
    >
      <Link
        href={`/notes/${note.id}`}
        className="state-layer block h-full p-4 pr-14"
      >
        <div className="mb-1 flex items-center gap-2">
          {emo && (
            <span className="text-lg" role="img" aria-label={emo.label}>
              {emo.emoji}
            </span>
          )}
          <h3 className="line-clamp-1 type-title-m">{displayTitle(note)}</h3>
          {note.isFavorite && <Star className="h-4 w-4 shrink-0 fill-m3-tertiary text-m3-tertiary" aria-label="Favori" />}
        </div>
        {preview && (
          <p className={cn("type-body-m text-m3-on-surface-variant", view === "grid" ? "line-clamp-4" : "line-clamp-2")}>
            {preview}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2 type-label-m text-m3-on-surface-variant">
          {timeLabel && <span>{timeLabel}</span>}
          {note.journalDate && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Journal
            </span>
          )}
          {note.storyQuestion && (
            <span className="inline-flex items-center gap-1">
              <BookOpenText className="h-3.5 w-3.5" aria-hidden="true" />
              Récit
            </span>
          )}
          {binderName && (
            <span className="inline-flex max-w-[12rem] items-center gap-1 truncate">
              <FolderInput className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{binderName}</span>
            </span>
          )}
          {files > 0 && (
            <span className="inline-flex items-center gap-1">
              <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
              {files}
            </span>
          )}
          {note.tags.slice(0, 3).map((t) => (
            <span key={t} className="rounded-[6px] bg-m3-secondary-container px-1.5 text-m3-on-secondary-container">
              #{t}
            </span>
          ))}
        </div>
      </Link>
      <button
        type="button"
        onClick={onToggleMenu}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`Actions pour ${displayTitle(note)}`}
        className="state-layer absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full text-m3-on-surface-variant"
      >
        <MoreVertical className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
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

function EmptyState({ tab, searching }: { tab: Tab; searching: boolean }) {
  const text = searching
    ? "Aucune note ne correspond à ta recherche."
    : tab === "favorites"
    ? "Aucun favori pour l'instant. Touche l'étoile d'une note pour la retrouver ici."
    : tab === "archived"
    ? "Aucune note archivée."
    : tab === "trash"
    ? "La corbeille est vide."
    : "Tu n'as encore rien écrit. Ta première note t'attend.";
  return (
    <motion.div className="py-16 text-center" {...enterUp(0.1)}>
      <div className="mx-auto mb-4 w-fit">
        <ShapeBadge shape="cookie9" tone="tertiary" className="h-16 w-16">
          <NotebookPen className="h-7 w-7" aria-hidden="true" />
        </ShapeBadge>
      </div>
      <p className="mb-6 type-body-l text-m3-on-surface-variant">{text}</p>
      {tab === "all" && !searching && (
        <Button asChild variant="premium">
          <Link href="/notes/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Écrire une note
          </Link>
        </Button>
      )}
    </motion.div>
  );
}
