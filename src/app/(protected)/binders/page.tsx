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
  TrendingUp,
  Layers,
  ChevronRight,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { ImageCropper, ImagePreview } from "@/components/ui/image-cropper";
import Link from "next/link";
import type { Binder } from "@/lib/types";
import { cn } from "@/lib/utils";

const BINDER_ICONS = ["📁", "💡", "📚", "🎯", "💭", "✨", "🌟", "🎨", "🔮", "🌈", "🙏", "💕"];
const BINDER_COLORS = ["lavender", "peach", "mint", "slate"];

const colorClasses: Record<string, string> = {
  lavender: "from-[#EDE8F5] to-[#DDD6EB] border-[#D5CCE6]",
  peach: "from-[#F9F3EE] to-[#F0E6DC] border-[#EBDDD0]",
  mint: "from-[#EDF5F2] to-[#DCEAE4] border-[#D0E4DB]",
  slate: "from-[#F2F3F5] to-[#E4E6EA] border-[#DCDEE2]",
};

// Couleurs de couverture ultra-douces et élégantes
const bookCoverColors: Record<string, { bg: string; spine: string; bgHex: string; accent: string; textColor: string }> = {
  lavender: {
    bg: "from-[#EDE8F5] via-[#E5DFF0] to-[#DDD6EB]",
    spine: "from-[#D5CCE6] to-[#C9BED9]",
    bgHex: "#E5DFF0",
    accent: "#A594C0",
    textColor: "#6B5A8E",
  },
  peach: {
    bg: "from-[#F9F3EE] via-[#F5EDE6] to-[#F0E6DC]",
    spine: "from-[#EBDDD0] to-[#E0D0C0]",
    bgHex: "#F5EDE6",
    accent: "#C4A68A",
    textColor: "#8B7355",
  },
  mint: {
    bg: "from-[#EDF5F2] via-[#E5F0EC] to-[#DCEAE4]",
    spine: "from-[#D0E4DB] to-[#C4D9CE]",
    bgHex: "#E5F0EC",
    accent: "#8BB5A0",
    textColor: "#5A8570",
  },
  slate: {
    bg: "from-[#F2F3F5] via-[#EBEDF0] to-[#E4E6EA]",
    spine: "from-[#DCDEE2] to-[#D0D2D8]",
    bgHex: "#EBEDF0",
    accent: "#9499A3",
    textColor: "#5A5F6A",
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
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [iconImage, setIconImage] = useState<string | null>(null);
  const [showImageCropper, setShowImageCropper] = useState<"icon" | "cover" | null>(null);

  useEffect(() => {
    fetchBinders();
  }, [fetchBinders]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setIcon("📁");
    setColor("lavender");
    setCoverImage(null);
    setIconImage(null);
    setShowImageCropper(null);
  };

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createBinder({ 
      name, 
      description, 
      icon: iconImage ? undefined : icon, 
      icon_image: iconImage || undefined,
      cover_image: coverImage || undefined,
      color 
    });
    setShowCreateDialog(false);
    resetForm();
  };

  const handleEdit = async () => {
    if (!selectedBinder || !name.trim()) return;
    await updateBinder(selectedBinder.id, { 
      name, 
      description, 
      icon: iconImage ? undefined : icon,
      icon_image: iconImage || undefined,
      cover_image: coverImage || undefined,
      color 
    });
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
    setIconImage(binder.icon_image || null);
    setCoverImage(binder.cover_image || null);
    setShowImageCropper(null);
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
          className="group w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold transition-all duration-300 border"
          style={{ 
            background: "linear-gradient(135deg, #F5EDE6 0%, #EDE8F5 50%, #E5F0EC 100%)",
            borderColor: "#D5CCE6",
            color: "#6B5A8E",
          }}
          whileHover={{ scale: 1.02, y: -2, boxShadow: "0 8px 30px -8px rgba(165, 148, 192, 0.3)" }}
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
            {/* Mini carnet preview */}
            <motion.div
              initial={{ scale: 0, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.5 }}
              className="w-28 h-36 mx-auto mb-8 relative"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#EDE8F5] via-[#E5DFF0] to-[#DDD6EB] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)]">
                <div className="absolute inset-3 border border-[#A594C0]/15 rounded-xl" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-xl bg-white/40 flex items-center justify-center">
                    <span className="text-2xl">📚</span>
                  </div>
                </div>
              </div>
              <div className="absolute right-0 top-1 bottom-1 w-2 rounded-r-2xl bg-gradient-to-l from-[#D5CCE6] to-[#C9BED9]" />
            </motion.div>
            
            <h3 className="text-xl font-semibold text-kaika-slate-900 mb-2">
              Aucun classeur
            </h3>
            <p className="text-kaika-slate-500 mb-6">
              Crée ton premier classeur pour organiser tes notes par thèmes
            </p>
            <motion.button
              onClick={() => {
                resetForm();
                setShowCreateDialog(true);
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 border"
              style={{ 
                background: "linear-gradient(135deg, #EDE8F5 0%, #E5DFF0 100%)",
                borderColor: "#D5CCE6",
                color: "#6B5A8E",
              }}
              whileHover={{ scale: 1.02, y: -2, boxShadow: "0 8px 25px -8px rgba(165, 148, 192, 0.25)" }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-4 h-4" />
              Créer mon premier classeur
            </motion.button>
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
                      whileHover={{ y: -4, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                    >
                      {/* Couverture du carnet - Design épuré */}
                      <div 
                        className={cn(
                          "relative aspect-[3/4] rounded-2xl overflow-hidden",
                          "shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)]",
                          "group-hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.15)] transition-shadow duration-300",
                          !binder.cover_image && `bg-gradient-to-br ${colors.bg}`
                        )}
                      >
                        {/* Image de couverture personnalisée */}
                        {binder.cover_image ? (
                          <img
                            src={binder.cover_image}
                            alt={binder.name}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        ) : (
                          <>
                            {/* Texture de lin subtile */}
                            <div className="absolute inset-0 opacity-[0.03]" 
                              style={{
                                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.5' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                              }}
                            />

                            {/* Bordure décorative élégante */}
                            <div 
                              className="absolute inset-3 sm:inset-4 rounded-xl pointer-events-none"
                              style={{ 
                                border: `1px solid ${colors.accent}20`,
                              }}
                            />
                            <div 
                              className="absolute inset-4 sm:inset-5 rounded-lg pointer-events-none"
                              style={{ 
                                border: `1px solid ${colors.accent}10`,
                              }}
                            />
                          </>
                        )}

                        {/* Contenu */}
                        <div className={cn(
                          "relative z-10 h-full flex flex-col items-center justify-center p-4 sm:p-6 text-center",
                          binder.cover_image && "bg-black/20"
                        )}>
                          {/* Icône dans un cercle doux */}
                          <div 
                            className={cn(
                              "w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center mb-3 sm:mb-4 shadow-sm overflow-hidden",
                              binder.cover_image && "bg-white/90 backdrop-blur-sm"
                            )}
                            style={!binder.cover_image ? { 
                              background: `linear-gradient(135deg, ${colors.bgHex}40, ${colors.bgHex}80)`,
                              border: `1px solid ${colors.accent}15`,
                            } : undefined}
                          >
                            {binder.icon_image ? (
                              <img 
                                src={binder.icon_image} 
                                alt="" 
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-2xl sm:text-3xl">{binder.icon || "📁"}</span>
                            )}
                          </div>
                          
                          <h3 
                            className={cn(
                              "text-sm sm:text-base font-semibold mb-1 sm:mb-2 line-clamp-2 tracking-tight",
                              binder.cover_image && "text-white drop-shadow-md"
                            )}
                            style={!binder.cover_image ? { color: colors.textColor } : undefined}
                          >
                            {binder.name}
                          </h3>
                          
                          {binder.description && (
                            <p 
                              className={cn(
                                "text-[10px] sm:text-xs line-clamp-2 font-light italic hidden sm:block opacity-70",
                                binder.cover_image && "text-white/90"
                              )}
                              style={!binder.cover_image ? { color: colors.textColor } : undefined}
                            >
                              {binder.description}
                            </p>
                          )}
                          
                          {/* Ligne décorative */}
                          <div 
                            className={cn(
                              "w-10 sm:w-12 h-px mx-auto mt-3 sm:mt-4 rounded-full",
                              binder.cover_image && "bg-white/40"
                            )}
                            style={!binder.cover_image ? { background: `${colors.accent}30` } : undefined}
                          />
                          
                          {/* Nombre de notes */}
                          <div 
                            className={cn(
                              "absolute bottom-3 sm:bottom-4 left-0 right-0 flex items-center justify-center gap-1.5",
                              binder.cover_image && "text-white/80"
                            )}
                            style={!binder.cover_image ? { color: `${colors.textColor}90` } : undefined}
                          >
                            <FileText className="w-3 h-3 opacity-60" />
                            <span className="text-[10px] sm:text-xs font-medium">
                              {notesCount} {notesCount === 1 ? "note" : "notes"}
                            </span>
                          </div>
                        </div>

                        {/* Effet brillance au survol */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      </div>

                      {/* Reliure latérale subtile */}
                      <div className={cn(
                        "absolute right-0 top-2 bottom-2 w-2 sm:w-3 rounded-r-xl",
                        "bg-gradient-to-l",
                        colors.spine
                      )}>
                        <div 
                          className="absolute left-0.5 top-3 bottom-3 w-px rounded-full"
                          style={{ background: `${colors.accent}20` }}
                        />
                      </div>

                      {/* Ombre de profondeur douce */}
                      <div className="absolute -right-1 top-4 bottom-4 w-2 bg-gradient-to-r from-black/5 to-transparent rounded-r-full blur-sm" />
                      
                      {/* Effet de pages */}
                      <div className="absolute right-2 sm:right-3 top-2 bottom-2 w-px bg-white/60 rounded-sm" />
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

            {/* Section Icône */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-kaika-slate-700">
                  Icône
                </label>
                {iconImage && (
                  <button
                    onClick={() => setIconImage(null)}
                    className="text-xs text-zinc-500 hover:text-red-500 flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Utiliser un emoji
                  </button>
                )}
              </div>
              
              <AnimatePresence mode="wait">
                {showImageCropper === "icon" ? (
                  <motion.div
                    key="cropper"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <ImageCropper
                      aspectRatio={1}
                      circularCrop={false}
                      title="Choisir une image pour l'icône"
                      onImageCropped={(url) => {
                        setIconImage(url);
                        setShowImageCropper(null);
                      }}
                      onCancel={() => setShowImageCropper(null)}
                    />
                  </motion.div>
                ) : iconImage ? (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-4"
                  >
                    <ImagePreview
                      src={iconImage}
                      onRemove={() => setIconImage(null)}
                      shape="square"
                      className="w-16 h-16"
                    />
                    <span className="text-sm text-zinc-500">Image personnalisée</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="emojis"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap gap-2">
                      {BINDER_ICONS.map((emoji) => (
                        <motion.button
                          key={emoji}
                          onClick={() => setIcon(emoji)}
                          className={cn(
                            "w-11 h-11 rounded-xl text-xl flex items-center justify-center transition-all duration-200",
                            icon === emoji
                              ? "bg-kaika-lavender-100 ring-2 ring-kaika-lavender-400 scale-110"
                              : "bg-kaika-slate-50 hover:bg-kaika-slate-100 hover:scale-105"
                          )}
                          whileHover={{ scale: icon === emoji ? 1.1 : 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {emoji}
                        </motion.button>
                      ))}
                    </div>
                    <button
                      onClick={() => setShowImageCropper("icon")}
                      className="flex items-center gap-2 text-sm text-kaika-lavender-600 hover:text-kaika-lavender-700 font-medium"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Utiliser une image personnalisée
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Section Image de couverture */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-kaika-slate-700">
                  Image de couverture <span className="text-kaika-slate-400 font-normal">(optionnel)</span>
                </label>
                {coverImage && (
                  <button
                    onClick={() => setCoverImage(null)}
                    className="text-xs text-zinc-500 hover:text-red-500 flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Supprimer
                  </button>
                )}
              </div>
              
              <AnimatePresence mode="wait">
                {showImageCropper === "cover" ? (
                  <motion.div
                    key="cropper"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <ImageCropper
                      aspectRatio={3/4}
                      title="Choisir une image de couverture"
                      onImageCropped={(url) => {
                        setCoverImage(url);
                        setShowImageCropper(null);
                      }}
                      onCancel={() => setShowImageCropper(null)}
                    />
                  </motion.div>
                ) : coverImage ? (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-start gap-4"
                  >
                    <ImagePreview
                      src={coverImage}
                      onRemove={() => setCoverImage(null)}
                      shape="book"
                      className="w-20 h-[106px]"
                    />
                    <span className="text-sm text-zinc-500 mt-2">Couverture personnalisée</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <button
                      onClick={() => setShowImageCropper("cover")}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-500 hover:border-kaika-lavender-300 hover:text-kaika-lavender-600 hover:bg-kaika-lavender-50/50 transition-all"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Ajouter une image de couverture
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Section Couleur */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-kaika-slate-700">
                Couleur {coverImage && <span className="text-kaika-slate-400 font-normal">(visible si pas d'image)</span>}
              </label>
              <div className="flex gap-3">
                {BINDER_COLORS.map((c) => (
                  <motion.button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      "w-12 h-12 rounded-xl transition-all duration-200 border",
                      `bg-gradient-to-br ${colorClasses[c]}`,
                      color === c 
                        ? "ring-2 ring-kaika-lavender-400 ring-offset-2 scale-110" 
                        : "hover:scale-105",
                      coverImage && "opacity-50"
                    )}
                    whileHover={{ scale: color === c ? 1.1 : 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={!!coverImage}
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

            {/* Section Icône */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-kaika-slate-700">
                  Icône
                </label>
                {iconImage && (
                  <button
                    onClick={() => setIconImage(null)}
                    className="text-xs text-zinc-500 hover:text-red-500 flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Utiliser un emoji
                  </button>
                )}
              </div>
              
              <AnimatePresence mode="wait">
                {showImageCropper === "icon" ? (
                  <motion.div
                    key="cropper"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <ImageCropper
                      aspectRatio={1}
                      circularCrop={false}
                      title="Choisir une image pour l'icône"
                      onImageCropped={(url) => {
                        setIconImage(url);
                        setShowImageCropper(null);
                      }}
                      onCancel={() => setShowImageCropper(null)}
                    />
                  </motion.div>
                ) : iconImage ? (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-4"
                  >
                    <ImagePreview
                      src={iconImage}
                      onRemove={() => setIconImage(null)}
                      shape="square"
                      className="w-16 h-16"
                    />
                    <span className="text-sm text-zinc-500">Image personnalisée</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="emojis"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap gap-2">
                      {BINDER_ICONS.map((emoji) => (
                        <motion.button
                          key={emoji}
                          onClick={() => setIcon(emoji)}
                          className={cn(
                            "w-11 h-11 rounded-xl text-xl flex items-center justify-center transition-all duration-200",
                            icon === emoji
                              ? "bg-kaika-lavender-100 ring-2 ring-kaika-lavender-400 scale-110"
                              : "bg-kaika-slate-50 hover:bg-kaika-slate-100 hover:scale-105"
                          )}
                          whileHover={{ scale: icon === emoji ? 1.1 : 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {emoji}
                        </motion.button>
                      ))}
                    </div>
                    <button
                      onClick={() => setShowImageCropper("icon")}
                      className="flex items-center gap-2 text-sm text-kaika-lavender-600 hover:text-kaika-lavender-700 font-medium"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Utiliser une image personnalisée
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Section Image de couverture */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-kaika-slate-700">
                  Image de couverture <span className="text-kaika-slate-400 font-normal">(optionnel)</span>
                </label>
                {coverImage && (
                  <button
                    onClick={() => setCoverImage(null)}
                    className="text-xs text-zinc-500 hover:text-red-500 flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Supprimer
                  </button>
                )}
              </div>
              
              <AnimatePresence mode="wait">
                {showImageCropper === "cover" ? (
                  <motion.div
                    key="cropper"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <ImageCropper
                      aspectRatio={3/4}
                      title="Choisir une image de couverture"
                      onImageCropped={(url) => {
                        setCoverImage(url);
                        setShowImageCropper(null);
                      }}
                      onCancel={() => setShowImageCropper(null)}
                    />
                  </motion.div>
                ) : coverImage ? (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-start gap-4"
                  >
                    <ImagePreview
                      src={coverImage}
                      onRemove={() => setCoverImage(null)}
                      shape="book"
                      className="w-20 h-[106px]"
                    />
                    <span className="text-sm text-zinc-500 mt-2">Couverture personnalisée</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <button
                      onClick={() => setShowImageCropper("cover")}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-500 hover:border-kaika-lavender-300 hover:text-kaika-lavender-600 hover:bg-kaika-lavender-50/50 transition-all"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Ajouter une image de couverture
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Section Couleur */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-kaika-slate-700">
                Couleur {coverImage && <span className="text-kaika-slate-400 font-normal">(visible si pas d'image)</span>}
              </label>
              <div className="flex gap-3">
                {BINDER_COLORS.map((c) => (
                  <motion.button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      "w-12 h-12 rounded-xl transition-all duration-200 border",
                      `bg-gradient-to-br ${colorClasses[c]}`,
                      color === c 
                        ? "ring-2 ring-kaika-lavender-400 ring-offset-2 scale-110" 
                        : "hover:scale-105",
                      coverImage && "opacity-50"
                    )}
                    whileHover={{ scale: color === c ? 1.1 : 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={!!coverImage}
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



