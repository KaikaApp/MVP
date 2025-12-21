"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  Trash2, 
  GripVertical,
  Eye,
  EyeOff,
  User,
  UserX,
  Save,
  Send,
  Check,
  AlertCircle,
} from "lucide-react";
import { ImageUpload } from "./ImageUpload";
import { cn } from "@/lib/utils";
import { useFablesActions } from "@/lib/stores/fables";
import { 
  FABLE_CATEGORIES, 
  type FableCategory,
  type Fable,
  type FableChapter,
} from "@/lib/fables/types";

interface FableEditorProps {
  initialFable?: Fable;
  initialChapters?: FableChapter[];
  onSave?: (fable: Fable) => void;
  onCancel?: () => void;
}

interface EditorState {
  step: 1 | 2 | 3;
  fable: {
    title: string;
    category: FableCategory;
    is_anonymous: boolean;
    cover_image?: string;
    excerpt?: string;
  };
  chapters: {
    id: string;
    title: string;
    content: string;
  }[];
  errors: Record<string, string>;
}

export function FableEditor({
  initialFable,
  initialChapters,
  onSave,
  onCancel,
}: FableEditorProps) {
  const { createFable, updateFable, createChapter, updateChapter, deleteChapter } = useFablesActions();
  
  const [state, setState] = useState<EditorState>({
    step: 1,
    fable: {
      title: initialFable?.title || "",
      category: (initialFable?.category as FableCategory) || "other",
      is_anonymous: initialFable?.is_anonymous ?? false,
      cover_image: initialFable?.cover_image,
      excerpt: initialFable?.excerpt,
    },
    chapters: initialChapters?.map(c => ({
      id: c.id,
      title: c.title,
      content: c.content,
    })) || [{ id: "temp-1", title: "Chapitre 1", content: "" }],
    errors: {},
  });
  
  const [saving, setSaving] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  // Validation étape 1
  const validateStep1 = useCallback(() => {
    const errors: Record<string, string> = {};
    
    if (!state.fable.title.trim()) {
      errors.title = "Le titre est requis";
    } else if (state.fable.title.length < 3) {
      errors.title = "Le titre doit contenir au moins 3 caractères";
    }
    
    setState(s => ({ ...s, errors }));
    return Object.keys(errors).length === 0;
  }, [state.fable.title]);

  // Validation étape 2
  const validateStep2 = useCallback(() => {
    const errors: Record<string, string> = {};
    
    if (state.chapters.length === 0) {
      errors.chapters = "Au moins un chapitre est requis";
    }
    
    const emptyChapters = state.chapters.filter(c => !c.content.trim());
    if (emptyChapters.length > 0) {
      errors.content = "Tous les chapitres doivent avoir du contenu";
    }
    
    setState(s => ({ ...s, errors }));
    return Object.keys(errors).length === 0;
  }, [state.chapters]);

  // Navigation
  const goToStep = (step: 1 | 2 | 3) => {
    if (step > state.step) {
      if (state.step === 1 && !validateStep1()) return;
      if (state.step === 2 && !validateStep2()) return;
    }
    setState(s => ({ ...s, step }));
  };

  // Gestion des chapitres
  const addChapter = () => {
    setState(s => ({
      ...s,
      chapters: [
        ...s.chapters,
        {
          id: `temp-${Date.now()}`,
          title: `Chapitre ${s.chapters.length + 1}`,
          content: "",
        },
      ],
    }));
  };

  const removeChapter = (id: string) => {
    if (state.chapters.length <= 1) return;
    setState(s => ({
      ...s,
      chapters: s.chapters.filter(c => c.id !== id),
    }));
  };

  const updateChapterLocal = (id: string, updates: Partial<typeof state.chapters[0]>) => {
    setState(s => ({
      ...s,
      chapters: s.chapters.map(c => 
        c.id === id ? { ...c, ...updates } : c
      ),
    }));
  };

  const reorderChapters = (newOrder: typeof state.chapters) => {
    setState(s => ({ ...s, chapters: newOrder }));
  };

  // Sauvegarde
  const handleSave = async (publish: boolean) => {
    if (!validateStep1() || !validateStep2()) {
      setState(s => ({ ...s, step: 1 }));
      return;
    }
    
    setSaving(true);
    
    try {
      const fableData = {
        ...state.fable,
        is_published: publish,
        published_at: publish ? new Date().toISOString() : undefined,
      };
      
      if (initialFable) {
        // Mode édition
        await updateFable(initialFable.id, fableData);
        
        // Mettre à jour les chapitres
        for (const chapter of state.chapters) {
          if (chapter.id.startsWith("temp-")) {
            await createChapter({
              fable_id: initialFable.id,
              title: chapter.title,
              content: chapter.content,
              order: state.chapters.indexOf(chapter),
            });
          } else {
            await updateChapter(chapter.id, {
              title: chapter.title,
              content: chapter.content,
              order: state.chapters.indexOf(chapter),
            });
          }
        }
        
        // Supprimer les chapitres retirés
        const currentIds = state.chapters.map(c => c.id);
        const removedChapters = initialChapters?.filter(c => !currentIds.includes(c.id)) || [];
        for (const chapter of removedChapters) {
          await deleteChapter(chapter.id);
        }
      } else {
        // Création
        const newFable = await createFable(fableData, state.chapters);
        if (newFable && onSave) {
          onSave(newFable);
        }
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      setState(s => ({ ...s, errors: { save: "Erreur lors de la sauvegarde" } }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {[1, 2, 3].map((step) => (
            <button
              key={step}
              onClick={() => goToStep(step as 1 | 2 | 3)}
              className="flex items-center gap-2"
            >
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm transition-all",
                state.step === step
                  ? "bg-dusty text-white shadow-rose"
                  : state.step > step
                    ? "bg-green-100 text-green-600"
                    : "bg-cream-100 text-text-muted"
              )}>
                {state.step > step ? <Check className="w-5 h-5" /> : step}
              </div>
              <span className={cn(
                "hidden sm:inline text-sm font-medium",
                state.step === step ? "text-dusty" : "text-text-muted"
              )}>
                {step === 1 && "Informations"}
                {step === 2 && "Contenu"}
                {step === 3 && "Prévisualisation"}
              </span>
            </button>
          ))}
        </div>
        
        {/* Progress bar */}
        <div className="mt-4 h-1 bg-cream-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-dusty"
            initial={{ width: "0%" }}
            animate={{ width: `${((state.step - 1) / 2) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Contenu des étapes */}
      <AnimatePresence mode="wait">
        {/* Étape 1: Informations */}
        {state.step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="glass rounded-2xl p-6 space-y-6">
              <h2 className="font-serif text-2xl text-text-primary">
                Informations générales
              </h2>
              
              {/* Titre */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Titre de la fable *
                </label>
                <input
                  type="text"
                  value={state.fable.title}
                  onChange={(e) => setState(s => ({
                    ...s,
                    fable: { ...s.fable, title: e.target.value },
                    errors: { ...s.errors, title: "" },
                  }))}
                  placeholder="Il était une fois..."
                  className={cn(
                    "w-full px-4 py-3 rounded-xl border bg-white/80 text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-dusty/20 transition-all",
                    state.errors.title ? "border-rose-400" : "border-cream-200 focus:border-dusty"
                  )}
                />
                {state.errors.title && (
                  <p className="mt-2 text-sm text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {state.errors.title}
                  </p>
                )}
              </div>

              {/* Catégorie */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Catégorie
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {FABLE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => setState(s => ({
                        ...s,
                        fable: { ...s.fable, category: cat.value },
                      }))}
                      className={cn(
                        "flex items-center gap-2 px-4 py-3 rounded-xl border transition-all",
                        state.fable.category === cat.value
                          ? "bg-dusty/10 border-dusty text-dusty"
                          : "bg-white/80 border-cream-200 text-text-secondary hover:border-dusty"
                      )}
                    >
                      <span className="text-lg">{cat.emoji}</span>
                      <span className="text-sm font-medium">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Anonymat */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Auteur
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setState(s => ({
                      ...s,
                      fable: { ...s.fable, is_anonymous: false },
                    }))}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border transition-all",
                      !state.fable.is_anonymous
                        ? "bg-dusty/10 border-dusty text-dusty"
                        : "bg-white/80 border-cream-200 text-text-secondary hover:border-dusty"
                    )}
                  >
                    <User className="w-5 h-5" />
                    <span className="text-sm font-medium">Auteur visible</span>
                  </button>
                  <button
                    onClick={() => setState(s => ({
                      ...s,
                      fable: { ...s.fable, is_anonymous: true },
                    }))}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border transition-all",
                      state.fable.is_anonymous
                        ? "bg-dusty/10 border-dusty text-dusty"
                        : "bg-white/80 border-cream-200 text-text-secondary hover:border-dusty"
                    )}
                  >
                    <UserX className="w-5 h-5" />
                    <span className="text-sm font-medium">Anonyme</span>
                  </button>
                </div>
              </div>

              {/* Image de couverture */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Image de couverture (optionnel)
                </label>
                <ImageUpload
                  value={state.fable.cover_image}
                  onChange={(url) => setState(s => ({
                    ...s,
                    fable: { ...s.fable, cover_image: url },
                  }))}
                />
              </div>

              {/* Extrait */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Extrait personnalisé (optionnel)
                </label>
                <textarea
                  value={state.fable.excerpt || ""}
                  onChange={(e) => setState(s => ({
                    ...s,
                    fable: { ...s.fable, excerpt: e.target.value },
                  }))}
                  placeholder="Un court extrait qui donnera envie de lire..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-cream-200 bg-white/80 text-text-primary placeholder:text-text-muted focus:border-dusty focus:ring-2 focus:ring-dusty/20 transition-all resize-none"
                />
                <p className="mt-1 text-xs text-text-muted">
                  Si laissé vide, le début du premier chapitre sera utilisé.
                </p>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between">
              <button
                onClick={onCancel}
                className="px-5 py-2.5 rounded-full text-text-secondary hover:text-text-primary transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => goToStep(2)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-dusty text-white font-medium shadow-rose hover:shadow-lg transition-all"
              >
                Continuer
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Étape 2: Contenu */}
        {state.step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-2xl text-text-primary">
                  Chapitres
                </h2>
                <button
                  onClick={addChapter}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream-100 text-text-secondary hover:bg-cream-200 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un chapitre
                </button>
              </div>

              {state.errors.content && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {state.errors.content}
                </div>
              )}

              <Reorder.Group
                axis="y"
                values={state.chapters}
                onReorder={reorderChapters}
                className="space-y-4"
              >
                {state.chapters.map((chapter, index) => (
                  <Reorder.Item
                    key={chapter.id}
                    value={chapter}
                    className="bg-white rounded-xl border border-cream-200 overflow-hidden"
                  >
                    <div className="flex items-center gap-3 px-4 py-3 border-b border-cream-100">
                      <GripVertical className="w-5 h-5 text-text-light cursor-grab active:cursor-grabbing" />
                      <input
                        type="text"
                        value={chapter.title}
                        onChange={(e) => updateChapterLocal(chapter.id, { title: e.target.value })}
                        className="flex-1 bg-transparent font-medium text-text-primary focus:outline-none"
                        placeholder={`Chapitre ${index + 1}`}
                      />
                      {state.chapters.length > 1 && (
                        <button
                          onClick={() => removeChapter(chapter.id)}
                          className="p-2 rounded-lg text-text-muted hover:text-rose-500 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <textarea
                      value={chapter.content}
                      onChange={(e) => updateChapterLocal(chapter.id, { content: e.target.value })}
                      placeholder="Il était une fois, dans un royaume lointain..."
                      rows={8}
                      className="w-full px-4 py-3 bg-transparent text-text-primary placeholder:text-text-muted focus:outline-none resize-none"
                    />
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            </div>

            {/* Navigation */}
            <div className="flex justify-between">
              <button
                onClick={() => goToStep(1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-text-secondary hover:text-text-primary transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Retour
              </button>
              <button
                onClick={() => goToStep(3)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-dusty text-white font-medium shadow-rose hover:shadow-lg transition-all"
              >
                Prévisualiser
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Étape 3: Prévisualisation */}
        {state.step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Toggle prévisualisation */}
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-text-primary">
                Prévisualisation
              </h2>
              <button
                onClick={() => setIsPreview(!isPreview)}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2 rounded-full transition-all",
                  isPreview
                    ? "bg-dusty/10 text-dusty"
                    : "bg-cream-100 text-text-secondary hover:bg-cream-200"
                )}
              >
                {isPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {isPreview ? "Masquer" : "Aperçu lecteur"}
              </button>
            </div>

            {/* Contenu prévisualisé */}
            <div className="glass rounded-2xl p-6 sm:p-8">
              {state.fable.cover_image && (
                <img
                  src={state.fable.cover_image}
                  alt="Couverture"
                  className="w-full h-48 sm:h-64 object-cover rounded-xl mb-6"
                />
              )}

              <div className="mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-cream-100 text-text-secondary">
                  {FABLE_CATEGORIES.find(c => c.value === state.fable.category)?.emoji}
                  {FABLE_CATEGORIES.find(c => c.value === state.fable.category)?.label}
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl text-text-primary mb-4">
                {state.fable.title || "Sans titre"}
              </h1>

              <p className="text-text-muted mb-8">
                par {state.fable.is_anonymous ? "Anonyme" : "Vous"}
              </p>

              <div className="prose prose-lg max-w-none">
                {state.chapters.map((chapter, index) => (
                  <div key={chapter.id} className="mb-8">
                    {state.chapters.length > 1 && (
                      <h2 className="font-serif text-xl text-text-primary mb-4">
                        {chapter.title}
                      </h2>
                    )}
                    <div className="text-text-secondary whitespace-pre-wrap leading-relaxed">
                      {chapter.content || <span className="italic text-text-muted">Contenu vide</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Erreur de sauvegarde */}
            {state.errors.save && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                {state.errors.save}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <button
                onClick={() => goToStep(2)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-text-secondary hover:text-text-primary transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Retour
              </button>
              
              <div className="flex gap-3">
                <button
                  onClick={() => handleSave(false)}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full border border-cream-200 text-text-secondary hover:border-dusty hover:text-dusty transition-all disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  Enregistrer en brouillon
                </button>
                <button
                  onClick={() => handleSave(true)}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-dusty to-dusty-dark text-white font-medium shadow-rose hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Publier
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

