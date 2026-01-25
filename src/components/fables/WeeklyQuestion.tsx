"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  HelpCircle, 
  Send, 
  Edit3, 
  Trash2, 
  Clock,
  MessageCircle,
  Flag,
  X,
  Heart,
  Flower2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWeeklyActions } from "@/lib/stores/fables";
import { WEEKLY_REACTIONS, type WeeklyReactionType, type WeeklyAnswer } from "@/lib/fables/types";

export function WeeklyQuestionSection() {
  const {
    weeklyQuestion,
    weeklyAnswers,
    myWeeklyAnswer,
    myReactions,
    fetchWeeklyQuestion,
    fetchWeeklyAnswers,
    submitWeeklyAnswer,
    updateWeeklyAnswer,
    deleteWeeklyAnswer,
    addReaction,
    removeReaction,
    reportAnswer,
  } = useWeeklyActions();

  const [answer, setAnswer] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Charger la question et les réponses
  useEffect(() => {
    fetchWeeklyQuestion();
  }, [fetchWeeklyQuestion]);

  useEffect(() => {
    if (weeklyQuestion) {
      fetchWeeklyAnswers();
    }
  }, [weeklyQuestion, fetchWeeklyAnswers]);

  // Pré-remplir le champ si édition
  useEffect(() => {
    if (isEditing && myWeeklyAnswer) {
      setAnswer(myWeeklyAnswer.content);
    }
  }, [isEditing, myWeeklyAnswer]);

  const handleSubmit = async () => {
    if (!answer.trim() || answer.length < 10 || answer.length > 500) return;
    
    setIsSubmitting(true);
    
    if (myWeeklyAnswer && isEditing) {
      await updateWeeklyAnswer(answer);
    } else {
      await submitWeeklyAnswer(answer);
    }
    
    setIsSubmitting(false);
    setIsEditing(false);
    setAnswer("");
  };

  const handleDelete = async () => {
    await deleteWeeklyAnswer();
    setShowDeleteConfirm(false);
    setAnswer("");
  };

  const toggleReaction = async (answerId: string, type: WeeklyReactionType) => {
    const hasReaction = myReactions[answerId]?.includes(type);
    
    if (hasReaction) {
      await removeReaction(answerId, type);
    } else {
      await addReaction(answerId, type);
    }
  };

  if (!weeklyQuestion) {
    return null;
  }

  // Calculer le temps restant
  const weekEnd = new Date(weeklyQuestion.week_end);
  const now = new Date();
  const daysLeft = Math.ceil((weekEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <section className="mb-12">
      {/* En-tête de la question */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-lilas-100 via-dusty-light/20 to-peach-100 p-6 sm:p-8 mb-6"
      >
        {/* Décoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/40 to-transparent rounded-full blur-2xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-dusty-light/30 to-transparent rounded-full blur-xl" />

        <div className="relative">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center shadow-soft">
              <HelpCircle className="w-5 h-5 text-lilas-500" />
            </div>
            <div>
              <h2 className="font-serif text-lg text-text-primary">
                Question de la semaine
              </h2>
              <p className="text-xs text-text-muted flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {daysLeft > 0 ? `${daysLeft} jour${daysLeft > 1 ? "s" : ""} restant${daysLeft > 1 ? "s" : ""}` : "Dernière chance !"}
              </p>
            </div>
          </div>

          <p className="font-serif text-xl sm:text-2xl text-text-primary leading-relaxed mb-6">
            « {weeklyQuestion.question} »
          </p>

          {/* Ma réponse ou formulaire */}
          {myWeeklyAnswer && !isEditing ? (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-white/50">
              <div className="flex items-start justify-between gap-4 mb-3">
                <span className="text-xs text-text-muted">Votre réponse</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-2 rounded-lg hover:bg-cream-100 text-text-muted hover:text-dusty transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="p-2 rounded-lg hover:bg-rose-50 text-text-muted hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-text-secondary leading-relaxed">
                {myWeeklyAnswer.content}
              </p>
            </div>
          ) : (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-white/50">
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Partagez votre pensée de manière anonyme..."
                rows={4}
                maxLength={500}
                className="w-full bg-transparent text-text-primary placeholder:text-text-muted focus:outline-none resize-none"
              />
              
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-cream-100">
                <span className={cn(
                  "text-xs",
                  answer.length < 10 ? "text-rose-400" : 
                  answer.length > 450 ? "text-gold-500" : "text-text-muted"
                )}>
                  {answer.length}/500 caractères
                  {answer.length < 10 && " (minimum 10)"}
                </span>
                
                <div className="flex items-center gap-2">
                  {isEditing && (
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setAnswer("");
                      }}
                      className="px-4 py-2 rounded-full text-text-muted hover:text-text-primary transition-colors text-sm"
                    >
                      Annuler
                    </button>
                  )}
                  <button
                    onClick={handleSubmit}
                    disabled={answer.length < 10 || answer.length > 500 || isSubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-dusty text-white text-sm font-medium shadow-rose hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    {isEditing ? "Modifier" : "Envoyer"}
                  </button>
                </div>
              </div>
            </div>
          )}

          <p className="mt-4 text-xs text-text-muted text-center flex items-center justify-center gap-1">
            <MessageCircle className="w-3 h-3" />
            {weeklyQuestion.answers_count} réponse{weeklyQuestion.answers_count !== 1 ? "s" : ""} cette semaine
          </p>
        </div>
      </motion.div>

      {/* Réponses des autres */}
      {weeklyAnswers.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-medium text-text-primary flex items-center gap-2">
            <Flower2 className="w-5 h-5 text-dusty" />
            Réponses de la communauté
          </h3>
          
          <div className="space-y-3">
            {weeklyAnswers
              .filter(a => a.id !== myWeeklyAnswer?.id)
              .map((answer) => (
                <WeeklyAnswerCard
                  key={answer.id}
                  answer={answer}
                  myReactions={myReactions[answer.id] || []}
                  onToggleReaction={(type) => toggleReaction(answer.id, type)}
                  onReport={(reason, details) => reportAnswer(answer.id, reason, details)}
                />
              ))}
          </div>
        </div>
      )}

      {/* Modal de confirmation de suppression */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl"
            >
              <h3 className="font-serif text-xl text-text-primary mb-2">
                Supprimer votre réponse ?
              </h3>
              <p className="text-text-muted text-sm mb-6">
                Cette action est irréversible. Vous pourrez toujours en soumettre une nouvelle.
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-5 py-2.5 rounded-full text-text-secondary hover:text-text-primary transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDelete}
                  className="px-5 py-2.5 rounded-full bg-rose-500 text-white font-medium shadow-lg hover:shadow-xl transition-all"
                >
                  Supprimer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

// Carte de réponse
function WeeklyAnswerCard({
  answer,
  myReactions,
  onToggleReaction,
  onReport,
}: {
  answer: WeeklyAnswer;
  myReactions: WeeklyReactionType[];
  onToggleReaction: (type: WeeklyReactionType) => void;
  onReport: (reason: string, details?: string) => Promise<boolean>;
}) {
  const [showReportModal, setShowReportModal] = useState(false);

  const getReactionCount = (type: WeeklyReactionType) => {
    if (!answer.reactions) return 0;
    switch (type) {
      case "heart":
        return answer.reactions.heart;
      case "sparkle":
        return answer.reactions.sparkle;
      case "seedling":
        return answer.reactions.seedling;
      default:
        return 0;
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-5 border border-cream-200/50"
      >
        <p className="text-text-secondary leading-relaxed mb-4">
          {answer.content}
        </p>
        
        <div className="flex items-center justify-between">
          {/* Réactions */}
          <div className="flex items-center gap-1">
            {WEEKLY_REACTIONS.map((reaction) => {
              const count = getReactionCount(reaction.type);
              const isActive = myReactions.includes(reaction.type);
              
              return (
                <button
                  key={reaction.type}
                  onClick={() => onToggleReaction(reaction.type)}
                  className={cn(
                    "inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm transition-all",
                    isActive
                      ? "bg-dusty/10 text-dusty"
                      : "hover:bg-cream-100 text-text-muted"
                  )}
                >
                  <span>{reaction.emoji}</span>
                  {count > 0 && <span className="text-xs">{count}</span>}
                </button>
              );
            })}
          </div>
          
          {/* Signaler */}
          <button
            onClick={() => setShowReportModal(true)}
            className="p-2 rounded-lg text-text-light hover:text-rose-400 hover:bg-rose-50 transition-colors"
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Modal de signalement */}
      <AnimatePresence>
        {showReportModal && (
          <ReportAnswerModal
            onClose={() => setShowReportModal(false)}
            onReport={onReport}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// Modal de signalement pour réponse
function ReportAnswerModal({
  onClose,
  onReport,
}: {
  onClose: () => void;
  onReport: (reason: string, details?: string) => Promise<boolean>;
}) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!reason) return;
    
    setSubmitting(true);
    const success = await onReport(reason, details);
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
              Notre équipe examinera ce contenu.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-xl text-text-primary">
                Signaler cette réponse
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



