"use client";

import { useEffect, useState, useRef } from "react";
import { BinderShell } from "./BinderShell";
import { FolderTree } from "./FolderTree";
import { NoteListFilters, NoteCard } from "./NoteList";
import { useBindersStore, useBindersActions } from "@/lib/stores/binders";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, BookOpen, Home, ChevronRight, X, Loader2, Feather, Check, Trash2, AlertCircle, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RichJournalEditor } from "@/components/journal/rich-journal-editor";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BinderNote } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BinderView({ binderId }: { binderId: string }) {
  const { 
    binders, 
    folders, 
    notes,
    currentBinder, 
    currentFolder, 
    currentNote,
    loading,
    error,
    getFilteredNotes 
  } = useBindersStore();
  
  const { 
    fetchFolders, 
    fetchNotes, 
    createFolder,
    createNote,
    updateNote,
    deleteNote,
    moveFolder,
    deleteFolderAndReassignNotes,
    setCurrentBinder, 
    setCurrentFolder,
    setCurrentNote 
  } = useBindersActions();

  // État local pour l'édition de note
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // État local pour la création de chapitre
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [folderError, setFolderError] = useState<string | null>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  // État pour la suppression
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<BinderNote | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // État pour le sidebar mobile
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  // Charger les données du classeur
  useEffect(() => {
    const binder = binders.find(b => b.id === binderId);
    if (binder) setCurrentBinder(binder);
    
    fetchFolders(binderId);
    fetchNotes(binderId);
  }, [binderId, binders, setCurrentBinder, fetchFolders, fetchNotes]);

  // Synchroniser l'état local quand une note est sélectionnée
  useEffect(() => {
    if (currentNote) {
      setEditTitle(currentNote.title || "");
      setEditContent(currentNote.content || "");
      setTimeout(() => titleInputRef.current?.focus(), 100);
    } else {
      setEditTitle("");
      setEditContent("");
      setIsCreating(false);
    }
  }, [currentNote]);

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
        setFolderError("Impossible de créer le chapitre. Vérifiez que la table 'binder_folders' existe dans Supabase.");
      }
    } catch (err) {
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

  // Créer une nouvelle note
  const handleCreateNote = async () => {
    if (!currentBinder) return;
    
    setIsCreating(true);
    
    const newNote = await createNote({
      binder_id: binderId,
      folder_id: currentFolder?.id || null,
      title: "",
      content: "",
      emotions: [],
      tags: [],
      date: new Date().toISOString().split("T")[0],
      is_favorite: false,
      is_archived: false,
      order: notes.length,
    });

    if (newNote) {
      setCurrentNote(newNote);
    } else {
      setIsCreating(false);
    }
  };

  // Sauvegarder la note
  const handleSaveNote = async () => {
    if (!currentNote) return;
    
    setIsSaving(true);
    
    await updateNote(currentNote.id, {
      title: editTitle.trim() || "Sans titre",
      content: editContent,
    });
    
    setIsSaving(false);
    setCurrentNote(null);
  };

  // Annuler et fermer
  const handleCancel = () => {
    setCurrentNote(null);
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
      if (currentNote?.id === noteToDelete.id) {
        setCurrentNote(null);
      }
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

  // Composant Sidebar (réutilisé pour mobile et desktop)
  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Feather className="w-4 h-4 text-kaika-lavender-400" />
          <h3 className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">Chapitres</h3>
        </div>
        <motion.button 
          onClick={() => setShowFolderInput(true)}
          className="p-2 hover:bg-kaika-lavender-100 dark:hover:bg-zinc-800 rounded-xl transition-colors group"
          title="Nouveau chapitre"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus className="w-4 h-4 text-zinc-400 group-hover:text-kaika-lavender-500 transition-colors" />
        </motion.button>
      </div>

      {/* Input pour créer un chapitre - Design carte */}
      <AnimatePresence>
        {showFolderInput && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="mb-4 overflow-hidden"
          >
            <div className="p-3 bg-gradient-to-br from-kaika-lavender-50 to-kaika-peach-50/30 dark:from-zinc-800 dark:to-zinc-800/50 rounded-xl border border-kaika-lavender-200/60 dark:border-zinc-700 shadow-sm">
              <div className="flex items-center gap-2.5">
                <motion.div
                  animate={{ rotate: [0, -15, 10, 0] }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  <Feather className="w-4 h-4 text-kaika-lavender-500 flex-shrink-0" />
                </motion.div>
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
                  className="h-8 text-sm border-none bg-transparent focus-visible:ring-0 px-1 placeholder:text-zinc-400"
                  disabled={isCreatingFolder}
                />
                <div className="flex gap-1.5 flex-shrink-0">
                  <motion.button
                    onClick={handleCreateFolder}
                    disabled={!newFolderName.trim() || isCreatingFolder}
                    className="p-1.5 bg-kaika-lavender-500 hover:bg-kaika-lavender-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isCreatingFolder ? (
                      <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5 text-white" />
                    )}
                  </motion.button>
                  <motion.button
                    onClick={handleCancelFolderCreation}
                    disabled={isCreatingFolder}
                    className="p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <X className="w-3.5 h-3.5 text-zinc-400" />
                  </motion.button>
                </div>
              </div>
              {folderError && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2.5 flex items-start gap-2 text-xs text-red-600 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg"
                >
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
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
        onSelectNote={setCurrentNote}
        onDeleteFolder={handleDeleteFolder}
        onMoveFolder={handleMoveFolder}
        currentFolderId={currentFolder?.id}
      />

      {folders.length === 0 && !showFolderInput && (
        <motion.div 
          className="text-center py-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Feather className="w-8 h-8 text-zinc-200 dark:text-zinc-700 mx-auto mb-3" />
          </motion.div>
          <p className="text-sm text-zinc-400 mb-3">Aucun chapitre</p>
          <motion.button
            onClick={() => setShowFolderInput(true)}
            className="text-sm text-kaika-lavender-500 hover:text-kaika-lavender-600 font-medium px-4 py-2 rounded-xl hover:bg-kaika-lavender-50 dark:hover:bg-kaika-lavender-900/20 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            + Créer mon premier chapitre
          </motion.button>
        </motion.div>
      )}
    </>
  );

  return (
    <div className="relative h-full">
      <BinderShell activeBinder={currentBinder} tabs={tabs}>
        {/* Breadcrumb - Responsive */}
        <div className="flex items-center gap-2 mb-4 sm:mb-6 text-xs sm:text-sm text-zinc-400">
          <button 
            onClick={() => setCurrentFolder(null)} 
            className="hover:text-kaika-lavender-500 transition-colors flex items-center gap-1 min-w-0"
          >
            <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
            <span className="truncate max-w-[100px] sm:max-w-none">{currentBinder?.name}</span>
          </button>
          {currentFolder && (
            <>
              <ChevronRight className="w-3 h-3 text-zinc-300 flex-shrink-0" />
              <span className="text-zinc-800 dark:text-zinc-200 font-medium truncate">{currentFolder.title}</span>
            </>
          )}
        </div>

        <div className="flex flex-col lg:flex-row h-full gap-4 lg:gap-8">
          {/* Bouton toggle sidebar mobile */}
          <motion.button
            onClick={() => setShowMobileSidebar(true)}
            className="lg:hidden flex items-center gap-2.5 px-4 py-2.5 bg-white dark:bg-zinc-800 rounded-xl text-sm text-zinc-600 dark:text-zinc-400 w-fit border border-zinc-200/80 dark:border-zinc-700 shadow-sm"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Layers className="w-4 h-4 text-kaika-lavender-500" />
            <span className="font-medium">Chapitres</span>
            {folders.length > 0 && (
              <span className="text-xs bg-kaika-lavender-100 dark:bg-kaika-lavender-900/30 text-kaika-lavender-600 dark:text-kaika-lavender-400 px-1.5 py-0.5 rounded-full">
                {folders.length}
              </span>
            )}
          </motion.button>

          {/* Sidebar Desktop */}
          <div className="hidden lg:block w-56 xl:w-64 flex-shrink-0 border-r border-zinc-100 dark:border-zinc-800 pr-4 xl:pr-6">
            <SidebarContent />
          </div>

          {/* Sidebar Mobile (Drawer) */}
          <AnimatePresence>
            {showMobileSidebar && (
              <>
                {/* Overlay */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowMobileSidebar(false)}
                  className="lg:hidden fixed inset-0 bg-black/50 z-40"
                />
                {/* Drawer */}
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  className="lg:hidden fixed left-0 top-0 bottom-0 w-80 bg-white dark:bg-zinc-900 z-50 shadow-2xl overflow-y-auto"
                >
                  {/* Header du drawer */}
                  <div className="sticky top-0 bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-kaika-lavender-100 to-kaika-peach-100 dark:from-kaika-lavender-900/30 dark:to-kaika-peach-900/30 flex items-center justify-center">
                        <Feather className="w-4 h-4 text-kaika-lavender-500" />
                      </div>
                      <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">Chapitres</h2>
                    </div>
                    <motion.button
                      onClick={() => setShowMobileSidebar(false)}
                      className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <X className="w-5 h-5 text-zinc-500" />
                    </motion.button>
                  </div>
                  <div className="p-4">
                    <SidebarContent />
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Zone Centrale (Notes) */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold text-zinc-800 dark:text-zinc-100 mb-1 truncate">
                  {currentFolder ? currentFolder.title : "Toutes les entrées"}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500">
                  {filteredNotes.length} note{filteredNotes.length > 1 ? 's' : ''} trouvée{filteredNotes.length > 1 ? 's' : ''}
                </p>
              </div>
              
              <Button
                className="rounded-full bg-kaika-lavender-500 hover:bg-kaika-lavender-600 shadow-glow w-full sm:w-auto"
                onClick={handleCreateNote}
                disabled={loading || isCreating}
              >
                {isCreating ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4 mr-2" />
                )}
                Écrire
              </Button>
            </div>

            {/* Message d'erreur global */}
            {error && (
              <div className="mb-4 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs sm:text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Erreur</p>
                  <p>{error}</p>
                  {error.includes("42P01") && (
                    <p className="mt-1 text-xs">
                      💡 La table n'existe pas. Exécutez la migration dans Supabase.
                    </p>
                  )}
                </div>
              </div>
            )}

            <NoteListFilters />

            <AnimatePresence mode="popLayout">
              <motion.div 
                key={currentFolder?.id || 'all'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4"
              >
                {filteredNotes.length > 0 ? (
                  filteredNotes.map(note => (
                    <div key={note.id} className="relative group">
                      <NoteCard 
                        note={note} 
                        onClick={() => setCurrentNote(note)} 
                      />
                      {/* Bouton supprimer */}
                      <button
                        onClick={(e) => handleOpenDeleteDialog(note, e)}
                        className="absolute top-2 right-2 sm:top-3 sm:right-3 p-1.5 sm:p-2 rounded-lg bg-white/80 dark:bg-zinc-800/80 opacity-0 group-hover:opacity-100 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all shadow-sm"
                        title="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-400 hover:text-red-500 transition-colors" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-12 sm:py-20 text-center">
                    <BookOpen className="w-10 h-10 sm:w-12 sm:h-12 text-zinc-200 mx-auto mb-4" />
                    <p className="text-zinc-400 font-medium text-sm sm:text-base">Aucune pensée ici pour le moment...</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </BinderShell>

      {/* Modal / Overlay pour l'édition de note - Responsive */}
      <AnimatePresence>
        {currentNote && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-50 bg-white dark:bg-zinc-900 overflow-y-auto"
          >
            <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
              {/* Header */}
              <div className="flex items-center justify-between mb-6 sm:mb-8 sticky top-0 bg-white dark:bg-zinc-900 py-2 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 z-10">
                <button 
                  onClick={handleCancel}
                  className="flex items-center gap-1 sm:gap-2 text-zinc-400 hover:text-zinc-600 transition-colors text-sm sm:text-base"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="hidden sm:inline">Fermer</span>
                </button>
                
                <div className="flex gap-2 sm:gap-4">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setNoteToDelete(currentNote);
                      setShowDeleteDialog(true);
                    }}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 hidden sm:flex"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Supprimer
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleCancel} className="hidden sm:flex">
                    Annuler
                  </Button>
                  <Button 
                    size="sm"
                    className="bg-kaika-lavender-500 hover:bg-kaika-lavender-600"
                    onClick={handleSaveNote}
                    disabled={isSaving}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-1 sm:mr-2 animate-spin" />
                        <span className="hidden sm:inline">Sauvegarde...</span>
                      </>
                    ) : (
                      <span>Enregistrer</span>
                    )}
                  </Button>
                </div>
              </div>

              {/* Titre */}
              <input 
                ref={titleInputRef}
                type="text" 
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full text-2xl sm:text-3xl lg:text-4xl font-bold bg-transparent border-none focus:ring-0 focus:outline-none mb-6 sm:mb-8 placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
                placeholder="Titre de ma note..."
              />

              {/* Éditeur */}
              <RichJournalEditor 
                initialHtml={currentNote.content || ""} 
                placeholder="Commence à raconter ton histoire..."
                onChange={(value) => setEditContent(value.html)}
              />

              {/* Actions mobile en bas */}
              <div className="sm:hidden fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setNoteToDelete(currentNote);
                    setShowDeleteDialog(true);
                  }}
                  className="text-red-600 flex-1"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={handleCancel} className="flex-1">
                  Annuler
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialog de confirmation de suppression */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-md mx-4 sm:mx-auto">
          <DialogHeader>
            <DialogTitle className="text-red-700">Supprimer cette note ?</DialogTitle>
            <DialogDescription>
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          
          {noteToDelete && (
            <div className="py-4">
              <div className="p-3 sm:p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                <p className="font-medium text-zinc-800 dark:text-zinc-200 text-sm sm:text-base">
                  {noteToDelete.title || "Sans titre"}
                </p>
                <p className="text-xs sm:text-sm text-zinc-500 mt-1 line-clamp-2">
                  {noteToDelete.content ? 
                    noteToDelete.content.replace(/<[^>]*>/g, '').slice(0, 100) + '...' : 
                    "Aucun contenu"
                  }
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              variant="outline" 
              onClick={() => {
                setShowDeleteDialog(false);
                setNoteToDelete(null);
              }}
              className="flex-1 sm:flex-none"
            >
              Annuler
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteNote}
              disabled={isDeleting}
              className="flex-1 sm:flex-none"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Suppression...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
