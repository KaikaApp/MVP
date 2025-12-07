"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBindersStore } from "@/lib/stores/binders";
import { AnimatedPage, StaggerContainer, StaggerItem } from "@/components/app/animated-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FolderOpen,
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  FileText,
  Sparkles,
  TrendingUp,
  Layers,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import type { Binder } from "@/lib/types";
import { cn } from "@/lib/utils";

const BINDER_ICONS = ["📁", "💡", "📚", "🎯", "💭", "✨", "🌟", "🎨", "🔮", "🌈", "🙏", "💕"];
const BINDER_COLORS = ["lavender", "peach", "mint", "slate"];

const colorClasses: Record<string, string> = {
  lavender: "from-kaika-lavender-100 to-kaika-lavender-50 border-kaika-lavender-200",
  peach: "from-kaika-peach-100 to-kaika-peach-50 border-kaika-peach-200",
  mint: "from-kaika-mint-100 to-kaika-mint-50 border-kaika-mint-200",
  slate: "from-kaika-slate-100 to-kaika-slate-50 border-kaika-slate-200",
};

export default function BindersPage() {
  const binders = useBindersStore((state) => state.binders);
  const loading = useBindersStore((state) => state.loading);
  const error = useBindersStore((state) => state.error);
  const fetchBinders = useBindersStore((state) => state.fetchBinders);
  const createBinder = useBindersStore((state) => state.createBinder);
  const updateBinder = useBindersStore((state) => state.updateBinder);
  const deleteBinder = useBindersStore((state) => state.deleteBinder);
  const getNotesByBinder = useBindersStore((state) => state.getNotesByBinder);

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedBinder, setSelectedBinder] = useState<Binder | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("📁");
  const [color, setColor] = useState("lavender");

  useEffect(() => {
    fetchBinders();
  }, [fetchBinders]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setIcon("📁");
    setColor("lavender");
  };

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createBinder({ name, description, icon, color });
    setShowCreateDialog(false);
    resetForm();
  };

  const handleEdit = async () => {
    if (!selectedBinder || !name.trim()) return;
    await updateBinder(selectedBinder.id, { name, description, icon, color });
    setShowEditDialog(false);
    setSelectedBinder(null);
    resetForm();
  };

  const handleDelete = async () => {
    if (!selectedBinder) return;
    await deleteBinder(selectedBinder.id);
    setShowDeleteDialog(false);
    setSelectedBinder(null);
  };

  const openEditDialog = (binder: Binder) => {
    setSelectedBinder(binder);
    setName(binder.name);
    setDescription(binder.description || "");
    setIcon(binder.icon || "📁");
    setColor(binder.color || "lavender");
    setShowEditDialog(true);
    setMenuOpenId(null);
  };

  const openDeleteDialog = (binder: Binder) => {
    setSelectedBinder(binder);
    setShowDeleteDialog(true);
    setMenuOpenId(null);
  };

  // Calculer les stats
  const totalNotes = binders.reduce((sum, binder) => sum + getNotesByBinder(binder.id).length, 0);
  const totalBinders = binders.length;

  return (
    <AnimatedPage>
      {/* Header - Premium spacing and typography */}
      <div className="mb-12">
        <motion.div
          className="flex items-center gap-4 mb-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-kaika-peach-400 to-kaika-lavender-400 flex items-center justify-center shadow-soft">
            <FolderOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold text-kaika-slate-900 tracking-tight">
              Mes Classeurs
            </h1>
          </div>
        </motion.div>
        <motion.p
          className="text-base text-kaika-slate-500 ml-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Organise tes notes par thèmes et projets
        </motion.p>
      </div>

      {/* Stats Bar - Premium design */}
      {binders.length > 0 && (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-kaika-slate-100/80">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-lavender-100 to-kaika-lavender-200 flex items-center justify-center">
                  <Layers className="w-5 h-5 text-kaika-lavender-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-kaika-slate-500">Classeurs</p>
                  <p className="text-2xl font-bold text-kaika-slate-900">{totalBinders}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-kaika-slate-100/80">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-mint-100 to-kaika-mint-200 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-kaika-mint-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-kaika-slate-500">Notes totales</p>
                  <p className="text-2xl font-bold text-kaika-slate-900">{totalNotes}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Quick action - Premium design */}
      <motion.div
        className="mb-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <motion.button
          onClick={() => {
            resetForm();
            setShowCreateDialog(true);
          }}
          className="group w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 text-white font-semibold shadow-kaika hover:shadow-glow transition-all duration-300"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          <span>Nouveau classeur</span>
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
        </motion.button>
      </motion.div>

      {/* Binders Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-kaika-slate-100/80 animate-pulse">
              <CardContent className="p-6 h-48" />
            </Card>
          ))}
        </div>
      ) : binders.length === 0 ? (
        <motion.div
          className="text-center py-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="max-w-md mx-auto border-kaika-slate-100/80">
            <CardContent className="p-12">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.5 }}
                className="w-20 h-20 rounded-3xl bg-gradient-to-br from-kaika-peach-100 to-kaika-lavender-100 flex items-center justify-center mx-auto mb-6"
              >
                <FolderOpen className="w-10 h-10 text-kaika-slate-400" />
              </motion.div>
              <h3 className="text-xl font-semibold text-kaika-slate-900 mb-2">
                Aucun classeur
              </h3>
              <p className="text-kaika-slate-500 mb-6">
                Crée ton premier classeur pour organiser tes notes par thèmes
              </p>
              <Button
                onClick={() => {
                  resetForm();
                  setShowCreateDialog(true);
                }}
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                Créer mon premier classeur
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {binders.map((binder) => {
            const notesCount = getNotesByBinder(binder.id).length;
            return (
              <StaggerItem key={binder.id}>
                <motion.div
                  className={cn(
                    "relative p-6 rounded-2xl border-2 bg-gradient-to-br shadow-soft transition-all duration-300 group cursor-pointer",
                    colorClasses[binder.color || "lavender"],
                    "hover:shadow-glow hover:scale-[1.02]"
                  )}
                  whileHover={{ y: -6 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Menu button */}
                  <div className="absolute top-4 right-4 z-10">
                    <motion.button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setMenuOpenId(menuOpenId === binder.id ? null : binder.id);
                      }}
                      className="p-2 rounded-lg text-kaika-slate-400 hover:text-kaika-slate-700 hover:bg-white/80 transition-all duration-200 backdrop-blur-sm"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </motion.button>
                    <AnimatePresence>
                      {menuOpenId === binder.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -10 }}
                          className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-kaika-slate-200/60 overflow-hidden z-20 min-w-[140px]"
                        >
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              openEditDialog(binder);
                            }}
                            className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-kaika-slate-700 hover:bg-kaika-slate-50 transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                            Modifier
                          </button>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              openDeleteDialog(binder);
                            }}
                            className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                            Supprimer
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <Link href={`/binders/${binder.id}`} className="block">
                    <div className="mb-4">
                      <span className="text-4xl block">{binder.icon || "📁"}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-kaika-slate-900 mb-2 line-clamp-1">
                      {binder.name}
                    </h3>
                    {binder.description && (
                      <p className="text-sm text-kaika-slate-600 line-clamp-2 mb-4 leading-relaxed">
                        {binder.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-4 border-t border-white/40">
                      <div className="flex items-center gap-2 text-sm text-kaika-slate-600 font-medium">
                        <FileText className="w-4 h-4" />
                        <span>
                          {notesCount} {notesCount === 1 ? "note" : "notes"}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-kaika-slate-400 group-hover:translate-x-1 transition-transform duration-200" />
                    </div>
                  </Link>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* Create Dialog - Premium design */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-semibold text-kaika-slate-900">
              Nouveau classeur
            </DialogTitle>
            <DialogDescription className="text-base text-kaika-slate-600 leading-relaxed">
              Crée un nouveau classeur pour organiser tes notes par thèmes
            </DialogDescription>
          </DialogHeader>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50/80 border border-red-200/60 text-red-700 px-5 py-4 rounded-xl text-sm"
            >
              <div className="font-semibold mb-1">Erreur lors de la création</div>
              <div>{error}</div>
              {error.includes("42P01") && (
                <div className="mt-2 text-xs text-red-600">
                  💡 Astuce : Exécutez la migration SQL <code className="bg-red-100 px-1.5 py-0.5 rounded">create_binders_tables.sql</code> dans Supabase.
                </div>
              )}
              {error.includes("42501") && (
                <div className="mt-2 text-xs text-red-600">
                  💡 Astuce : Vérifiez que les politiques RLS (Row Level Security) sont correctement configurées dans Supabase.
                </div>
              )}
            </motion.div>
          )}
          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-kaika-slate-700">
                Nom
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Mon classeur"
                className="mt-2"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-kaika-slate-700">
                Description <span className="text-kaika-slate-400 font-normal">(optionnel)</span>
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="À quoi sert ce classeur ?"
                rows={3}
                className="mt-2"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-kaika-slate-700">
                Icône
              </label>
              <div className="flex flex-wrap gap-3">
                {BINDER_ICONS.map((emoji) => (
                  <motion.button
                    key={emoji}
                    onClick={() => setIcon(emoji)}
                    className={cn(
                      "w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all duration-200",
                      icon === emoji
                        ? "bg-kaika-lavender-100 ring-2 ring-kaika-lavender-400 scale-110"
                        : "bg-kaika-slate-50 hover:bg-kaika-slate-100 hover:scale-105"
                    )}
                    whileHover={{ scale: icon === emoji ? 1.1 : 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {emoji}
                  </motion.button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-kaika-slate-700">
                Couleur
              </label>
              <div className="flex gap-3">
                {BINDER_COLORS.map((c) => (
                  <motion.button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      "w-12 h-12 rounded-xl transition-all duration-200 border-2",
                      `bg-gradient-to-br ${colorClasses[c]}`,
                      color === c 
                        ? "ring-2 ring-kaika-lavender-400 ring-offset-2 scale-110" 
                        : "border-transparent hover:scale-105"
                    )}
                    whileHover={{ scale: color === c ? 1.1 : 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreate} disabled={!name.trim()}>
              <Plus className="w-4 h-4 mr-2" />
              Créer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog - Premium design */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-semibold text-kaika-slate-900">
              Modifier le classeur
            </DialogTitle>
            <DialogDescription className="text-base text-kaika-slate-600 leading-relaxed">
              Modifie les informations de ton classeur
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-kaika-slate-700">
                Nom
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Mon classeur"
                className="mt-2"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-kaika-slate-700">
                Description <span className="text-kaika-slate-400 font-normal">(optionnel)</span>
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="À quoi sert ce classeur ?"
                rows={3}
                className="mt-2"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-kaika-slate-700">
                Icône
              </label>
              <div className="flex flex-wrap gap-3">
                {BINDER_ICONS.map((emoji) => (
                  <motion.button
                    key={emoji}
                    onClick={() => setIcon(emoji)}
                    className={cn(
                      "w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all duration-200",
                      icon === emoji
                        ? "bg-kaika-lavender-100 ring-2 ring-kaika-lavender-400 scale-110"
                        : "bg-kaika-slate-50 hover:bg-kaika-slate-100 hover:scale-105"
                    )}
                    whileHover={{ scale: icon === emoji ? 1.1 : 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {emoji}
                  </motion.button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-kaika-slate-700">
                Couleur
              </label>
              <div className="flex gap-3">
                {BINDER_COLORS.map((c) => (
                  <motion.button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      "w-12 h-12 rounded-xl transition-all duration-200 border-2",
                      `bg-gradient-to-br ${colorClasses[c]}`,
                      color === c 
                        ? "ring-2 ring-kaika-lavender-400 ring-offset-2 scale-110" 
                        : "border-transparent hover:scale-105"
                    )}
                    whileHover={{ scale: color === c ? 1.1 : 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleEdit} disabled={!name.trim()}>
              <Pencil className="w-4 h-4 mr-2" />
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog - Premium design */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-semibold text-red-700">
              Supprimer le classeur ?
            </DialogTitle>
            <DialogDescription className="text-base text-kaika-slate-600 leading-relaxed">
              Cette action est irréversible. Toutes les notes de ce classeur seront également supprimées.
            </DialogDescription>
          </DialogHeader>
          {selectedBinder && (
            <div className="py-4">
              <div className="p-4 bg-red-50/60 rounded-xl border border-red-200/60">
                <p className="text-sm font-medium text-red-700 mb-1">
                  Classeur à supprimer :
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{selectedBinder.icon || "📁"}</span>
                  <span className="font-semibold text-kaika-slate-900">{selectedBinder.name}</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="w-4 h-4 mr-2" />
              Supprimer définitivement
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



