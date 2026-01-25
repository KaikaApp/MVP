"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Feather, Leaf, FileText, GripVertical, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BinderFolder, BinderNote } from "@/lib/types";

// Palette de couleurs par profondeur d'imbrication
const depthColors = [
  "bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-700/60",
  "bg-zinc-50/90 dark:bg-zinc-800/70 border-zinc-200/60 dark:border-zinc-700/40",
  "bg-zinc-100/70 dark:bg-zinc-800/50 border-zinc-200/40 dark:border-zinc-700/30",
  "bg-zinc-100/50 dark:bg-zinc-800/30 border-zinc-200/30 dark:border-zinc-700/20",
];

// Couleurs d'accent pour les icônes par profondeur
const iconColors = [
  "text-kaika-lavender-500",
  "text-kaika-peach-500",
  "text-kaika-mint-500",
  "text-kaika-slate-400",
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
            className="rounded-xl bg-kaika-lavender-100/60 dark:bg-kaika-lavender-900/30 border-2 border-dashed border-kaika-lavender-300 dark:border-kaika-lavender-600 flex items-center justify-center overflow-hidden"
          >
            <span className="text-xs font-medium text-kaika-lavender-600 dark:text-kaika-lavender-400">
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
        <div className="pt-3 mt-3 border-t border-zinc-100 dark:border-zinc-800">
          <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-2 px-1">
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
      onClick={() => onSelectNote(note)}
      className={cn(
        "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all text-left",
        isActive 
          ? "bg-kaika-lavender-50 dark:bg-kaika-lavender-900/30 text-kaika-lavender-700 dark:text-kaika-lavender-300"
          : "text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-700 dark:hover:text-zinc-300"
      )}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
    >
      <motion.div
        animate={{ 
          scale: isActive ? [1, 1.2, 1] : 1,
        }}
        transition={{ duration: 0.3 }}
      >
        <FileText className={cn(
          "w-3.5 h-3.5",
          isActive ? "text-kaika-lavender-500" : "text-zinc-300 dark:text-zinc-600"
        )} />
      </motion.div>
      <span className="truncate text-sm">{note.title || "Sans titre"}</span>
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
        "rounded-xl border transition-all overflow-hidden",
        bgColor,
        isDragging && "opacity-40 scale-95",
        isDropTarget && !isDragging && "ring-2 ring-kaika-lavender-400 ring-offset-2 dark:ring-offset-zinc-900",
        isActive && "ring-2 ring-kaika-lavender-400/50"
      )}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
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
        className={cn(
          "group flex items-center gap-2 px-3 py-2.5 transition-all cursor-pointer",
          isActive && "bg-kaika-lavender-50/50 dark:bg-kaika-lavender-900/20"
        )}
      >
        {/* Poignée de drag */}
        <motion.div 
          className="cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-60 hover:!opacity-100 p-0.5 -ml-1"
          whileHover={{ scale: 1.1 }}
        >
          <GripVertical className="w-3.5 h-3.5 text-zinc-400" />
        </motion.div>

        {/* Chevron d'ouverture */}
        <motion.button 
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700/50 transition-colors"
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
        </motion.button>
        
        {/* Icône organique */}
        <motion.div
          animate={{ 
            rotate: isOpen ? [0, -10, 5, 0] : 0,
            scale: isActive ? 1.1 : 1,
          }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <IconComponent className={cn("w-4 h-4", isActive ? "text-kaika-lavender-500" : iconColor)} />
        </motion.div>

        {/* Titre du chapitre */}
        <button 
          onClick={() => onSelectFolder(folder)}
          className="flex-1 text-left min-w-0"
        >
          <span className={cn(
            "text-sm truncate block",
            isActive 
              ? "font-semibold text-kaika-lavender-700 dark:text-kaika-lavender-300" 
              : "font-medium text-zinc-700 dark:text-zinc-300"
          )}>
            {folder.title}
          </span>
        </button>

        {/* Badge de comptage */}
        {hasContent && !isOpen && (
          <motion.span 
            className="text-[10px] font-medium text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded-full"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400 }}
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
                className="flex items-center gap-1"
              >
                <button
                  onClick={handleCancelDelete}
                  className="px-2 py-1 text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Non
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-2 py-1 text-xs bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50 flex items-center gap-1"
                >
                  {isDeleting ? <Loader2 className="w-3 h-3 animate-spin" /> : "Oui"}
                </button>
              </motion.div>
            ) : (
              <motion.button 
                onClick={handleDelete}
                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all"
                title="Supprimer ce chapitre"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Trash2 className="w-3.5 h-3.5 text-zinc-400 hover:text-red-500 transition-colors" />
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
            className="mx-3 mb-2 flex items-center justify-center rounded-lg bg-kaika-lavender-100/80 dark:bg-kaika-lavender-900/40 border border-dashed border-kaika-lavender-300 dark:border-kaika-lavender-600 overflow-hidden"
          >
            <span className="text-xs font-medium text-kaika-lavender-600 dark:text-kaika-lavender-400">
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
                height: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2, delay: 0.1 }
              }
            }}
            exit={{ 
              height: 0, 
              opacity: 0,
              transition: {
                height: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.1 }
              }
            }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 space-y-2">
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
                    <div className="h-px bg-zinc-100 dark:bg-zinc-800 mx-1 my-2" />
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
          className="absolute left-0 top-0 bottom-0 w-1 bg-kaika-lavender-500 rounded-l-xl"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
      )}
    </motion.div>
  );
}
