"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  ArrowLeft, 
  Heart, 
  Bookmark, 
  Share2, 
  Clock, 
  Eye,
  ChevronLeft,
  ChevronRight,
  List,
  X,
  Flag,
  BookX,
  UserX,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/m3/ui/button";
import { IconButton, ShapeBadge, Skeleton, enterUp, spatialDefault, spatialFast, effectsDefault } from "@/components/m3";
import { FableModal, ReportFormBody } from "./fable-ui";
import { BlockAuthorDialog, FableAnswers } from "./FableAnswers";
import { createClient } from "@/lib/supabase/client";
import { toPlainText } from "@/lib/fables/content";
import { findEmotion, findTheme } from "@/lib/shared/emotions";
import { blockAuthorOf, communityErrorMessage } from "@/lib/shared/moderation";
import { useFablesData, useFablesActions } from "@/lib/stores/fables";
import { FABLE_CATEGORIES } from "@/lib/fables/types";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";

interface FableReaderProps {
  slug: string;
}

export function FableReader({ slug }: FableReaderProps) {
  const { currentFable, chapters, loading, error } = useFablesData();
  const { 
    fetchFableBySlug, 
    fetchFableViewerState,
    likeFable, 
    unlikeFable, 
    saveFable, 
    unsaveFable,
    reportFable,
    forgetBlockedFable,
  } = useFablesActions();
  const router = useRouter();
  
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [showChapterList, setShowChapterList] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [authorName, setAuthorName] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<"like" | "save" | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [isAuthor, setIsAuthor] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  
  const contentRef = useRef<HTMLDivElement>(null);

  // Charger la fable
  useEffect(() => {
    fetchFableBySlug(slug);
  }, [slug, fetchFableBySlug]);

  // État réel du « J'aime », du favori et de l'auteur pour la fable affichée
  useEffect(() => {
    // Ignorer une fable encore en mémoire d'une navigation précédente
    if (!currentFable || currentFable.slug !== slug) return;
    let cancelled = false;
    setIsLiked(false);
    setIsSaved(false);
    setAuthorName(null);
    setIsAuthor(false);
    fetchFableViewerState(currentFable)
      .then((viewer) => {
        if (cancelled) return;
        setIsLiked(viewer.isLiked);
        setIsSaved(viewer.isSaved);
        setAuthorName(viewer.authorName);
        setIsAuthor(viewer.isAuthor);
      })
      .catch((err) => console.error("Erreur lors du chargement de la fable:", err));
    return () => {
      cancelled = true;
    };
  }, [currentFable, slug, fetchFableViewerState]);

  useEscapeKey(showChapterList, () => setShowChapterList(false));

  // Calculer la progression de lecture
  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return;
      
      const element = contentRef.current;
      const scrollTop = window.scrollY - element.offsetTop;
      const scrollHeight = element.scrollHeight - window.innerHeight;
      const progress = Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100));
      
      setReadingProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Navigation chapitres
  const goToChapter = useCallback((index: number) => {
    setCurrentChapterIndex(index);
    setShowChapterList(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const goToPrevChapter = () => {
    if (currentChapterIndex > 0) {
      goToChapter(currentChapterIndex - 1);
    }
  };

  const goToNextChapter = () => {
    if (currentChapterIndex < chapters.length - 1) {
      goToChapter(currentChapterIndex + 1);
    }
  };

  // Actions
  const handleLike = async () => {
    if (!currentFable || pendingAction) return;
    
    const wasLiked = isLiked;
    setIsLiked(!wasLiked);
    setPendingAction("like");
    const ok = wasLiked
      ? await unlikeFable(currentFable.id)
      : await likeFable(currentFable.id);
    if (!ok) setIsLiked(wasLiked);
    setPendingAction(null);
  };

  const handleSave = async () => {
    if (!currentFable || pendingAction) return;
    
    const wasSaved = isSaved;
    setIsSaved(!wasSaved);
    setPendingAction("save");
    const ok = wasSaved
      ? await unsaveFable(currentFable.id)
      : await saveFable(currentFable.id);
    if (!ok) setIsSaved(wasSaved);
    setPendingAction(null);
  };

  const handleShare = async () => {
    if (!currentFable) return;
    
    const url = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentFable.title,
          text: currentFable.excerpt || "Découvrez cette fable sur Kaika",
          url,
        });
      } catch {
        // Annulé
      }
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  const handleBlock = async () => {
    if (!currentFable) return;
    try {
      await blockAuthorOf(createClient(), "fable", currentFable.id);
      forgetBlockedFable(currentFable.id, currentFable.is_anonymous ? null : currentFable.author_id);
      setShowBlockDialog(false);
      toast.success(currentFable.is_anonymous ? "Fable masquée." : "Cette personne est bloquée.");
      router.push("/fables");
    } catch (err) {
      toast.error(communityErrorMessage(err) ?? "Impossible de bloquer cette personne.");
      setShowBlockDialog(false);
    }
  };

  if (loading && (!currentFable || currentFable.slug !== slug)) {
    return <FableReaderSkeleton />;
  }

  if (error || !currentFable) {
    return (
      <motion.div className="py-16 text-center" {...enterUp(0.05)}>
        <motion.div className="mx-auto mb-6 w-fit" initial="rest" animate="rest" whileHover="hover">
          <ShapeBadge shape="cookie9" tone="tertiary" className="h-20 w-20">
            <BookX className="h-8 w-8" aria-hidden="true" />
          </ShapeBadge>
        </motion.div>
        <h2 className="mb-2 type-headline-m text-m3-on-surface">
          Fable introuvable
        </h2>
        <p className="mb-6 type-body-l text-m3-on-surface-variant">
          Cette fable n&apos;existe pas ou a été supprimée.
        </p>
        <Button asChild>
          <Link href="/fables">
            <ArrowLeft aria-hidden="true" />
            Retour aux fables
          </Link>
        </Button>
      </motion.div>
    );
  }

  const currentChapter = chapters[currentChapterIndex];
  const category = FABLE_CATEGORIES.find(c => c.value === currentFable.category);
  const theme = findTheme(currentFable.theme);
  const emotion = findEmotion(currentFable.emotion);
  // Les fables du mobile n'ont pas de chapitre : on lit alors `body`.
  const readingText = currentChapter ? toPlainText(currentChapter.content) : currentFable.body ?? "";

  return (
    <div className="relative min-h-screen">
      {/* Barre de progression de lecture */}
      <div
        className="fixed left-0 right-0 top-0 z-50 h-1 bg-m3-secondary-container"
        role="progressbar"
        aria-label="Progression de lecture"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(readingProgress)}
      >
        <motion.div
          className="h-full rounded-r-full bg-m3-primary"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* En-tête collant */}
      <header className="sticky top-0 z-40 -mx-4 bg-m3-surface/95 px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2">
          <Link
            href="/fables"
            className="state-layer inline-flex h-10 items-center gap-2 rounded-full pl-2 pr-2 type-label-l text-m3-on-surface-variant sm:pr-4"
            aria-label="Retour aux fables"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline" aria-hidden="true">Retour</span>
          </Link>

          <div className="flex items-center gap-1">
            {chapters.length > 1 && (
              <button
                type="button"
                onClick={() => setShowChapterList(true)}
                aria-label={`Chapitres (${currentChapterIndex + 1} sur ${chapters.length})`}
                aria-haspopup="dialog"
                className="state-layer mr-1 inline-flex h-10 items-center gap-2 rounded-full bg-m3-secondary-container px-4 type-label-l text-m3-on-secondary-container"
              >
                <List className="h-[18px] w-[18px]" aria-hidden="true" />
                <span className="hidden tabular-nums sm:inline">
                  {currentChapterIndex + 1}/{chapters.length}
                </span>
              </button>
            )}

            <ToggleIconButton
              active={isLiked}
              onClick={handleLike}
              label={isLiked ? "Retirer le j'aime" : "J'aime"}
              activeClass="bg-m3-tertiary-container text-m3-on-tertiary-container"
            >
              <Heart className={cn("h-5 w-5", isLiked && "fill-current")} aria-hidden="true" />
            </ToggleIconButton>

            <ToggleIconButton
              active={isSaved}
              onClick={handleSave}
              label={isSaved ? "Retirer des favoris" : "Ajouter aux favoris"}
              activeClass="bg-m3-secondary-container text-m3-on-secondary-container"
            >
              <Bookmark className={cn("h-5 w-5", isSaved && "fill-current")} aria-hidden="true" />
            </ToggleIconButton>

            <IconButton label="Partager" onClick={handleShare}>
              <Share2 className="h-5 w-5" aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <article ref={contentRef} className="py-8" aria-labelledby="fable-title">
        {/* En-tête de la fable */}
        <header className="mb-12 text-center">
          {currentFable.cover_image && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ scale: spatialDefault, opacity: effectsDefault }}
              className="relative -mx-4 mb-8 h-64 overflow-hidden sm:mx-0 sm:h-80 sm:rounded-[28px]"
            >
              <img
                src={currentFable.cover_image}
                alt={currentFable.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" aria-hidden="true" />
            </motion.div>
          )}

          <motion.div {...enterUp(0.1, 16)}>
            <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
              {(category && (category.value !== "other" || (!theme && !emotion))) && (
                <span className="inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-m3-secondary-container px-3 type-label-m text-m3-on-secondary-container">
                  <span aria-hidden="true">{category.emoji}</span>
                  <span>{category.label}</span>
                </span>
              )}
              {theme && (
                <span className="inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-m3-tertiary-container px-3 type-label-m text-m3-on-tertiary-container">
                  <span aria-hidden="true">{theme.emoji}</span>
                  <span>{theme.label}</span>
                </span>
              )}
              {emotion && (
                <span className="inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-m3-surface-container-high px-3 type-label-m text-m3-on-surface-variant">
                  <span aria-hidden="true">{emotion.emoji}</span>
                  <span>{emotion.label}</span>
                </span>
              )}
            </div>

            <h1 id="fable-title" className="mb-4 type-display-m text-m3-on-surface">
              {currentFable.title}
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-4 type-label-l text-m3-on-surface-variant">
              <span className="flex items-center gap-1.5">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-m3-tertiary-container type-label-m text-m3-on-tertiary-container"
                  aria-hidden="true"
                >
                  {currentFable.is_anonymous
                    ? "?"
                    : (authorName ?? "").trim().charAt(0).toUpperCase() || "?"}
                </span>
                {currentFable.is_anonymous ? "Anonyme" : authorName ?? "Auteur"}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {currentFable.reading_time} min
              </span>
              <span className="flex items-center gap-1">
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Vues :</span>
                {currentFable.views_count}
              </span>
            </div>
          </motion.div>
        </header>

        {/* Contenu du chapitre */}
        <motion.div
          key={currentChapterIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ y: spatialDefault, opacity: effectsDefault }}
          className="mx-auto max-w-2xl rounded-[28px] bg-m3-surface-container-lowest px-6 py-8 sm:px-10 sm:py-12"
        >
          {chapters.length > 1 && currentChapter && (
            <h2 className="mb-6 text-center type-headline-s text-m3-on-surface">
              {currentChapter.title}
            </h2>
          )}

          <div className="max-w-none font-serif text-[1.1875rem] leading-[1.8] text-m3-on-surface">
            {readingText.split("\n").map((paragraph, i) => (
              <p key={i} className="mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        </motion.div>

        {/* Navigation chapitres */}
        {chapters.length > 1 && (
          <nav
            className="mx-auto mt-10 flex max-w-2xl items-center justify-between gap-3"
            aria-label="Navigation entre chapitres"
          >
            <Button
              type="button"
              variant="outline"
              onClick={goToPrevChapter}
              disabled={currentChapterIndex === 0}
              aria-label="Chapitre précédent"
            >
              <ChevronLeft aria-hidden="true" />
              <span className="hidden sm:inline" aria-hidden="true">Chapitre précédent</span>
            </Button>

            <span className="type-label-l tabular-nums text-m3-on-surface-variant">
              {currentChapterIndex + 1} / {chapters.length}
            </span>

            <Button
              type="button"
              onClick={goToNextChapter}
              disabled={currentChapterIndex === chapters.length - 1}
              aria-label="Chapitre suivant"
            >
              <span className="hidden sm:inline" aria-hidden="true">Chapitre suivant</span>
              <ChevronRight aria-hidden="true" />
            </Button>
          </nav>
        )}

        {/* Actions de fin */}
        <div className="mx-auto mt-12 max-w-2xl rounded-[28px] bg-m3-surface-container-low px-6 py-8 text-center">
          <p className="mb-6 type-title-m text-m3-on-surface">
            Vous avez aimé cette fable ?
          </p>
          
          <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              size="lg"
              variant={isLiked ? "peach" : "outline"}
              onClick={handleLike}
              aria-pressed={isLiked}
            >
              <Heart className={cn(isLiked && "fill-current")} aria-hidden="true" />
              {isLiked ? "Aimé" : "Aimer"}
            </Button>
            
            <Button
              type="button"
              size="lg"
              variant={isSaved ? "secondary" : "outline"}
              onClick={handleSave}
              aria-pressed={isSaved}
            >
              <Bookmark className={cn(isSaved && "fill-current")} aria-hidden="true" />
              {isSaved ? "Enregistré" : "Enregistrer"}
            </Button>
          </div>

          {!isAuthor && (
            <div className="flex flex-wrap items-center justify-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowReportModal(true)}
                className="hover:text-m3-error"
              >
                <Flag aria-hidden="true" />
                Signaler un problème
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowBlockDialog(true)}
                className="hover:text-m3-error"
              >
                <UserX aria-hidden="true" />
                {currentFable.is_anonymous ? "Masquer la fable" : "Bloquer l’auteur"}
              </Button>
            </div>
          )}
        </div>

        {currentFable.reader_question?.trim() && (
          <FableAnswers
            key={currentFable.id}
            fableId={currentFable.id}
            question={currentFable.reader_question.trim()}
            isAuthor={isAuthor}
          />
        )}
      </article>

      {/* Tiroir liste des chapitres */}
      <AnimatePresence>
        {showChapterList && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={effectsDefault}
              className="fixed inset-0 z-50 bg-black/40"
              onClick={() => setShowChapterList(false)}
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="fable-chapters-title"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={spatialDefault}
              className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-sm flex-col rounded-l-[28px] bg-m3-surface-container-low text-m3-on-surface elev-3"
            >
              <div className="flex items-center justify-between px-6 pb-2 pt-6">
                <h3 id="fable-chapters-title" className="type-title-l text-m3-on-surface">
                  Chapitres
                </h3>
                <IconButton label="Fermer" onClick={() => setShowChapterList(false)}>
                  <X className="h-5 w-5" aria-hidden="true" />
                </IconButton>
              </div>

              <div className="flex-1 space-y-1 overflow-y-auto px-3 pb-6 pt-2">
                {chapters.map((chapter, index) => {
                  const active = index === currentChapterIndex;
                  return (
                    <button
                      type="button"
                      key={chapter.id}
                      onClick={() => goToChapter(index)}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "state-layer flex min-h-14 w-full items-center gap-3 rounded-full px-4 py-3 text-left type-label-l transition-colors",
                        active
                          ? "bg-m3-secondary-container text-m3-on-secondary-container"
                          : "text-m3-on-surface-variant"
                      )}
                    >
                      <span className="w-6 shrink-0 text-center tabular-nums opacity-70">{index + 1}</span>
                      <span>{chapter.title}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBlockDialog && (
          <BlockAuthorDialog
            labelledBy="block-fable-author-title"
            hideOnly={currentFable.is_anonymous}
            onCancel={() => setShowBlockDialog(false)}
            onConfirm={handleBlock}
          />
        )}
      </AnimatePresence>

      {/* Modal signalement */}
      <AnimatePresence>
        {showReportModal && currentFable && (
          <ReportModal
            fableId={currentFable.id}
            onClose={() => setShowReportModal(false)}
            onReport={reportFable}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/** Bouton icône bascule (j'aime / favori) : le coin se resserre une fois actif. */
function ToggleIconButton({
  active,
  onClick,
  label,
  activeClass,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  activeClass: string;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.85 }}
      animate={{ borderRadius: active ? 14 : 20 }}
      transition={spatialFast}
      className={cn(
        "state-layer flex h-10 w-10 items-center justify-center",
        active ? activeClass : "text-m3-on-surface-variant"
      )}
    >
      {children}
    </motion.button>
  );
}

// Modal de signalement
function ReportModal({
  fableId,
  onClose,
  onReport,
}: {
  fableId: string;
  onClose: () => void;
  onReport: (id: string, reason: string, details?: string) => Promise<boolean>;
}) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!reason) return;
    
    setSubmitting(true);
    const success = await onReport(fableId, reason, details);
    setSubmitting(false);
    
    if (success) {
      setSubmitted(true);
      setTimeout(onClose, 2000);
    }
  };

  return (
    <FableModal onClose={onClose} labelledBy="fable-report-title">
      <ReportFormBody
        idPrefix="fable-report"
        title="Signaler cette fable"
        successText="Notre équipe examinera ce contenu rapidement."
        reason={reason}
        setReason={setReason}
        details={details}
        setDetails={setDetails}
        submitting={submitting}
        submitted={submitted}
        onSubmit={handleSubmit}
        onClose={onClose}
      />
    </FableModal>
  );
}

// Squelette de chargement
function FableReaderSkeleton() {
  return (
    <div className="py-8" role="status" aria-label="Chargement de la fable">
      <Skeleton className="mb-8 h-64 rounded-[28px]" />
      <div className="mb-12 flex flex-col items-center">
        <Skeleton className="mb-4 h-8 w-24 rounded-[10px]" />
        <Skeleton className="mb-4 h-12 w-64 rounded-[16px]" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="mx-auto max-w-2xl space-y-4 rounded-[28px] bg-m3-surface-container-lowest px-6 py-8 sm:px-10">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </div>
  );
}
