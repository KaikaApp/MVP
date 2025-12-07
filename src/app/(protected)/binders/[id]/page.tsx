"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useBindersStore } from "@/lib/stores/binders";
import { AnimatedPage, StaggerContainer, StaggerItem } from "@/components/app/animated-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  FileText,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import type { BinderNote } from "@/lib/types";

export default function BinderDetailPage() {
  const params = useParams();
  const binderId = params.id as string;
  const router = useRouter();
  
  const binders = useBindersStore((state) => state.binders);
  const loading = useBindersStore((state) => state.loading);
  const fetchBinders = useBindersStore((state) => state.fetchBinders);
  const fetchNotes = useBindersStore((state) => state.fetchNotes);
  const createNote = useBindersStore((state) => state.createNote);
  const updateNote = useBindersStore((state) => state.updateNote);
  const deleteNote = useBindersStore((state) => state.deleteNote);
  const getNotesByBinder = useBindersStore((state) => state.getNotesByBinder);

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedNote, setSelectedNote] = useState<BinderNote | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const binder = binders.find((b) => b.id === binderId);
  const binderNotes = getNotesByBinder(binderId);

  useEffect(() => {
    if (binders.length === 0) {
      fetchBinders();
    }
    fetchNotes(binderId);
  }, [binderId, fetchBinders, fetchNotes, binders.length]);

  const resetForm = () => {
    setTitle("");
    setContent("");
  };

  const handleCreate = async () => {
    if (!title.trim()) return;
    await createNote({
      binder_id: binderId,
      title,
      content,
    });
    setShowCreateDialog(false);
    resetForm();
  };

  const handleEdit = async () => {
    if (!selectedNote || !title.trim()) return;
    await updateNote(selectedNote.id, { title, content });
    setShowEditDialog(false);
    setSelectedNote(null);
    resetForm();
  };

  const handleDelete = async () => {
    if (!selectedNote) return;
    await deleteNote(selectedNote.id);
    setShowDeleteDialog(false);
    setSelectedNote(null);
  };

  const openEditDialog = (note: BinderNote) => {
    setSelectedNote(note);
    setTitle(note.title);
    setContent(note.content);
    setShowEditDialog(true);
    setMenuOpenId(null);
  };

  const openDeleteDialog = (note: BinderNote) => {
    setSelectedNote(note);
    setShowDeleteDialog(true);
    setMenuOpenId(null);
  };

  if (!binder && !loading) {
    return (
      <AnimatedPage>
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-kaika-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-kaika-slate-600 mb-2">
            Classeur introuvable
          </h3>
          <Link
            href="/binders"
            className="text-kaika-lavender-600 hover:text-kaika-lavender-700"
          >
            Retour aux classeurs
          </Link>
        </div>
      </AnimatedPage>
    );
  }

  if (loading && !binder) {
    return (
      <AnimatedPage>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-kaika-lavender-400" />
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      {/* Header */}
      <div className="mb-8">
        <motion.button
          onClick={() => router.push("/binders")}
          className="flex items-center gap-2 text-kaika-slate-500 hover:text-kaika-slate-700 mb-4"
          whileHover={{ x: -4 }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux classeurs</span>
        </motion.button>

        <motion.div
          className="flex items-center gap-3 mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <span className="text-4xl">{binder?.icon || "📁"}</span>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-kaika-slate-800">
              {binder?.name}
            </h1>
            {binder?.description && (
              <p className="text-kaika-slate-500">{binder.description}</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick action */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <motion.button
          onClick={() => {
            resetForm();
            setShowCreateDialog(true);
          }}
          className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 text-white font-medium shadow-kaika hover:shadow-glow transition-all"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-5 h-5" />
          <span>Nouvelle note</span>
        </motion.button>
      </motion.div>

      {/* Notes List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-white rounded-2xl border border-white/20 shadow-soft animate-pulse"
            />
          ))}
        </div>
      ) : binderNotes.length === 0 ? (
        <motion.div
          className="text-center py-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <FileText className="w-16 h-16 text-kaika-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-kaika-slate-600 mb-2">
            Aucune note
          </h3>
          <p className="text-kaika-slate-500">
            Crée ta première note dans ce classeur
          </p>
        </motion.div>
      ) : (
        <StaggerContainer className="space-y-4">
          {binderNotes.map((note) => (
            <StaggerItem key={note.id}>
              <motion.div
                className="relative p-6 bg-white rounded-2xl border border-white/20 shadow-soft group"
                whileHover={{ y: -2 }}
              >
                {/* Menu button */}
                <div className="absolute top-4 right-4">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      setMenuOpenId(menuOpenId === note.id ? null : note.id);
                    }}
                    className="p-2 rounded-lg text-kaika-slate-400 hover:text-kaika-slate-600 hover:bg-kaika-slate-50 transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  <AnimatePresence>
                    {menuOpenId === note.id && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-kaika-slate-100 overflow-hidden z-10"
                      >
                        <button
                          onClick={() => openEditDialog(note)}
                          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-kaika-slate-600 hover:bg-kaika-slate-50"
                        >
                          <Pencil className="w-4 h-4" />
                          Modifier
                        </button>
                        <button
                          onClick={() => openDeleteDialog(note)}
                          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          Supprimer
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <h3 className="text-lg font-semibold text-kaika-slate-800 mb-2 pr-10">
                  {note.title}
                </h3>
                {note.content && (
                  <p className="text-kaika-slate-500 line-clamp-3 whitespace-pre-wrap">
                    {note.content}
                  </p>
                )}
                <div className="mt-4 text-xs text-kaika-slate-400">
                  {new Date(note.updated_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouvelle note</DialogTitle>
            <DialogDescription>
              Ajoute une nouvelle note à ce classeur
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-kaika-slate-600 mb-2">
                Titre
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ma note"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-kaika-slate-600 mb-2">
                Contenu
              </label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Écris ici..."
                rows={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreate} disabled={!title.trim()}>
              Créer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Modifier la note</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-kaika-slate-600 mb-2">
                Titre
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ma note"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-kaika-slate-600 mb-2">
                Contenu
              </label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Écris ici..."
                rows={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleEdit} disabled={!title.trim()}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer la note ?</DialogTitle>
            <DialogDescription>
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Click outside to close menu */}
      {menuOpenId && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setMenuOpenId(null)}
        />
      )}
    </AnimatedPage>
  );
}

