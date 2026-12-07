"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBindersStore } from "@/lib/stores/binders";
import { AnimatedPage, StaggerContainer, StaggerItem } from "@/components/app/animated-page";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { Textarea } from "@/components/m3/ui/textarea";
import { Label } from "@/components/m3/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/m3/ui/dialog";
import { ImageCropper, ImagePreview } from "@/components/m3/ui/image-cropper";
import { PageHeader, StatTile, Skeleton, enterUp, spatialFast, effectsDefault } from "@/components/m3";
import { BinderCover, binderTone } from "@/components/binders/binder-cover";
import {
  FolderOpen,
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  FileText,
  Layers,
  ChevronRight,
  Image as ImageIcon,
  X,
  Check,
} from "lucide-react";
import Link from "next/link";
import type { Binder } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";

// Les emojis qui ont un équivalent sur le mobile (❤️ 💼 💡 ✈️ ⭐ 📚 🎨 🌿 🏠 ☕…) y
// s'affichent avec la même icône (voir `binderIconToStored`).
const BINDER_ICONS = ["📁", "💡", "📚", "🎯", "💭", "✨", "🌟", "🎨", "🔮", "🌈", "🙏", "💕", "❤️", "💼", "✈️", "⭐", "🎵", "🌿", "🏠", "🎓", "☕", "🐾"];
const BINDER_COLORS = ["lavender", "peach", "mint", "slate"];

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
  useEscapeKey(menuOpenId !== null, () => setMenuOpenId(null));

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
      <PageHeader
        icon={<FolderOpen className="h-6 w-6" aria-hidden="true" />}
        shape="cookie9"
        tone="secondary"
        title="Mes Classeurs"
        subtitle="Organise tes notes par thèmes et projets"
      />

      {/* Statistiques */}
      {binders.length > 0 && (
        <motion.div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4" {...enterUp(0.1)}>
          <StatTile
            icon={<Layers className="h-5 w-5" aria-hidden="true" />}
            label="Classeurs"
            value={totalBinders}
            tone="secondary"
            shape="cookie6"
          />
          <StatTile
            icon={<FileText className="h-5 w-5" aria-hidden="true" />}
            label="Notes totales"
            value={totalNotes}
            tone="success"
            shape="clover4"
          />
        </motion.div>
      )}

      {/* Action rapide : FAB étendu */}
      <motion.div className="mb-10" {...enterUp(0.16)}>
        <motion.button
          type="button"
          onClick={() => {
            resetForm();
            setShowCreateDialog(true);
          }}
          className="m3-fab flex h-16 w-full items-center justify-center gap-3 bg-m3-secondary-container px-7 type-title-m text-m3-on-secondary-container sm:w-auto"
          initial="rest"
          animate="rest"
          whileHover="hover"
          whileTap="press"
        >
          <motion.span
            className="flex"
            variants={{ rest: { rotate: 0 }, hover: { rotate: 90 }, press: { rotate: 180 } }}
            transition={spatialFast}
          >
            <Plus className="h-6 w-6" aria-hidden="true" />
          </motion.span>
          <span>Nouveau classeur</span>
          <motion.span
            className="flex"
            variants={{ rest: { x: 0 }, hover: { x: 4 }, press: { x: 8 } }}
            transition={spatialFast}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </motion.span>
        </motion.button>
      </motion.div>

      {/* Grille des classeurs */}
      {loading ? (
        <div
          className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
          role="status"
          aria-label="Chargement des classeurs"
        >
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="aspect-[3/4] rounded-[28px]" />
          ))}
        </div>
      ) : binders.length === 0 ? (
        <motion.div className="py-16 text-center sm:py-20" {...enterUp(0.2)}>
          <div className="mx-auto max-w-md">
            <motion.div
              className="mx-auto mb-8 w-28"
              initial="rest"
              animate="rest"
              whileHover="hover"
            >
              <BinderCover binder={{ name: "", icon: "📚", color: "lavender" }} iconOnly />
            </motion.div>
            <h2 className="mb-2 type-headline-s text-m3-on-surface">Aucun classeur</h2>
            <p className="mb-6 type-body-l text-m3-on-surface-variant">
              Crée ton premier classeur pour organiser tes notes par thèmes
            </p>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                resetForm();
                setShowCreateDialog(true);
              }}
            >
              <Plus aria-hidden="true" />
              Créer mon premier classeur
            </Button>
          </div>
        </motion.div>
      ) : (
        <StaggerContainer className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {binders.map((binder) => {
            const notesCount = getNotesByBinder(binder.id).length;
            const menuOpen = menuOpenId === binder.id;

            return (
              <StaggerItem key={binder.id}>
                <div className={cn("relative", menuOpen && "z-40")}>
                  {/* Menu du classeur */}
                  <div className="absolute -right-2 -top-2 z-30">
                    <motion.button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setMenuOpenId(menuOpenId === binder.id ? null : binder.id);
                      }}
                      aria-label={`Options du classeur ${binder.name}`}
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      className={cn(
                        "state-layer flex h-10 w-10 items-center justify-center rounded-full elev-2 transition-colors",
                        menuOpen
                          ? "bg-m3-secondary-container text-m3-on-secondary-container"
                          : "bg-m3-surface-container-high text-m3-on-surface-variant"
                      )}
                      whileTap={{ scale: 0.9 }}
                      transition={spatialFast}
                    >
                      <MoreVertical className="h-5 w-5" aria-hidden="true" />
                    </motion.button>
                    <AnimatePresence>
                      {menuOpen && (
                        <motion.div
                          role="menu"
                          aria-label={`Actions pour ${binder.name}`}
                          initial={{ opacity: 0, scale: 0.9, y: -8 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -4 }}
                          transition={spatialFast}
                          style={{ transformOrigin: "top right" }}
                          className="absolute right-0 top-full z-40 mt-2 min-w-[168px] overflow-hidden rounded-[16px] bg-m3-surface-container py-2 elev-2"
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              openEditDialog(binder);
                            }}
                            className="state-layer flex h-12 w-full items-center gap-3 px-4 type-label-l text-m3-on-surface"
                          >
                            <Pencil className="h-5 w-5 text-m3-on-surface-variant" aria-hidden="true" />
                            Modifier
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              openDeleteDialog(binder);
                            }}
                            className="state-layer flex h-12 w-full items-center gap-3 px-4 type-label-l text-m3-error"
                          >
                            <Trash2 className="h-5 w-5" aria-hidden="true" />
                            Supprimer
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <Link
                    href={`/binders/${binder.slug || binder.id}`}
                    className="block rounded-[28px] focus-visible:outline-offset-4"
                    aria-label={`${binder.name}, ${notesCount} ${notesCount === 1 ? "note" : "notes"}`}
                  >
                    <motion.div initial="rest" animate="rest" whileHover="hover" whileTap="press">
                      <BinderCover binder={binder} notesCount={notesCount} />
                    </motion.div>
                  </Link>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* Dialogue de création */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouveau classeur</DialogTitle>
            <DialogDescription>Crée un nouveau classeur pour organiser tes notes par thèmes</DialogDescription>
          </DialogHeader>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[20px] bg-m3-error-container px-5 py-4 type-body-m text-m3-on-error-container"
              role="alert"
            >
              <div className="mb-1 type-title-s">Erreur lors de la création</div>
              <div>{error}</div>
              {error.includes("42P01") && (
                <div className="mt-2 type-body-s opacity-90">
                  💡 Astuce : Exécutez la migration SQL <code className="rounded bg-m3-on-error-container/10 px-1.5 py-0.5">create_binders_tables.sql</code> dans Supabase.
                </div>
              )}
              {error.includes("42501") && (
                <div className="mt-2 type-body-s opacity-90">
                  💡 Astuce : Vérifiez que les politiques RLS (Row Level Security) sont correctement configurées dans Supabase.
                </div>
              )}
            </motion.div>
          )}
          <BinderFormFields
            idPrefix="create"
            name={name}
            setName={setName}
            description={description}
            setDescription={setDescription}
            icon={icon}
            setIcon={setIcon}
            color={color}
            setColor={setColor}
            coverImage={coverImage}
            setCoverImage={setCoverImage}
            iconImage={iconImage}
            setIconImage={setIconImage}
            showImageCropper={showImageCropper}
            setShowImageCropper={setShowImageCropper}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowCreateDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreate} disabled={!name.trim()}>
              <Plus aria-hidden="true" />
              Créer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialogue de modification */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Modifier le classeur</DialogTitle>
            <DialogDescription>Modifie les informations de ton classeur</DialogDescription>
          </DialogHeader>
          <BinderFormFields
            idPrefix="edit"
            name={name}
            setName={setName}
            description={description}
            setDescription={setDescription}
            icon={icon}
            setIcon={setIcon}
            color={color}
            setColor={setColor}
            coverImage={coverImage}
            setCoverImage={setCoverImage}
            iconImage={iconImage}
            setIconImage={setIconImage}
            showImageCropper={showImageCropper}
            setShowImageCropper={setShowImageCropper}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowEditDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleEdit} disabled={!name.trim()}>
              <Pencil aria-hidden="true" />
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialogue de suppression */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-m3-error">Supprimer le classeur ?</DialogTitle>
            <DialogDescription>
              Le classeur et ses chapitres disparaissent (sur le web comme sur le mobile). Tes notes ne sont pas
              supprimées : elles quittent le classeur et restent dans « Mes notes ».
            </DialogDescription>
          </DialogHeader>
          {selectedBinder && (
            <div className="rounded-[20px] bg-m3-error-container p-4 text-m3-on-error-container">
              <p className="mb-1 type-label-l">Classeur à supprimer :</p>
              <div className="flex items-center gap-2">
                <span className="text-lg" aria-hidden="true">{selectedBinder.icon || "📁"}</span>
                <span className="type-title-m">{selectedBinder.name}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowDeleteDialog(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 aria-hidden="true" />
              Supprimer le classeur
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clic à l'extérieur : ferme le menu */}
      {menuOpenId && <div className="fixed inset-0 z-20" onClick={() => setMenuOpenId(null)} aria-hidden="true" />}
    </AnimatedPage>
  );
}

/* ------------------------------------------------------------------------ */
/* Champs du formulaire (présentation partagée création / modification)     */
/* ------------------------------------------------------------------------ */

type CropperTarget = "icon" | "cover" | null;

function BinderFormFields({
  idPrefix,
  name,
  setName,
  description,
  setDescription,
  icon,
  setIcon,
  color,
  setColor,
  coverImage,
  setCoverImage,
  iconImage,
  setIconImage,
  showImageCropper,
  setShowImageCropper,
}: {
  idPrefix: string;
  name: string;
  setName: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  icon: string;
  setIcon: (v: string) => void;
  color: string;
  setColor: (v: string) => void;
  coverImage: string | null;
  setCoverImage: (v: string | null) => void;
  iconImage: string | null;
  setIconImage: (v: string | null) => void;
  showImageCropper: CropperTarget;
  setShowImageCropper: (v: CropperTarget) => void;
}) {
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: effectsDefault };
  const reveal = {
    initial: { opacity: 0, height: 0 },
    animate: { opacity: 1, height: "auto" },
    exit: { opacity: 0, height: 0 },
    transition: { height: spatialFast, opacity: effectsDefault },
  };

  return (
    <div className="space-y-6 py-2">
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-binder-name`}>Nom</Label>
        <Input
          id={`${idPrefix}-binder-name`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Mon classeur"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-binder-description`}>
          Description <span className="opacity-70">(optionnel)</span>
        </Label>
        <Textarea
          id={`${idPrefix}-binder-description`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="À quoi sert ce classeur ?"
          rows={3}
        />
      </div>

      {/* Icône */}
      <fieldset className="space-y-3">
        <div className="flex items-center justify-between">
          <legend className="type-label-l text-m3-on-surface-variant">Icône</legend>
          {iconImage && (
            <Button variant="ghost" size="sm" onClick={() => setIconImage(null)}>
              <X aria-hidden="true" />
              Utiliser un emoji
            </Button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {showImageCropper === "icon" ? (
            <motion.div key="cropper" className="overflow-hidden" {...reveal}>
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
            <motion.div key="preview" className="flex items-center gap-4" {...fade}>
              <ImagePreview src={iconImage} onRemove={() => setIconImage(null)} shape="square" className="h-16 w-16" />
              <span className="type-body-m text-m3-on-surface-variant">Image personnalisée</span>
            </motion.div>
          ) : (
            <motion.div key="emojis" className="space-y-3" {...fade}>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Choisir un emoji">
                {BINDER_ICONS.map((emoji) => {
                  const selected = icon === emoji;
                  return (
                    <motion.button
                      key={emoji}
                      type="button"
                      onClick={() => setIcon(emoji)}
                      aria-pressed={selected}
                      aria-label={`Emoji ${emoji}`}
                      className={cn(
                        "state-layer flex h-12 w-12 items-center justify-center text-xl",
                        selected
                          ? "bg-m3-secondary-container text-m3-on-secondary-container"
                          : "bg-m3-surface-container-highest"
                      )}
                      animate={{ borderRadius: selected ? 24 : 14, scale: selected ? 1.06 : 1 }}
                      whileTap={{ scale: 0.9 }}
                      transition={spatialFast}
                    >
                      {emoji}
                    </motion.button>
                  );
                })}
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowImageCropper("icon")}>
                <ImageIcon aria-hidden="true" />
                Utiliser une image personnalisée
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </fieldset>

      {/* Image de couverture */}
      <fieldset className="space-y-3">
        <div className="flex items-center justify-between">
          <legend className="type-label-l text-m3-on-surface-variant">
            Image de couverture <span className="opacity-70">(optionnel)</span>
          </legend>
          {coverImage && (
            <Button variant="ghost" size="sm" className="text-m3-error" onClick={() => setCoverImage(null)}>
              <X aria-hidden="true" />
              Supprimer
            </Button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {showImageCropper === "cover" ? (
            <motion.div key="cropper" className="overflow-hidden" {...reveal}>
              <ImageCropper
                aspectRatio={3 / 4}
                title="Choisir une image de couverture"
                onImageCropped={(url) => {
                  setCoverImage(url);
                  setShowImageCropper(null);
                }}
                onCancel={() => setShowImageCropper(null)}
              />
            </motion.div>
          ) : coverImage ? (
            <motion.div key="preview" className="flex items-start gap-4" {...fade}>
              <ImagePreview src={coverImage} onRemove={() => setCoverImage(null)} shape="book" className="h-[106px] w-20" />
              <span className="mt-2 type-body-m text-m3-on-surface-variant">Couverture personnalisée</span>
            </motion.div>
          ) : (
            <motion.div key="button" {...fade}>
              <button
                type="button"
                onClick={() => setShowImageCropper("cover")}
                className="state-layer flex h-14 w-full items-center justify-center gap-2 rounded-[16px] border-2 border-dashed border-m3-outline-variant type-label-l text-m3-on-surface-variant transition-[border-color,border-radius] duration-300 hover:rounded-[28px] hover:border-m3-outline"
              >
                <ImageIcon className="h-[18px] w-[18px]" aria-hidden="true" />
                Ajouter une image de couverture
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </fieldset>

      {/* Couleur */}
      <fieldset className="space-y-3">
        <legend className="mb-3 type-label-l text-m3-on-surface-variant">
          Couleur {coverImage && <span className="opacity-70">(visible si pas d&apos;image)</span>}
        </legend>
        <div className="flex gap-3" role="radiogroup" aria-label="Couleur du classeur">
          {BINDER_COLORS.map((c) => {
            const selected = color === c;
            const tone = binderTone(c);
            return (
              <motion.button
                key={c}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={tone.label}
                onClick={() => setColor(c)}
                disabled={!!coverImage}
                className={cn(
                  "flex h-12 w-12 items-center justify-center border disabled:opacity-40",
                  tone.cover,
                  selected ? "border-transparent ring-2 ring-m3-primary ring-offset-2 ring-offset-m3-surface-container-high" : "border-m3-outline-variant"
                )}
                animate={{ borderRadius: selected ? 16 : 24 }}
                whileTap={{ scale: 0.9 }}
                transition={spatialFast}
              >
                <AnimatePresence>
                  {selected && (
                    <motion.span
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={spatialFast}
                    >
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
