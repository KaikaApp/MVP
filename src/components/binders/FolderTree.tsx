"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { ChevronRight, Folder, FileText, GripVertical, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BinderFolder, BinderNote } from "@/lib/types";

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
      const targetFolder = folders.find(f => f.id === dropTargetId);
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
      className="space-y-1"
      onDragOver={(e) => handleDragOver(e, "root")}
      onDragLeave={() => setDropTargetId(null)}
      onDrop={handleDragEnd}
    >
      {/* Zone de drop racine */}
      <div
        className={cn(
          "h-1 rounded transition-all",
          dropTargetId === "root" && draggedFolderId && "bg-kaika-lavender-300 h-8 flex items-center justify-center"
        )}
      >
        {dropTargetId === "root" && draggedFolderId && (
          <span className="text-xs text-kaika-lavender-600">Déplacer à la racine</span>
        )}
      </div>

      {rootFolders.map((folder, index) => (
        <FolderItem 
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
        />
      ))}
      
      {/* Notes à la racine */}
      {notes.filter(n => !n.folder_id).map(note => (
        <button
          key={note.id}
          onClick={() => onSelectNote(note)}
          className={cn(
            "w-full flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg transition-colors",
            currentNoteId === note.id 
              ? "bg-zinc-100 dark:bg-zinc-800 text-kaika-lavender-600 font-medium"
              : "text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
          )}
        >
          <FileText className="w-4 h-4" />
          <span className="truncate">{note.title}</span>
        </button>
      ))}
    </div>
  );
}

function FolderItem({ 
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
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  
  const childFolders = allFolders
    .filter(f => f.parent_id === folder.id)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const childNotes = allNotes.filter(n => n.folder_id === folder.id);
  
  const hasContent = childFolders.length > 0 || childNotes.length > 0;
  const hasChildren = childFolders.length > 0 || childNotes.length > 0;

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

  return (
    <div 
      className={cn(
        "space-y-0.5 transition-all",
        isDragging && "opacity-50",
        isDropTarget && !isDragging && "bg-kaika-lavender-50 dark:bg-kaika-lavender-900/20 rounded-lg"
      )}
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
    >
      <div
        className={cn(
          "group flex items-center gap-1 px-2 py-1.5 rounded-lg transition-all",
          currentFolderId === folder.id 
            ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-medium"
            : "text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800/50",
          isDropTarget && !isDragging && "ring-2 ring-kaika-lavender-400"
        )}
      >
        {/* Poignée de drag */}
        <div className="cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-50 hover:!opacity-100 p-0.5">
          <GripVertical className="w-3 h-3" />
        </div>

        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "p-0.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-transform",
            isOpen && "rotate-90"
          )}
        >
          <ChevronRight className="w-3 h-3" />
        </button>
        
        <button 
          onClick={() => onSelectFolder(folder)}
          className="flex-1 flex items-center gap-2 text-sm text-left truncate min-w-0"
        >
          <Folder className={cn("w-4 h-4 flex-shrink-0", currentFolderId === folder.id ? "text-kaika-lavender-500" : "text-zinc-400")} />
          <span className="truncate">{folder.title}</span>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-0.5">
          {showConfirmDelete ? (
            <>
              <button
                onClick={handleCancelDelete}
                className="px-1.5 py-0.5 text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              >
                Non
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-1.5 py-0.5 text-xs bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50 flex items-center gap-1"
              >
                {isDeleting ? <Loader2 className="w-3 h-3 animate-spin" /> : "Oui"}
              </button>
            </>
          ) : (
            <button 
              onClick={handleDelete}
              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-all"
              title={hasChildren ? "Supprimer (les contenus seront déplacés au parent)" : "Supprimer"}
            >
              <Trash2 className="w-3 h-3 text-zinc-400 hover:text-red-500" />
            </button>
          )}
        </div>
      </div>

      {/* Indicateur de drop */}
      {isDropTarget && draggedFolderId && !isDragging && (
        <div className="mx-2 py-1 text-center">
          <span className="text-xs text-kaika-lavender-600 bg-kaika-lavender-100 dark:bg-kaika-lavender-900/30 px-2 py-0.5 rounded">
            Déplacer ici
          </span>
        </div>
      )}

      <AnimatePresence>
        {isOpen && hasContent && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="pl-4 overflow-hidden border-l border-zinc-100 dark:border-zinc-800 ml-5"
          >
            {childFolders.map(child => (
              <FolderItem 
                key={child.id} 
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
              />
            ))}
            {childNotes.map(note => (
              <button
                key={note.id}
                onClick={() => onSelectNote(note)}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg transition-colors",
                  currentNoteId === note.id 
                    ? "bg-zinc-100 dark:bg-zinc-800 text-kaika-lavender-600 font-medium"
                    : "text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                )}
              >
                <FileText className="w-4 h-4" />
                <span className="truncate">{note.title}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
