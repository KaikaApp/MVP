"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { BinderShell } from "./BinderShell";
import { FolderTree } from "./FolderTree";
import { NoteListFilters, NoteCard } from "./NoteList";
import { useBindersStore, useBindersActions } from "@/lib/stores/binders";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, BookOpen, Home, ChevronRight, X, Loader2, Feather, Check, Trash2, AlertCircle, Layers, Star, Archive, ArchiveRestore } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { IconButton, ShapeBadge, enterUp, spatialDefault, spatialFast, effectsDefault } from "@/components/m3";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/m3/ui/dialog";
import type { BinderNote } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";

export function BinderView({ binderId }: { binderId: string }) {
  const router = useRouter();
  const {
    folders,
    currentBinder,
    currentFolder,
    loading,
    error,
    getFilteredNotes,
  } = useBindersStore();

  const {
    fetchBinders,
    fetchFolders,
    fetchNotes,
    createFolder,
    updateNote,
    deleteNote,
    moveFolder,
    deleteFolderAndReassignNotes,
    setCurrentBinder,
    setCurrentFolder,
  } = useBindersActions();

  // État local pour la création de chapitre
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [folderError, setFolderError] = useState<string | null>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  // État pour la mise à la corbeille
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<BinderNote | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // État pour le sidebar mobile
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  useEscapeKey(showMobileSidebar, () => setShowMobileSidebar(false));

  // Charger le classeur (y compris en accès direct par l'URL), ses chapitres et ses notes
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!useBindersStore.getState().binders.some((b) => b.id === binderId)) {
        await fetchBinders();
      }
      if (cancelled) return;
      const binder = useBindersStore.getState().binders.find((b) => b.id === binderId) ?? null;
      if (useBindersStore.getState().currentBinder?.id !== binderId) setCurrentBinder(binder);
      await fetchFolders(binderId);
      await fetchNotes(binderId);
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [binderId, fetchBinders, setCurrentBinder, fetchFolders, fetchNotes]);

  // Focus sur l'input de création de chapitre
  useEffect(() => {
    if (showFolderInput) {
      setFolderError(null);
      setTimeout(() => folderInputRef.current?.focus(), 100);
    }
  }, [showFolderInput]);

  // Fermer le sidebar mobile quand on sélectionne un dossier
  useEffect(() => {
    setShowMobileSidebar(false);
  }, [currentFolder]);

  const filteredNotes = getFilteredNotes();

  // Créer un nouveau chapitre
  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    
    setIsCreatingFolder(true);
    setFolderError(null);
    
    try {
      const newFolder = await createFolder({
        binder_id: binderId,
        parent_id: currentFolder?.id || null,
        title: newFolderName.trim(),
        order: folders.filter(f => f.parent_id === (currentFolder?.id || null)).length,
      });

      if (newFolder) {
        setNewFolderName("");
        setShowFolderInput(false);
        await fetchFolders(binderId);
      } else {
        setFolderError(useBindersStore.getState().error || "Impossible de créer le chapitre.");
      }
    } catch {
      setFolderError("Erreur lors de la création du chapitre.");
    }
    
    setIsCreatingFolder(false);
  };

  // Annuler la création de chapitre
  const handleCancelFolderCreation = () => {
    setShowFolderInput(false);
    setNewFolderName("");
    setFolderError(null);
  };

  // Écrire une nouvelle note, rangée dans le chapitre ouvert (ou le classeur)
  const handleCreateNote = () => {
    const target = currentFolder?.id || binderId;
    router.push(`/notes/new?binder=${encodeURIComponent(target)}`);
  };

  // Ouvrir une note dans l'éditeur complet (mise en forme, médias, humeur…)
  const openNote = (note: BinderNote) => {
    router.push(`/notes/${note.id}/edit`);
  };

  // Ouvrir le dialogue de suppression
  const handleOpenDeleteDialog = (note: BinderNote, e: React.MouseEvent) => {
    e.stopPropagation();
    setNoteToDelete(note);
    setShowDeleteDialog(true);
  };

  // Supprimer la note
  const handleDeleteNote = async () => {
    if (!noteToDelete) return;
    
    setIsDeleting(true);
    const success = await deleteNote(noteToDelete.id);
    setIsDeleting(false);
    
    if (success) {
      setShowDeleteDialog(false);
      setNoteToDelete(null);
    }
  };

  // Supprimer un dossier (les notes sont réassignées au parent)
  const handleDeleteFolder = async (folderId: string) => {
    const success = await deleteFolderAndReassignNotes(folderId);
    if (success) {
      // Si le dossier supprimé était sélectionné, revenir au parent ou à "Tout"
      if (currentFolder?.id === folderId) {
        setCurrentFolder(null);
      }
      // Rafraîchir les données
      await fetchFolders(binderId);
      await fetchNotes(binderId);
    }
  };

  // Déplacer un dossier
  const handleMoveFolder = async (folderId: string, newParentId: string | null, newOrder: number) => {
    await moveFolder(folderId, newParentId, newOrder);
    // Rafraîchir les dossiers
    await fetchFolders(binderId);
  };

  // Préparation des intercalaires (sections de dossiers racine)
  const rootFolders = folders.filter(f => !f.parent_id);
  const tabs = rootFolders.map((folder, index) => ({
    id: folder.id,
    label: folder.title,
    color: ["#A5B4FC", "#F9A8D4", "#6EE7B7", "#FDBA74", "#93C5FD"][index % 5],
    isActive: currentFolder?.id === folder.id,
    onClick: () => setCurrentFolder(folder)
  }));

  // Ajout d'un intercalaire "Tout" au début
  tabs.unshift({
    id: "all",
    label: "Tout",
    color: "#CBD5E1",
    isActive: !currentFolder,
    onClick: () => setCurrentFolder(null)
  });

  // Contenu de la barre des chapitres (réutilisé pour mobile et bureau)
  const renderSidebar = () => (
    <>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Feather className="h-[18px] w-[18px] text-m3-secondary" aria-hidden="true" />
          <h3 className="type-title-s text-m3-on-surface-variant">Chapitres</h3>
        </div>
        <IconButton label="Nouveau chapitre" onClick={() => setShowFolderInput(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
        </IconButton>
      </div>

      {/* Création de chapitre */}
      <AnimatePresence>
        {showFolderInput && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ height: spatialFast, y: spatialFast, opacity: effectsDefault }}
            className="mb-4 overflow-hidden"
          >
            <div className="rounded-[20px] bg-m3-surface-container-high p-2 pl-3">
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: [0, -15, 10, 0] }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  <Feather className="h-[18px] w-[18px] shrink-0 text-m3-secondary" aria-hidden="true" />
                </motion.div>
                <div className="min-w-0 flex-1">
                  <Input
                    ref={folderInputRef}
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreateFolder();
                      if (e.key === "Escape") handleCancelFolderCreation();
                    }}
                    placeholder="Nom du chapitre..."
                    aria-label="Nom du chapitre"
                    className="h-10 rounded-full border-0 bg-transparent px-1 type-body-m focus:shadow-none"
                    disabled={isCreatingFolder}
                  />
                </div>
                <div className="flex shrink-0 gap-1">
                  <motion.button
                    type="button"
                    onClick={handleCreateFolder}
                    disabled={!newFolderName.trim() || isCreatingFolder}
                    aria-label="Créer le chapitre"
                    className="state-layer flex h-9 w-9 items-center justify-center rounded-full bg-m3-primary text-m3-on-primary disabled:cursor-not-allowed disabled:opacity-40"
                    whileTap={{ scale: 0.9, borderRadius: 10 }}
                    transition={spatialFast}
                  >
                    {isCreatingFolder ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    )}
                  </motion.button>
                  <IconButton
                    label="Annuler"
                    onClick={handleCancelFolderCreation}
                    disabled={isCreatingFolder}
                    className="h-9 w-9"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                </div>
              </div>
              {folderError && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mr-1 mt-2 flex items-start gap-2 rounded-[12px] bg-m3-error-container p-2 type-body-s text-m3-on-error-container"
                  role="alert"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{folderError}</span>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <FolderTree
        folders={folders}
        notes={[]}
        onSelectFolder={setCurrentFolder}
        onSelectNote={openNote}
        onDeleteFolder={handleDeleteFolder}
        onMoveFolder={handleMoveFolder}
        currentFolderId={currentFolder?.id}
      />

      {folders.length === 0 && !showFolderInput && (
        <motion.div className="py-10 text-center" {...enterUp(0.15, 12)}>
          <motion.div
            className="mx-auto mb-3 w-fit"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <ShapeBadge shape="clover4" tone="secondary" className="h-14 w-14">
              <Feather className="h-6 w-6" aria-hidden="true" />
            </ShapeBadge>
          </motion.div>
          <p className="mb-3 type-body-m text-m3-on-surface-variant">Aucun chapitre</p>
          <Button variant="ghost" size="sm" onClick={() => setShowFolderInput(true)}>
            <Plus aria-hidden="true" />
            Créer mon premier chapitre
          </Button>
        </motion.div>
      )}
    </>
  );

  return (
    <div className="relative h-full">
      <BinderShell activeBinder={currentBinder} tabs={tabs}>
        {/* Fil d'Ariane */}
        <nav aria-label="Fil d'Ariane" className="mb-4 flex items-center gap-1 type-label-l text-m3-on-surface-variant sm:mb-6">
          <button
            type="button"
            onClick={() => setCurrentFolder(null)}
            className="state-layer flex h-8 min-w-0 items-center gap-1.5 rounded-full px-2.5"
          >
            <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="max-w-[120px] truncate sm:max-w-none">{currentBinder?.name}</span>
          </button>
          {currentFolder && (
            <>
              <ChevronRight className="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
              <span className="truncate px-1 text-m3-on-surface" aria-current="page">
                {currentFolder.title}
              </span>
            </>
          )}
        </nav>

        <div className="flex h-full flex-col gap-4 lg:flex-row lg:gap-8">
          {/* Bouton chapitres (mobile) */}
          <motion.button
            type="button"
            onClick={() => setShowMobileSidebar(true)}
            className="state-layer flex h-10 w-fit items-center gap-2 rounded-full bg-m3-surface-container-high pl-3 pr-4 text-m3-on-surface lg:hidden"
            whileTap={{ scale: 0.96 }}
            transition={spatialFast}
            aria-haspopup="dialog"
          >
            <Layers className="h-[18px] w-[18px] text-m3-secondary" aria-hidden="true" />
            <span className="type-label-l">Chapitres</span>
            {folders.length > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-m3-secondary px-1.5 type-label-s text-m3-on-secondary">
                {folders.length}
              </span>
            )}
          </motion.button>

          {/* Barre latérale (bureau) */}
          <div className="hidden w-56 shrink-0 border-r border-m3-outline-variant/70 pr-4 lg:block xl:w-64 xl:pr-6">
            {renderSidebar()}
          </div>

          {/* Tiroir des chapitres (mobile) */}
          <AnimatePresence>
            {showMobileSidebar && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={effectsDefault}
                  onClick={() => setShowMobileSidebar(false)}
                  className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                  aria-hidden="true"
                />
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Chapitres"
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={spatialDefault}
                  className="fixed bottom-0 left-0 top-0 z-50 w-80 max-w-[88vw] overflow-y-auto rounded-r-[28px] bg-m3-surface-container-low text-m3-on-surface elev-3 lg:hidden"
                >
                  <div className="sticky top-0 z-10 flex items-center justify-between bg-m3-surface-container-low p-4 pl-5">
                    <div className="flex items-center gap-3">
                      <ShapeBadge shape="clover4" tone="secondary" className="h-10 w-10">
                        <Feather className="h-[18px] w-[18px]" aria-hidden="true" />
                      </ShapeBadge>
                      <h2 className="type-title-l">Chapitres</h2>
                    </div>
                    <IconButton label="Fermer" onClick={() => setShowMobileSidebar(false)}>
                      <X className="h-5 w-5" aria-hidden="true" />
                    </IconButton>
                  </div>
                  <div className="px-4 pb-6">
                    {renderSidebar()}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Zone centrale (notes) */}
          <div className="min-w-0 flex-1">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:mb-8 sm:flex-row sm:items-center sm:gap-4">
              <div className="min-w-0">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.h2
                    key={currentFolder?.id || "all"}
                    className="mb-1 truncate type-headline-s text-m3-on-surface"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ y: spatialFast, opacity: effectsDefault }}
                  >
                    {currentFolder ? currentFolder.title : "Toutes les entrées"}
                  </motion.h2>
                </AnimatePresence>
                <p className="type-body-m text-m3-on-surface-variant" aria-live="polite">
                  {filteredNotes.length} note{filteredNotes.length > 1 ? "s" : ""} trouvée
                  {filteredNotes.length > 1 ? "s" : ""}
                </p>
              </div>

              <Button size="lg" className="w-full sm:w-auto" onClick={handleCreateNote} disabled={!currentBinder}>
                <Plus aria-hidden="true" />
                Écrire
              </Button>
            </div>

            {/* Erreur globale */}
            {error && (
              <div
                className="mb-4 flex items-start gap-2 rounded-[20px] bg-m3-error-container p-4 type-body-m text-m3-on-error-container"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="type-title-s">Erreur</p>
                  <p>{error}</p>
                  {(error.includes("42P01") || error.includes("column")) && (
                    <p className="mt-1 type-body-s opacity-90">
                      💡 La base n&apos;est pas à jour : appliquez la migration de parité web / mobile.
                    </p>
                  )}
                </div>
              </div>
            )}

            <NoteListFilters />

            <AnimatePresence mode="popLayout">
              <motion.div
                key={currentFolder?.id || "all"}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ y: spatialDefault, opacity: effectsDefault }}
                className="grid grid-cols-1 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] sm:gap-4"
              >
                {filteredNotes.length > 0 ? (
                  filteredNotes.map((note) => (
                    <div key={note.id} className="group relative">
                      <NoteCard note={note} onClick={() => openNote(note)} />
                      <div className="absolute right-2 top-2 flex gap-1 transition-opacity focus-within:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void updateNote(note.id, { is_favorite: !note.is_favorite });
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-m3-surface-container-highest text-m3-on-surface-variant transition-colors hover:bg-m3-tertiary-container hover:text-m3-on-tertiary-container"
                          aria-label={note.is_favorite ? `Retirer ${note.title || "Sans titre"} des favoris` : `Ajouter ${note.title || "Sans titre"} aux favoris`}
                          aria-pressed={note.is_favorite}
                          title={note.is_favorite ? "Retirer des favoris" : "Favori"}
                        >
                          <Star className={cn("h-4 w-4", note.is_favorite && "fill-current")} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void updateNote(note.id, { is_archived: !note.is_archived });
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-m3-surface-container-highest text-m3-on-surface-variant transition-colors hover:bg-m3-secondary-container hover:text-m3-on-secondary-container"
                          aria-label={note.is_archived ? `Désarchiver ${note.title || "Sans titre"}` : `Archiver ${note.title || "Sans titre"}`}
                          title={note.is_archived ? "Désarchiver" : "Archiver"}
                        >
                          {note.is_archived ? (
                            <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Archive className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleOpenDeleteDialog(note, e)}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-m3-surface-container-highest text-m3-on-surface-variant transition-colors hover:bg-m3-error-container hover:text-m3-on-error-container"
                          aria-label={`Mettre ${note.title || "Sans titre"} à la corbeille`}
                          title="Mettre à la corbeille"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center sm:py-20">
                    <div className="mx-auto mb-4 w-fit">
                      <ShapeBadge shape="cookie9" tone="tertiary" className="h-16 w-16">
                        <BookOpen className="h-7 w-7" aria-hidden="true" />
                      </ShapeBadge>
                    </div>
                    <p className="type-body-l text-m3-on-surface-variant">Aucune pensée ici pour le moment...</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </BinderShell>

      {/* Confirmation de suppression */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-m3-error">Mettre cette note à la corbeille ?</DialogTitle>
            <DialogDescription>
              Elle restera récupérable depuis la corbeille de « Mes notes », sur le web comme sur le mobile.
            </DialogDescription>
          </DialogHeader>

          {noteToDelete && (
            <div className="rounded-[20px] bg-m3-error-container p-4 text-m3-on-error-container">
              <p className="type-title-s">{noteToDelete.title || "Sans titre"}</p>
              <p className="mt-1 line-clamp-2 type-body-s opacity-90">
                {noteToDelete.content ? noteToDelete.content.slice(0, 100) + "…" : "Aucun contenu"}
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                setShowDeleteDialog(false);
                setNoteToDelete(null);
              }}
            >
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDeleteNote} disabled={isDeleting}>
              {isDeleting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Mise à la corbeille…
                </>
              ) : (
                <>
                  <Trash2 aria-hidden="true" />
                  Mettre à la corbeille
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
