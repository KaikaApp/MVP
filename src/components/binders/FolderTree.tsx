"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Feather, Leaf, FileText, GripVertical, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { spatialFast, effectsDefault } from "@/components/m3";
import { BinderFolder, BinderNote } from "@/lib/types";

// Palette de couleurs par profondeur d'imbrication
const depthColors = [
  "bg-m3-surface-container",
  "bg-m3-surface-container-high",
  "bg-m3-surface-container-highest",
  "bg-m3-surface-container-highest",
];

// Couleurs d'accent pour les icônes par profondeur
const iconColors = [
  "text-m3-secondary",
  "text-m3-tertiary",
  "text-m3-success",
  "text-m3-on-surface-variant",
];

interface FolderTreeProps {
  folders: BinderFolder[];
  notes: BinderNote[];
  onSelectFolder: (folder: BinderFolder) => void;
  onSelectNote: (note: BinderNote) => void;
  onDeleteFolder?: (folderId: string) => Promise<void>;
  onMoveFolder?: (folderId: string, newParentId: string | null, newOrder: number) => Promise<void>;
  currentFolderId?: string | null;
  currentNoteId?: string | null;
}

export function FolderTree({ 
  folders, 
  notes, 
  onSelectFolder, 
  onSelectNote,
  onDeleteFolder,
  onMoveFolder,
  currentFolderId, 
  currentNoteId 
}: FolderTreeProps) {
  const [draggedFolderId, setDraggedFolderId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);

  // Obtenir les dossiers racine triés par ordre
  const rootFolders = folders
    .filter(f => !f.parent_id)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const handleDragStart = (folderId: string) => {
    setDraggedFolderId(folderId);
  };

  const handleDragEnd = async () => {
    if (draggedFolderId && dropTargetId && onMoveFolder && draggedFolderId !== dropTargetId) {
      const newParentId = dropTargetId === "root" ? null : dropTargetId;
      const siblingFolders = folders.filter(f => f.parent_id === newParentId);
      const newOrder = siblingFolders.length;
      
      await onMoveFolder(draggedFolderId, newParentId, newOrder);
    }
    setDraggedFolderId(null);
    setDropTargetId(null);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (draggedFolderId !== targetId) {
      setDropTargetId(targetId);
    }
  };

  return (
    <div 
      className="space-y-2"
      onDragOver={(e) => handleDragOver(e, "root")}
      onDragLeave={() => setDropTargetId(null)}
      onDrop={handleDragEnd}
    >
      {/* Zone de drop racine */}
      <AnimatePresence>
        {dropTargetId === "root" && draggedFolderId && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 40, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: spatialFast, opacity: effectsDefault }}
            className="flex items-center justify-center overflow-hidden rounded-[16px] border-2 border-dashed border-m3-primary bg-m3-primary-container/60"
          >
            <span className="type-label-m text-m3-on-primary-container">
              Déplacer à la racine
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Liste des chapitres racine */}
      <div className="space-y-2">
        {rootFolders.map((folder) => (
          <ChapterCard 
            key={folder.id} 
            folder={folder} 
            allFolders={folders} 
            allNotes={notes}
            onSelectFolder={onSelectFolder}
            onSelectNote={onSelectNote}
            onDeleteFolder={onDeleteFolder}
            onMoveFolder={onMoveFolder}
            currentFolderId={currentFolderId}
            currentNoteId={currentNoteId}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            isDragging={draggedFolderId === folder.id}
            isDropTarget={dropTargetId === folder.id}
            draggedFolderId={draggedFolderId}
            depth={0}
          />
        ))}
      </div>
      
      {/* Notes à la racine (sans chapitre) */}
      {notes.filter(n => !n.folder_id).length > 0 && (
        <div className="mt-3 border-t border-m3-outline-variant pt-3">
          <p className="mb-2 px-1 type-label-s uppercase tracking-widest text-m3-on-surface-variant">
            Notes libres
          </p>
          <div className="space-y-1">
            {notes.filter(n => !n.folder_id).map(note => (
              <NoteItem
                key={note.id}
                note={note}
                onSelectNote={onSelectNote}
                currentNoteId={currentNoteId}
                depth={0}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Composant pour une note
function NoteItem({
  note,
  onSelectNote,
  currentNoteId,
  depth,
}: {
  note: BinderNote;
  onSelectNote: (note: BinderNote) => void;
  currentNoteId?: string | null;
  depth: number;
}) {
  const isActive = currentNoteId === note.id;
  
  return (
    <motion.button
      type="button"
      onClick={() => onSelectNote(note)}
      aria-current={isActive || undefined}
      className={cn(
        "state-layer flex h-10 w-full items-center gap-2.5 rounded-full px-3 text-left",
        isActive
          ? "bg-m3-secondary-container text-m3-on-secondary-container"
          : "text-m3-on-surface-variant"
      )}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
      transition={spatialFast}
    >
      <motion.div
        animate={{ 
          scale: isActive ? [1, 1.2, 1] : 1,
        }}
        transition={{ duration: 0.3 }}
      >
        <FileText className={cn("h-4 w-4", isActive ? "" : "opacity-60")} aria-hidden="true" />
      </motion.div>
      <span className="truncate type-label-l">{note.title || "Sans titre"}</span>
    </motion.button>
  );
}

// Composant principal pour un chapitre (carte imbriquée)
function ChapterCard({ 
  folder, 
  allFolders, 
  allNotes, 
  onSelectFolder, 
  onSelectNote,
  onDeleteFolder,
  onMoveFolder,
  currentFolderId, 
  currentNoteId,
  onDragStart,
  onDragEnd,
  onDragOver,
  isDragging,
  isDropTarget,
  draggedFolderId,
  depth,
}: { 
  folder: BinderFolder; 
  allFolders: BinderFolder[]; 
  allNotes: BinderNote[];
  onSelectFolder: (folder: BinderFolder) => void;
  onSelectNote: (note: BinderNote) => void;
  onDeleteFolder?: (folderId: string) => Promise<void>;
  onMoveFolder?: (folderId: string, newParentId: string | null, newOrder: number) => Promise<void>;
  currentFolderId?: string | null;
  currentNoteId?: string | null;
  onDragStart: (folderId: string) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent, targetId: string) => void;
  isDragging: boolean;
  isDropTarget: boolean;
  draggedFolderId: string | null;
  depth: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  
  const childFolders = allFolders
    .filter(f => f.parent_id === folder.id)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const childNotes = allNotes.filter(n => n.folder_id === folder.id);
  
  const hasContent = childFolders.length > 0 || childNotes.length > 0;
  const isActive = currentFolderId === folder.id;
  
  // Couleurs basées sur la profondeur
  const bgColor = depthColors[Math.min(depth, depthColors.length - 1)];
  const iconColor = iconColors[Math.min(depth, iconColors.length - 1)];

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onDeleteFolder) return;
    
    if (!showConfirmDelete) {
      setShowConfirmDelete(true);
      return;
    }

    setIsDeleting(true);
    await onDeleteFolder(folder.id);
    setIsDeleting(false);
    setShowConfirmDelete(false);
  };

  const handleCancelDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfirmDelete(false);
  };

  // Icône selon la profondeur et l'état
  const IconComponent = depth === 0 ? Feather : Leaf;

  return (
    <motion.div 
      className={cn(
        "relative overflow-hidden transition-[opacity,box-shadow,background-color,color] duration-300",
        isActive ? "bg-m3-secondary-container text-m3-on-secondary-container" : cn(bgColor, "text-m3-on-surface"),
        isDragging && "scale-95 opacity-40",
        isDropTarget && !isDragging && "ring-2 ring-m3-primary ring-offset-2 ring-offset-m3-surface-container-low"
      )}
      initial={{ opacity: 0, y: -10, borderRadius: 16 }}
      animate={{ opacity: 1, y: 0, borderRadius: isActive ? 24 : 16 }}
      transition={{ y: spatialFast, borderRadius: spatialFast, opacity: effectsDefault }}
      draggable={!showConfirmDelete}
      onDragStart={(e) => {
        e.stopPropagation();
        onDragStart(folder.id);
      }}
      onDragEnd={onDragEnd}
      onDragOver={(e) => {
        e.stopPropagation();
        onDragOver(e, folder.id);
      }}
      layout
    >
      {/* Header de la carte */}
      <div
        className="group flex min-h-12 cursor-pointer items-center gap-1.5 py-1.5 pl-2 pr-1.5"
      >
        {/* Poignée de drag */}
        <motion.div 
          className="-ml-1 cursor-grab p-0.5 opacity-0 hover:!opacity-100 active:cursor-grabbing group-hover:opacity-60"
          whileHover={{ scale: 1.1 }}
          aria-hidden="true"
        >
          <GripVertical className="h-4 w-4" />
        </motion.div>

        {/* Chevron d'ouverture */}
        <motion.button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          aria-label={isOpen ? `Replier ${folder.title}` : `Déplier ${folder.title}`}
          aria-expanded={isOpen}
          className="state-layer flex h-8 w-8 shrink-0 items-center justify-center rounded-full opacity-70"
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={spatialFast}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </motion.button>
        
        {/* Icône organique */}
        <motion.div
          animate={{ 
            rotate: isOpen ? [0, -10, 5, 0] : 0,
            scale: isActive ? 1.1 : 1,
          }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <IconComponent className={cn("h-4 w-4", isActive ? "" : iconColor)} aria-hidden="true" />
        </motion.div>

        {/* Titre du chapitre */}
        <button
          type="button"
          onClick={() => onSelectFolder(folder)}
          aria-current={isActive || undefined}
          className="min-w-0 flex-1 rounded-full px-1 py-1 text-left"
        >
          <span className={cn("block truncate", isActive ? "type-title-s" : "type-label-l")}>
            {folder.title}
          </span>
        </button>

        {/* Badge de comptage */}
        {hasContent && !isOpen && (
          <motion.span 
            className="flex h-5 min-w-5 items-center justify-center rounded-full bg-m3-surface/70 px-1.5 type-label-s text-m3-on-surface-variant"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={spatialFast}
          >
            {childFolders.length + childNotes.length}
          </motion.span>
        )}

        {/* Actions de suppression */}
        <div className="flex items-center gap-1">
          <AnimatePresence mode="wait">
            {showConfirmDelete ? (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ x: spatialFast, opacity: effectsDefault }}
                className="flex items-center gap-1"
                role="group"
                aria-label={`Supprimer ${folder.title} ?`}
              >
                <button
                  type="button"
                  onClick={handleCancelDelete}
                  className="state-layer h-8 rounded-full px-3 type-label-m"
                >
                  Non
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="state-layer flex h-8 items-center gap-1 rounded-full bg-m3-error px-3 type-label-m text-m3-on-error disabled:opacity-50"
                >
                  {isDeleting ? <Loader2 className="w-3 h-3 animate-spin" /> : "Oui"}
                </button>
              </motion.div>
            ) : (
              <motion.button
                type="button"
                onClick={handleDelete}
                className="state-layer flex h-8 w-8 items-center justify-center rounded-full opacity-0 transition-[opacity,color] hover:text-m3-error focus-visible:opacity-100 group-hover:opacity-100"
                title="Supprimer ce chapitre"
                aria-label={`Supprimer le chapitre ${folder.title}`}
                whileTap={{ scale: 0.9 }}
                transition={spatialFast}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Indicateur de drop */}
      <AnimatePresence>
        {isDropTarget && draggedFolderId && !isDragging && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 32, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: spatialFast, opacity: effectsDefault }}
            className="mx-3 mb-2 flex items-center justify-center overflow-hidden rounded-[12px] border border-dashed border-m3-primary bg-m3-primary-container/70"
          >
            <span className="type-label-m text-m3-on-primary-container">
              Déplacer ici
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contenu imbriqué (sous-chapitres et notes) */}
      <AnimatePresence>
        {isOpen && hasContent && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ 
              height: "auto", 
              opacity: 1,
              transition: {
                height: spatialFast,
                opacity: { ...effectsDefault, delay: 0.05 }
              }
            }}
            exit={{ 
              height: 0, 
              opacity: 0,
              transition: {
                height: spatialFast,
                opacity: effectsDefault
              }
            }}
            className="overflow-hidden"
          >
            <div className="space-y-2 px-2 pb-2">
              {/* Sous-chapitres (cartes imbriquées) */}
              {childFolders.map((child, index) => (
                <motion.div
                  key={child.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ChapterCard 
                    folder={child} 
                    allFolders={allFolders} 
                    allNotes={allNotes}
                    onSelectFolder={onSelectFolder}
                    onSelectNote={onSelectNote}
                    onDeleteFolder={onDeleteFolder}
                    onMoveFolder={onMoveFolder}
                    currentFolderId={currentFolderId}
                    currentNoteId={currentNoteId}
                    onDragStart={onDragStart}
                    onDragEnd={onDragEnd}
                    onDragOver={onDragOver}
                    isDragging={draggedFolderId === child.id}
                    isDropTarget={false}
                    draggedFolderId={draggedFolderId}
                    depth={depth + 1}
                  />
                </motion.div>
              ))}
              
              {/* Notes du chapitre */}
              {childNotes.length > 0 && (
                <div className="space-y-1 pt-1">
                  {childFolders.length > 0 && (
                    <div className="mx-1 my-2 h-px bg-m3-outline-variant" aria-hidden="true" />
                  )}
                  {childNotes.map((note, index) => (
                    <motion.div
                      key={note.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: (childFolders.length + index) * 0.05 }}
                    >
                      <NoteItem
                        note={note}
                        onSelectNote={onSelectNote}
                        currentNoteId={currentNoteId}
                        depth={depth + 1}
                      />
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Barre d'accent pour le chapitre actif */}
      {isActive && (
        <motion.div
          layoutId="activeChapterIndicator"
          className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-m3-secondary"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={spatialFast}
        />
      )}
    </motion.div>
  );
}
