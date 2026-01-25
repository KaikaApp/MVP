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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useFablesData, useFablesActions } from "@/lib/stores/fables";
import { FABLE_CATEGORIES } from "@/lib/fables/types";
import type { Fable, FableChapter } from "@/lib/fables/types";

interface FableReaderProps {
  slug: string;
}

export function FableReader({ slug }: FableReaderProps) {
  const { currentFable, chapters, loading, error } = useFablesData();
  const { 
    fetchFableBySlug, 
    likeFable, 
    unlikeFable, 
    saveFable, 
    unsaveFable,
    reportFable,
  } = useFablesActions();
  
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [showChapterList, setShowChapterList] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  
  const contentRef = useRef<HTMLDivElement>(null);

  // Charger la fable
  useEffect(() => {
    fetchFableBySlug(slug);
  }, [slug, fetchFableBySlug]);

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
    if (!currentFable) return;
    
    setIsLiked(!isLiked);
    if (isLiked) {
      await unlikeFable(currentFable.id);
    } else {
      await likeFable(currentFable.id);
    }
  };

  const handleSave = async () => {
    if (!currentFable) return;
    
    setIsSaved(!isSaved);
    if (isSaved) {
      await unsaveFable(currentFable.id);
    } else {
      await saveFable(currentFable.id);
    }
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

  if (loading) {
    return <FableReaderSkeleton />;
  }

  if (error || !currentFable) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-rose-50 flex items-center justify-center">
          <span className="text-4xl">📚</span>
        </div>
        <h2 className="font-serif text-2xl text-text-primary mb-2">
          Fable introuvable
        </h2>
        <p className="text-text-muted mb-6">
          Cette fable n&apos;existe pas ou a été supprimée.
        </p>
        <Link
          href="/fables"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-dusty text-white font-medium shadow-rose hover:shadow-lg transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux fables
        </Link>
      </div>
    );
  }

  const currentChapter = chapters[currentChapterIndex];
  const category = FABLE_CATEGORIES.find(c => c.value === currentFable.category);

  return (
    <div className="relative min-h-screen">
      {/* Barre de progression de lecture */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-cream-100 z-50">
        <motion.div
          className="h-full bg-gradient-to-r from-dusty to-lilas-400"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Header sticky */}
      <header className="sticky top-0 z-40 glass border-b border-cream-200/50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link
            href="/fables"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Retour</span>
          </Link>

          <div className="flex items-center gap-2">
            {chapters.length > 1 && (
              <button
                onClick={() => setShowChapterList(true)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-cream-100 text-text-secondary hover:bg-cream-200 transition-colors text-sm"
              >
                <List className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {currentChapterIndex + 1}/{chapters.length}
                </span>
              </button>
            )}

            <button
              onClick={handleLike}
              className={cn(
                "p-2.5 rounded-full transition-all",
                isLiked 
                  ? "bg-rose-100 text-rose-500" 
                  : "hover:bg-cream-100 text-text-muted hover:text-rose-400"
              )}
            >
              <Heart className={cn("w-5 h-5", isLiked && "fill-current")} />
            </button>

            <button
              onClick={handleSave}
              className={cn(
                "p-2.5 rounded-full transition-all",
                isSaved 
                  ? "bg-gold-200 text-gold-500" 
                  : "hover:bg-cream-100 text-text-muted hover:text-gold-400"
              )}
            >
              <Bookmark className={cn("w-5 h-5", isSaved && "fill-current")} />
            </button>

            <button
              onClick={handleShare}
              className="p-2.5 rounded-full hover:bg-cream-100 text-text-muted hover:text-lilas-500 transition-all"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <article ref={contentRef} className="py-8">
        {/* En-tête de la fable */}
        <header className="mb-12 text-center">
          {currentFable.cover_image && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative h-64 sm:h-80 rounded-2xl overflow-hidden mb-8 -mx-4 sm:mx-0"
            >
              <img
                src={currentFable.cover_image}
                alt={currentFable.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <span className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium mb-4",
              "bg-cream-100 text-text-secondary"
            )}>
              <span>{category?.emoji}</span>
              <span>{category?.label}</span>
            </span>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-text-primary mb-4 leading-tight">
              {currentFable.title}
            </h1>

            <div className="flex items-center justify-center gap-4 text-sm text-text-muted">
              <span className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-dusty-light to-lilas-300 flex items-center justify-center text-white text-xs font-medium">
                  {currentFable.is_anonymous ? "?" : "A"}
                </div>
                {currentFable.is_anonymous ? "Anonyme" : "Auteur"}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {currentFable.reading_time} min
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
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
          className="max-w-2xl mx-auto"
        >
          {chapters.length > 1 && currentChapter && (
            <h2 className="font-serif text-2xl text-text-primary mb-6 text-center">
              {currentChapter.title}
            </h2>
          )}

          <div className="prose prose-lg max-w-none text-text-secondary leading-relaxed">
            {currentChapter?.content.split("\n").map((paragraph, i) => (
              <p key={i} className="mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        </motion.div>

        {/* Navigation chapitres */}
        {chapters.length > 1 && (
          <div className="flex items-center justify-between mt-12 pt-8 border-t border-cream-200">
            <button
              onClick={goToPrevChapter}
              disabled={currentChapterIndex === 0}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 rounded-full transition-all",
                currentChapterIndex === 0
                  ? "opacity-50 cursor-not-allowed text-text-muted"
                  : "bg-cream-100 text-text-secondary hover:bg-cream-200"
              )}
            >
              <ChevronLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Chapitre précédent</span>
            </button>

            <span className="text-sm text-text-muted">
              {currentChapterIndex + 1} / {chapters.length}
            </span>

            <button
              onClick={goToNextChapter}
              disabled={currentChapterIndex === chapters.length - 1}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 rounded-full transition-all",
                currentChapterIndex === chapters.length - 1
                  ? "opacity-50 cursor-not-allowed text-text-muted"
                  : "bg-dusty text-white shadow-rose hover:shadow-lg"
              )}
            >
              <span className="hidden sm:inline">Chapitre suivant</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Actions de fin */}
        <div className="mt-12 pt-8 border-t border-cream-200 text-center">
          <p className="text-text-muted mb-6">
            Vous avez aimé cette fable ?
          </p>
          
          <div className="flex items-center justify-center gap-4 mb-8">
            <button
              onClick={handleLike}
              className={cn(
                "inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all",
                isLiked 
                  ? "bg-rose-100 text-rose-600" 
                  : "bg-cream-100 text-text-secondary hover:bg-rose-50 hover:text-rose-500"
              )}
            >
              <Heart className={cn("w-5 h-5", isLiked && "fill-current")} />
              {isLiked ? "Aimé" : "Aimer"}
            </button>
            
            <button
              onClick={handleSave}
              className={cn(
                "inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all",
                isSaved 
                  ? "bg-gold-200 text-gold-600" 
                  : "bg-cream-100 text-text-secondary hover:bg-gold-100 hover:text-gold-500"
              )}
            >
              <Bookmark className={cn("w-5 h-5", isSaved && "fill-current")} />
              {isSaved ? "Enregistré" : "Enregistrer"}
            </button>
          </div>

          <button
            onClick={() => setShowReportModal(true)}
            className="text-sm text-text-muted hover:text-rose-500 transition-colors inline-flex items-center gap-1"
          >
            <Flag className="w-4 h-4" />
            Signaler un problème
          </button>
        </div>
      </article>

      {/* Modal liste des chapitres */}
      <AnimatePresence>
        {showChapterList && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowChapterList(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between p-4 border-b border-cream-200">
                <h3 className="font-serif text-lg text-text-primary">
                  Chapitres
                </h3>
                <button
                  onClick={() => setShowChapterList(false)}
                  className="p-2 rounded-full hover:bg-cream-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 space-y-2 overflow-y-auto max-h-[calc(100vh-80px)]">
                {chapters.map((chapter, index) => (
                  <button
                    key={chapter.id}
                    onClick={() => goToChapter(index)}
                    className={cn(
                      "w-full text-left px-4 py-3 rounded-xl transition-all",
                      index === currentChapterIndex
                        ? "bg-dusty/10 text-dusty"
                        : "hover:bg-cream-100 text-text-secondary"
                    )}
                  >
                    <span className="text-sm font-medium">
                      {chapter.title}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl"
      >
        {submitted ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-3xl">✓</span>
            </div>
            <h3 className="font-serif text-xl text-text-primary mb-2">
              Merci pour votre signalement
            </h3>
            <p className="text-text-muted text-sm">
              Notre équipe examinera ce contenu rapidement.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-xl text-text-primary">
                Signaler cette fable
              </h3>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-cream-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Raison du signalement
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-cream-200 bg-white text-text-primary focus:border-dusty focus:ring-2 focus:ring-dusty/20"
                >
                  <option value="">Sélectionnez une raison</option>
                  <option value="inappropriate">Contenu inapproprié</option>
                  <option value="harassment">Harcèlement</option>
                  <option value="spam">Spam</option>
                  <option value="hate_speech">Discours de haine</option>
                  <option value="other">Autre</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Détails (optionnel)
                </label>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Décrivez le problème..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-cream-200 bg-white text-text-primary placeholder:text-text-muted focus:border-dusty focus:ring-2 focus:ring-dusty/20 resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-full text-text-secondary hover:text-text-primary transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSubmit}
                disabled={!reason || submitting}
                className="px-6 py-2.5 rounded-full bg-rose-500 text-white font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                {submitting ? "Envoi..." : "Signaler"}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

// Skeleton de chargement
function FableReaderSkeleton() {
  return (
    <div className="py-8">
      <div className="h-64 rounded-2xl bg-cream-100 shimmer mb-8" />
      <div className="text-center mb-12">
        <div className="w-24 h-6 rounded-full bg-cream-100 shimmer mx-auto mb-4" />
        <div className="w-64 h-10 rounded-lg bg-cream-100 shimmer mx-auto mb-4" />
        <div className="w-48 h-4 rounded bg-cream-100 shimmer mx-auto" />
      </div>
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="w-full h-4 rounded bg-cream-100 shimmer" />
        <div className="w-full h-4 rounded bg-cream-100 shimmer" />
        <div className="w-3/4 h-4 rounded bg-cream-100 shimmer" />
        <div className="w-full h-4 rounded bg-cream-100 shimmer" />
        <div className="w-5/6 h-4 rounded bg-cream-100 shimmer" />
      </div>
    </div>
  );
}




