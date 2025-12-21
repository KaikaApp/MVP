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

// Couleurs de couverture style livre (identiques à BinderShell)
const bookCoverColors: Record<string, { bg: string; spine: string; bgHex: string }> = {
  lavender: {
    bg: "from-[#9B8BB5] via-[#8A7BA4] to-[#7A6B94]",
    spine: "from-[#6A5B84] to-[#5A4B74]",
    bgHex: "#8A7BA4",
  },
  peach: {
    bg: "from-[#D4A574] via-[#C49464] to-[#B48454]",
    spine: "from-[#A47444] to-[#946434]",
    bgHex: "#C49464",
  },
  mint: {
    bg: "from-[#7DAF9A] via-[#6D9F8A] to-[#5D8F7A]",
    spine: "from-[#4D7F6A] to-[#3D6F5A]",
    bgHex: "#6D9F8A",
  },
  slate: {
    bg: "from-[#8B9299] via-[#7B8289] to-[#6B7279]",
    spine: "from-[#5B6269] to-[#4B5259]",
    bgHex: "#7B8289",
  },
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
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[3/4] rounded-xl bg-gradient-to-br from-kaika-slate-200 to-kaika-slate-100 animate-pulse" />
          ))}
        </div>
      ) : binders.length === 0 ? (
        <motion.div
          className="text-center py-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="max-w-md mx-auto">
            {/* Mini livre preview */}
            <motion.div
              initial={{ scale: 0, rotateY: -30 }}
              animate={{ scale: 1, rotateY: 0 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.5 }}
              className="w-32 h-40 mx-auto mb-8 relative"
              style={{ perspective: "500px" }}
            >
              <div className="absolute inset-0 rounded-l-sm rounded-r-xl bg-gradient-to-br from-kaika-lavender-300 via-kaika-lavender-400 to-kaika-lavender-500 shadow-xl">
                <div className="absolute inset-3 border border-white/20 rounded-lg" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl opacity-50">📚</span>
                </div>
              </div>
              <div className="absolute right-0 top-0 bottom-0 w-3 rounded-r-xl bg-gradient-to-l from-kaika-lavender-600 to-kaika-lavender-500" />
              <div className="absolute right-3 top-1 bottom-1 w-0.5 bg-zinc-100 opacity-80" />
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
          </div>
        </motion.div>
      ) : (
        <StaggerContainer className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {binders.map((binder) => {
            const notesCount = getNotesByBinder(binder.id).length;
            const colors = bookCoverColors[binder.color || "lavender"] || bookCoverColors.lavender;
            
            return (
              <StaggerItem key={binder.id}>
                <div className="relative group" style={{ perspective: "1000px" }}>
                  {/* Menu button - au dessus du livre */}
                  <div className="absolute -top-2 -right-2 z-30">
                    <motion.button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setMenuOpenId(menuOpenId === binder.id ? null : binder.id);
                      }}
                      className="p-2 rounded-full bg-white shadow-lg text-kaika-slate-400 hover:text-kaika-slate-700 transition-all duration-200"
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
                          className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-kaika-slate-200/60 overflow-hidden z-40 min-w-[140px]"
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

                  <Link href={`/binders/${binder.slug || binder.id}`}>
                    <motion.div
                      className="relative cursor-pointer"
                      whileHover={{ rotateY: -8, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.3 }}
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      {/* Couverture du livre */}
                      <div 
                        className={cn(
                          "relative aspect-[3/4] rounded-l-sm rounded-r-xl overflow-hidden shadow-xl",
                          "bg-gradient-to-br",
                          colors.bg
                        )}
                      >
                        {/* Texture */}
                        <div className="absolute inset-0 opacity-15" 
                          style={{
                            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                          }}
                        />

                        {/* Bordure décorative */}
                        <div className="absolute inset-3 sm:inset-4 border border-white/20 rounded-lg pointer-events-none" />

                        {/* Contenu */}
                        <div className="relative z-10 h-full flex flex-col items-center justify-center p-3 sm:p-6 text-center">
                          <span className="text-3xl sm:text-4xl mb-2 sm:mb-4 drop-shadow-lg">{binder.icon || "📁"}</span>
                          <h3 className="text-sm sm:text-base font-serif font-semibold text-white mb-1 sm:mb-2 line-clamp-2 drop-shadow-md">
                            {binder.name}
                          </h3>
                          {binder.description && (
                            <p className="text-[10px] sm:text-xs text-white/70 line-clamp-2 font-light italic hidden sm:block">
                              {binder.description}
                            </p>
                          )}
                          
                          {/* Ligne décorative */}
                          <div className="w-12 sm:w-16 h-0.5 bg-white/30 mx-auto mt-3 sm:mt-4 rounded-full" />
                          
                          {/* Nombre de notes */}
                          <div className="absolute bottom-3 sm:bottom-4 left-0 right-0 flex items-center justify-center gap-1 text-white/60">
                            <FileText className="w-3 h-3" />
                            <span className="text-[10px] sm:text-xs font-medium">
                              {notesCount} {notesCount === 1 ? "note" : "notes"}
                            </span>
                          </div>
                        </div>

                        {/* Effet brillance au survol */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      </div>

                      {/* Reliure du livre (spine) */}
                      <div className={cn(
                        "absolute right-0 top-0 bottom-0 w-3 sm:w-4 rounded-r-xl",
                        "bg-gradient-to-l shadow-inner",
                        colors.spine
                      )}>
                        <div className="absolute left-0.5 top-4 bottom-4 w-0.5 bg-black/25 rounded-full" />
                        <div className="absolute left-1.5 top-4 bottom-4 w-px bg-white/10 rounded-full" />
                      </div>

                      {/* Ombre de profondeur */}
                      <div className="absolute -right-1 sm:-right-2 top-3 bottom-3 w-2 sm:w-3 bg-gradient-to-r from-black/20 to-transparent rounded-r-full blur-sm" />
                      
                      {/* Effet de pages */}
                      <div className="absolute right-3 sm:right-4 top-1 bottom-1 w-0.5 bg-zinc-100 rounded-sm opacity-80" />
                      <div className="absolute right-4 sm:right-5 top-2 bottom-2 w-0.5 bg-zinc-200 rounded-sm opacity-60" />
                    </motion.div>
                  </Link>
                </div>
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



