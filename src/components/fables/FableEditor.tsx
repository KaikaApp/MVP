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
  Loader2,
} from "lucide-react";
import { ImageUpload } from "./ImageUpload";
import { cn } from "@/lib/utils";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { Textarea } from "@/components/m3/ui/textarea";
import { Label } from "@/components/m3/ui/label";
import { IconButton, spatialDefault, spatialFast, effectsDefault } from "@/components/m3";
import { useFablesActions, useFablesStore } from "@/lib/stores/fables";
import { 
  FABLE_CATEGORIES, 
  FABLE_THEMES,
  EMOTIONS,
  type EmotionKey,
  type FableCategory,
  type FableTheme,
  type Fable,
  type FableChapter,
} from "@/lib/fables/types";
import { UNTITLED_CHAPTER, composeBody, toPlainText } from "@/lib/fables/content";
import { detectCrisis } from "@/lib/shared/crisis";
import { CrisisWarningDialog } from "@/components/moderation/CrisisWarningDialog";
import { useCommunityGate } from "@/components/moderation/use-community-gate";

/** Longueur maximale de la question aux lecteurs (comme le mobile). */
const READER_QUESTION_MAX = 140;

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
    theme: FableTheme | null;
    emotion: EmotionKey | null;
    reader_question: string;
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
  const anonymityLocked = Boolean(initialFable?.is_published || initialFable?.published_at);
  
  const [state, setState] = useState<EditorState>({
    step: 1,
    fable: {
      title: initialFable?.title || "",
      category: (initialFable?.category as FableCategory) || "other",
      is_anonymous: initialFable?.is_anonymous ?? false,
      cover_image: initialFable?.cover_image ?? undefined,
      excerpt: initialFable?.excerpt,
      theme: initialFable?.theme ?? null,
      emotion: initialFable?.emotion ?? null,
      reader_question: initialFable?.reader_question ?? "",
    },
    chapters: initialChapters && initialChapters.length > 0
      ? initialChapters.map(c => ({
          id: c.id,
          title: c.title,
          content: toPlainText(c.content),
        }))
      : initialFable?.body?.trim()
        // Fable écrite sur le mobile : un seul texte, sans chapitre. On
        // l'ouvre comme un chapitre sans titre (exclu du corps recomposé).
        ? [{ id: "temp-1", title: UNTITLED_CHAPTER, content: initialFable.body }]
        : [{ id: "temp-1", title: "Chapitre 1", content: "" }],
    errors: {},
  });
  
  const [saving, setSaving] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [crisisOpen, setCrisisOpen] = useState(false);
  const { ensureRulesAccepted, resetRules, rulesDialog } = useCommunityGate();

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

  // Sauvegarde : charte (toute création), avertissement de détresse
  // (publication), puis écriture.
  const handleSave = async (publish: boolean, crisisAcknowledged = false) => {
    if (!validateStep1() || !validateStep2()) {
      setState(s => ({ ...s, step: 1 }));
      return;
    }

    if (!initialFable && !(await ensureRulesAccepted())) return;

    if (publish && !crisisAcknowledged) {
      const text = [
        state.fable.title,
        state.fable.reader_question,
        ...state.chapters.map(c => `${c.title}\n${c.content}`),
      ].join("\n");
      if (detectCrisis(text)) {
        setCrisisOpen(true);
        return;
      }
    }
    
    setSaving(true);
    
    try {
      const question = state.fable.reader_question.trim();
      const fableData = {
        ...state.fable,
        reader_question: question || null,
        // Toujours renseigné : c'est le texte que lit le mobile.
        body: composeBody(state.chapters.map((c, order) => ({ ...c, order }))),
        is_published: publish,
        published_at: publish
          ? initialFable?.published_at ?? new Date().toISOString()
          : undefined,
      };
      
      if (initialFable) {
        // Mode édition
        const updatedFable = await updateFable(initialFable.id, fableData);
        if (!updatedFable) {
          throw new Error("La mise à jour de la fable a échoué");
        }
        
        // Mettre à jour les chapitres
        for (const chapter of state.chapters) {
          if (chapter.id.startsWith("temp-")) {
            const created = await createChapter({
              fable_id: initialFable.id,
              title: chapter.title,
              content: chapter.content,
              order: state.chapters.indexOf(chapter),
            });
            if (!created) throw new Error("La création d'un chapitre a échoué");
          } else {
            const updated = await updateChapter(chapter.id, {
              title: chapter.title,
              content: chapter.content,
              order: state.chapters.indexOf(chapter),
            });
            if (!updated) throw new Error("La mise à jour d'un chapitre a échoué");
          }
        }
        
        // Supprimer les chapitres retirés
        const currentIds = state.chapters.map(c => c.id);
        const removedChapters = initialChapters?.filter(c => !currentIds.includes(c.id)) || [];
        for (const chapter of removedChapters) {
          const deleted = await deleteChapter(chapter.id);
          if (!deleted) throw new Error("La suppression d'un chapitre a échoué");
        }

        onSave?.(updatedFable);
      } else {
        // Création
        const newFable = await createFable(fableData, state.chapters);
        if (!newFable) {
          throw new Error("La création de la fable a échoué");
        }
        onSave?.(newFable);
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      // Le store traduit les refus des garde-fous (charte, termes refusés).
      const storeError = useFablesStore.getState().error;
      // La charte sera revérifiée au prochain essai (refus P0010 possible).
      resetRules();
      setState(s => ({ ...s, errors: { save: storeError || "Erreur lors de la sauvegarde" } }));
    } finally {
      setSaving(false);
    }
  };

  const stepTransition = { x: spatialDefault, opacity: effectsDefault };
  const category = FABLE_CATEGORIES.find(c => c.value === state.fable.category);

  return (
    <div className="mx-auto max-w-3xl">
      {/* Étapes */}
      <nav className="mb-8" aria-label="Étapes de l'éditeur">
        <ol className="flex items-center justify-between gap-2">
          {[1, 2, 3].map((step) => {
            const current = state.step === step;
            const done = state.step > step;
            return (
              <li key={step}>
                <motion.button
                  type="button"
                  onClick={() => goToStep(step as 1 | 2 | 3)}
                  aria-current={current ? "step" : undefined}
                  className="state-layer flex items-center gap-2 rounded-full py-1 pl-1 pr-1 sm:pr-4"
                  whileTap={{ scale: 0.96 }}
                  transition={spatialFast}
                >
                  <motion.span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center type-label-l transition-colors",
                      current
                        ? "bg-m3-primary text-m3-on-primary"
                        : done
                          ? "bg-m3-success-container text-m3-on-success-container"
                          : "bg-m3-surface-container-highest text-m3-on-surface-variant"
                    )}
                    initial={false}
                    animate={{ borderRadius: current ? 14 : 20 }}
                    transition={spatialFast}
                  >
                    {done ? <Check className="h-5 w-5" aria-hidden="true" /> : step}
                  </motion.span>
                  <span className={cn(
                    "hidden type-label-l sm:inline",
                    current ? "text-m3-on-surface" : "text-m3-on-surface-variant"
                  )}>
                    {step === 1 && "Informations"}
                    {step === 2 && "Contenu"}
                    {step === 3 && "Prévisualisation"}
                  </span>
                  {done && <span className="sr-only">(terminée)</span>}
                </motion.button>
              </li>
            );
          })}
        </ol>
        
        {/* Barre de progression */}
        <div
          className="mt-4 h-1 overflow-hidden rounded-full bg-m3-secondary-container"
          role="progressbar"
          aria-label="Progression"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={state.step}
        >
          <motion.div
            className="h-full rounded-full bg-m3-primary"
            initial={{ width: "0%" }}
            animate={{ width: `${((state.step - 1) / 2) * 100}%` }}
            transition={spatialDefault}
          />
        </div>
      </nav>

      {/* Contenu des étapes */}
      <AnimatePresence mode="wait">
        {/* Étape 1 : Informations */}
        {state.step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={stepTransition}
            className="space-y-6"
          >
            <div className="space-y-7 rounded-[28px] bg-m3-surface-container-low p-6 sm:p-8">
              <h2 className="type-headline-s text-m3-on-surface">
                Informations générales
              </h2>
              
              {/* Titre */}
              <div className="space-y-2">
                <Label htmlFor="fable-title-input">
                  Titre de la fable <span aria-hidden="true">*</span>
                </Label>
                <Input
                  id="fable-title-input"
                  type="text"
                  value={state.fable.title}
                  onChange={(e) => setState(s => ({
                    ...s,
                    fable: { ...s.fable, title: e.target.value },
                    errors: { ...s.errors, title: "" },
                  }))}
                  placeholder="Il était une fois..."
                  required
                  error={!!state.errors.title}
                  aria-describedby={state.errors.title ? "fable-title-error" : undefined}
                />
                {state.errors.title && (
                  <p id="fable-title-error" role="alert" className="flex items-center gap-1.5 type-body-s text-m3-error">
                    <AlertCircle className="h-4 w-4" aria-hidden="true" />
                    {state.errors.title}
                  </p>
                )}
              </div>

              {/* Catégorie */}
              <fieldset>
                <legend className="mb-3 type-label-l text-m3-on-surface-variant">
                  Catégorie
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {FABLE_CATEGORIES.map((cat) => (
                    <OptionTile
                      key={cat.value}
                      selected={state.fable.category === cat.value}
                      onClick={() => setState(s => ({
                        ...s,
                        fable: { ...s.fable, category: cat.value },
                      }))}
                    >
                      <span className="text-lg" aria-hidden="true">{cat.emoji}</span>
                      <span>{cat.label}</span>
                    </OptionTile>
                  ))}
                </div>
              </fieldset>

              {/* Thème (commun avec le mobile) */}
              <fieldset>
                <legend className="mb-3 type-label-l text-m3-on-surface-variant">
                  Thème <span className="opacity-70">(optionnel)</span>
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {FABLE_THEMES.map((t) => (
                    <OptionTile
                      key={t.key}
                      selected={state.fable.theme === t.key}
                      onClick={() => setState(s => ({
                        ...s,
                        fable: { ...s.fable, theme: s.fable.theme === t.key ? null : t.key },
                      }))}
                    >
                      <span className="text-lg" aria-hidden="true">{t.emoji}</span>
                      <span>{t.label}</span>
                    </OptionTile>
                  ))}
                </div>
              </fieldset>

              {/* Émotion */}
              <fieldset>
                <legend className="mb-3 type-label-l text-m3-on-surface-variant">
                  Émotion <span className="opacity-70">(optionnel)</span>
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {EMOTIONS.map((e) => (
                    <OptionTile
                      key={e.key}
                      selected={state.fable.emotion === e.key}
                      onClick={() => setState(s => ({
                        ...s,
                        fable: { ...s.fable, emotion: s.fable.emotion === e.key ? null : e.key },
                      }))}
                    >
                      <span className="text-lg" aria-hidden="true">{e.emoji}</span>
                      <span>{e.label}</span>
                    </OptionTile>
                  ))}
                </div>
              </fieldset>

              {/* Anonymat */}
              <fieldset disabled={anonymityLocked}>
                <legend className="mb-3 type-label-l text-m3-on-surface-variant">
                  Auteur
                </legend>
                <div className="flex gap-2">
                  <OptionTile
                    className="flex-1 justify-center"
                    selected={!state.fable.is_anonymous}
                    onClick={() => setState(s => ({
                      ...s,
                      fable: { ...s.fable, is_anonymous: false },
                    }))}
                  >
                    <User className="h-5 w-5" aria-hidden="true" />
                    <span>Auteur visible</span>
                  </OptionTile>
                  <OptionTile
                    className="flex-1 justify-center"
                    selected={state.fable.is_anonymous}
                    onClick={() => setState(s => ({
                      ...s,
                      fable: { ...s.fable, is_anonymous: true },
                    }))}
                  >
                    <UserX className="h-5 w-5" aria-hidden="true" />
                    <span>Anonyme</span>
                  </OptionTile>
                </div>
                <p className="mt-2 type-body-s text-m3-on-surface-variant">
                  Le choix est définitif après publication. Une fable anonyme s’affiche sans couverture.
                </p>
              </fieldset>

              {/* Image de couverture */}
              <div className="space-y-3">
                <p className="type-label-l text-m3-on-surface-variant">
                  Image de couverture <span className="opacity-70">(optionnel)</span>
                </p>
                <ImageUpload
                  value={state.fable.cover_image}
                  onChange={(url) => setState(s => ({
                    ...s,
                    fable: { ...s.fable, cover_image: url },
                  }))}
                />
              </div>

              {/* Question aux lecteurs */}
              <div className="space-y-2">
                <Label htmlFor="fable-question-input">
                  Une question pour vos lecteurs <span className="opacity-70">(optionnel)</span>
                </Label>
                <Input
                  id="fable-question-input"
                  type="text"
                  value={state.fable.reader_question}
                  maxLength={READER_QUESTION_MAX}
                  onChange={(e) => setState(s => ({
                    ...s,
                    fable: { ...s.fable, reader_question: e.target.value },
                  }))}
                  placeholder="Et vous, qu'auriez-vous fait ?"
                  aria-describedby="fable-question-help"
                />
                <p id="fable-question-help" className="type-body-s text-m3-on-surface-variant">
                  Les lecteurs pourront y répondre sous votre fable.
                </p>
              </div>

              {/* Extrait */}
              <div className="space-y-2">
                <Label htmlFor="fable-excerpt-input">
                  Extrait personnalisé <span className="opacity-70">(optionnel)</span>
                </Label>
                <Textarea
                  id="fable-excerpt-input"
                  value={state.fable.excerpt || ""}
                  onChange={(e) => setState(s => ({
                    ...s,
                    fable: { ...s.fable, excerpt: e.target.value },
                  }))}
                  placeholder="Un court extrait qui donnera envie de lire..."
                  rows={3}
                  className="min-h-[96px]"
                  aria-describedby="fable-excerpt-help"
                />
                <p id="fable-excerpt-help" className="type-body-s text-m3-on-surface-variant">
                  Si laissé vide, le début du premier chapitre sera utilisé.
                </p>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between gap-3">
              <Button type="button" variant="ghost" onClick={onCancel}>
                Annuler
              </Button>
              <Button type="button" size="lg" onClick={() => goToStep(2)}>
                Continuer
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* Étape 2 : Contenu */}
        {state.step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={stepTransition}
            className="space-y-6"
          >
            <div className="rounded-[28px] bg-m3-surface-container-low p-4 sm:p-6">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 px-2 pt-2 sm:px-0 sm:pt-0">
                <h2 className="type-headline-s text-m3-on-surface">
                  Chapitres
                </h2>
                <Button type="button" variant="secondary" onClick={addChapter}>
                  <Plus aria-hidden="true" />
                  Ajouter un chapitre
                </Button>
              </div>

              {state.errors.content && (
                <div
                  role="alert"
                  className="mb-4 flex items-center gap-2 rounded-[20px] bg-m3-error-container px-4 py-3 type-body-m text-m3-on-error-container"
                >
                  <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {state.errors.content}
                </div>
              )}

              <Reorder.Group
                axis="y"
                values={state.chapters}
                onReorder={reorderChapters}
                className="space-y-3"
              >
                {state.chapters.map((chapter, index) => (
                  <Reorder.Item
                    key={chapter.id}
                    value={chapter}
                    className="overflow-hidden rounded-[24px] bg-m3-surface-container-lowest text-m3-on-surface transition-shadow focus-within:shadow-[inset_0_0_0_2px_rgb(var(--m3-primary))]"
                    whileDrag={{ scale: 1.02 }}
                  >
                    <div className="flex items-center gap-2 border-b border-m3-outline-variant py-2 pl-3 pr-2">
                      <GripVertical
                        className="h-5 w-5 shrink-0 cursor-grab text-m3-on-surface-variant active:cursor-grabbing"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={chapter.title}
                        onChange={(e) => updateChapterLocal(chapter.id, { title: e.target.value })}
                        className="h-10 min-w-0 flex-1 bg-transparent type-title-m text-m3-on-surface placeholder:text-m3-on-surface-variant/70 focus:outline-none"
                        placeholder={`Chapitre ${index + 1}`}
                        aria-label={`Titre du chapitre ${index + 1}`}
                      />
                      {state.chapters.length > 1 && (
                        <IconButton
                          label={`Supprimer le chapitre ${index + 1}`}
                          onClick={() => removeChapter(chapter.id)}
                          className="hover:text-m3-error"
                        >
                          <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
                        </IconButton>
                      )}
                    </div>
                    <textarea
                      value={chapter.content}
                      onChange={(e) => updateChapterLocal(chapter.id, { content: e.target.value })}
                      placeholder="Il était une fois, dans un royaume lointain..."
                      aria-label={`Contenu du chapitre ${index + 1}`}
                      rows={8}
                      className="w-full resize-none bg-transparent px-4 py-3 font-serif text-[1.0625rem] leading-relaxed text-m3-on-surface placeholder:text-m3-on-surface-variant/70 focus:outline-none"
                    />
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            </div>

            {/* Navigation */}
            <div className="flex justify-between gap-3">
              <Button type="button" variant="ghost" onClick={() => goToStep(1)}>
                <ArrowLeft aria-hidden="true" />
                Retour
              </Button>
              <Button type="button" size="lg" onClick={() => goToStep(3)}>
                Prévisualiser
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* Étape 3 : Prévisualisation */}
        {state.step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={stepTransition}
            className="space-y-6"
          >
            {/* Bascule prévisualisation */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="type-headline-s text-m3-on-surface">
                Prévisualisation
              </h2>
              <Button
                type="button"
                variant={isPreview ? "secondary" : "outline"}
                onClick={() => setIsPreview(!isPreview)}
                aria-pressed={isPreview}
              >
                {isPreview ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                {isPreview ? "Masquer" : "Aperçu lecteur"}
              </Button>
            </div>

            {/* Contenu prévisualisé */}
            <div className="rounded-[28px] bg-m3-surface-container-lowest p-6 text-m3-on-surface sm:p-10">
              {state.fable.cover_image && (
                <img
                  src={state.fable.cover_image}
                  alt="Couverture"
                  className="mb-6 h-48 w-full rounded-[20px] object-cover sm:h-64"
                />
              )}

              <div className="mb-4">
                <span className="inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-m3-secondary-container px-3 type-label-m text-m3-on-secondary-container">
                  <span aria-hidden="true">{category?.emoji}</span>
                  {category?.label}
                </span>
              </div>

              <h1 className="mb-4 type-display-m text-m3-on-surface">
                {state.fable.title || "Sans titre"}
              </h1>

              <p className="mb-8 type-body-l text-m3-on-surface-variant">
                par {state.fable.is_anonymous ? "Anonyme" : "Vous"}
              </p>

              <div className="max-w-none">
                {state.chapters.map((chapter) => (
                  <div key={chapter.id} className="mb-8">
                    {state.chapters.length > 1 && chapter.title !== UNTITLED_CHAPTER && (
                      <h2 className="mb-4 type-headline-s text-m3-on-surface">
                        {chapter.title}
                      </h2>
                    )}
                    <div className="whitespace-pre-wrap font-serif text-[1.1875rem] leading-[1.8] text-m3-on-surface">
                      {chapter.content || <span className="italic text-m3-on-surface-variant">Contenu vide</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Erreur de sauvegarde */}
            {state.errors.save && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-[20px] bg-m3-error-container px-5 py-4 type-body-m text-m3-on-error-container"
              >
                <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                {state.errors.save}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row">
              <Button type="button" variant="ghost" onClick={() => goToStep(2)}>
                <ArrowLeft aria-hidden="true" />
                Retour
              </Button>
              
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => handleSave(false)}
                  disabled={saving}
                >
                  <Save aria-hidden="true" />
                  Enregistrer en brouillon
                </Button>
                <Button
                  type="button"
                  size="lg"
                  onClick={() => handleSave(true)}
                  disabled={saving}
                  aria-busy={saving || undefined}
                >
                  {saving ? (
                    <Loader2 className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Send aria-hidden="true" />
                  )}
                  Publier
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {rulesDialog}
      <CrisisWarningDialog
        open={crisisOpen}
        onBack={() => setCrisisOpen(false)}
        onContinue={() => {
          setCrisisOpen(false);
          void handleSave(true, true);
        }}
      />
    </div>
  );
}

/** Option sélectionnable (catégorie, anonymat) : coin 16 → 24 px une fois choisie. */
function OptionTile({
  selected,
  onClick,
  className,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      whileTap={{ scale: 0.97 }}
      animate={{ borderRadius: selected ? 24 : 16 }}
      transition={spatialFast}
      className={cn(
        "state-layer flex min-h-14 items-center gap-2 border px-4 py-3 type-label-l transition-colors",
        selected
          ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
          : "border-m3-outline-variant bg-m3-surface-container-lowest text-m3-on-surface-variant",
        className
      )}
    >
      {children}
    </motion.button>
  );
}
