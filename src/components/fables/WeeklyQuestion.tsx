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
  Flower2,
  Loader2,
  UserX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/m3/ui/button";
import { IconButton, MorphShape, enterUp, type ShapeName, spatialDefault, spatialFast, effectsDefault } from "@/components/m3";
import { toast } from "sonner";
import { FableModal, ReportFormBody } from "./fable-ui";
import { useWeeklyActions, useFablesStore } from "@/lib/stores/fables";
import { WEEKLY_REACTIONS, type WeeklyReactionType, type WeeklyAnswer } from "@/lib/fables/types";
import { addDays, daysBetween, localDay } from "@/lib/shared/local-day";
import { useCommunityGate } from "@/components/moderation/use-community-gate";
import { BlockAuthorDialog } from "./FableAnswers";
import { createClient } from "@/lib/supabase/client";
import { blockAuthorOf, communityErrorMessage } from "@/lib/shared/moderation";

/** Séquence de la forme décorative de la carte « Question de la semaine ». */
const DECOR_CYCLE: ShapeName[] = ["cookie9", "flower", "cookie12"];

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
  // Anonyme par défaut, comme sur le mobile.
  const [isAnonymous, setIsAnonymous] = useState(true);
  const { ensureRulesAccepted, rulesDialog } = useCommunityGate();
  const [blocking, setBlocking] = useState<WeeklyAnswer | null>(null);

  // Comme sur mobile : block_author_of('weekly_answer'). Réponse signée : le
  // compte est bloqué. Réponse anonyme : le serveur masque cette seule
  // réponse, sans jamais révéler ni bloquer son autrice.
  const handleBlock = async () => {
    if (!blocking) return;
    try {
      await blockAuthorOf(createClient(), "weekly_answer", blocking.id);
      toast.success(
        blocking.is_anonymous
          ? "Cette réponse est masquée."
          : "Cette personne est bloquée. Tu ne verras plus ses textes."
      );
      await fetchWeeklyAnswers();
    } catch (error) {
      toast.error(communityErrorMessage(error) ?? "Impossible de bloquer cette personne.");
    } finally {
      setBlocking(null);
    }
  };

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
      setIsAnonymous(myWeeklyAnswer.is_anonymous);
    }
  }, [isEditing, myWeeklyAnswer]);

  const handleSubmit = async () => {
    if (!answer.trim() || answer.length < 10 || answer.length > 500) return;
    if (!(await ensureRulesAccepted())) return;
    
    setIsSubmitting(true);
    
    const saved = myWeeklyAnswer && isEditing
      ? await updateWeeklyAnswer(answer, isAnonymous)
      : await submitWeeklyAnswer(answer, isAnonymous);
    
    setIsSubmitting(false);
    if (!saved) {
      toast.error(useFablesStore.getState().error || "Impossible d'enregistrer votre réponse.");
      return;
    }
    setIsEditing(false);
    setAnswer("");
    setIsAnonymous(true);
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

  // Temps restant jusqu'au dimanche (week_end est facultatif côté mobile).
  const weekEnd = weeklyQuestion.week_end ?? addDays(weeklyQuestion.week_start, 6);
  const daysLeft = daysBetween(localDay(), weekEnd);

  return (
    <section className="mb-12" aria-labelledby="weekly-question-title">
      {/* En-tête de la question */}
      <motion.div
        {...enterUp(0.1)}
        className="relative mb-6 overflow-hidden rounded-[28px] bg-m3-tertiary-container p-6 text-m3-on-tertiary-container sm:p-8"
      >
        {/* Forme décorative (shape library) */}
        <MorphShape
          cycle={DECOR_CYCLE}
          interval={5200}
          spin={25}
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40"
          pathClassName="fill-m3-on-tertiary-container/[0.07]"
        />

        <div className="relative">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-m3-surface-container-lowest/70 text-m3-tertiary">
              <HelpCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 id="weekly-question-title" className="type-title-l">
                Question de la semaine
              </h2>
              <p className="flex items-center gap-1 type-label-m opacity-80">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {daysLeft > 0 ? `${daysLeft} jour${daysLeft > 1 ? "s" : ""} restant${daysLeft > 1 ? "s" : ""}` : "Dernière chance !"}
              </p>
            </div>
          </div>

          <p className="mb-6 type-headline-m">
            « {weeklyQuestion.content} »
          </p>

          {/* Ma réponse ou formulaire */}
          {myWeeklyAnswer && !isEditing ? (
            <div className="rounded-[24px] bg-m3-surface-container-lowest p-5 text-m3-on-surface">
              <div className="mb-3 flex items-start justify-between gap-4">
                <span className="type-label-l text-m3-on-surface-variant">Votre réponse</span>
                <div className="-mr-2 -mt-2 flex items-center">
                  <IconButton label="Modifier ma réponse" onClick={() => setIsEditing(true)}>
                    <Edit3 className="h-[18px] w-[18px]" aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    label="Supprimer ma réponse"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="text-m3-error"
                  >
                    <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
                  </IconButton>
                </div>
              </div>
              <p className="type-body-l text-m3-on-surface">
                {myWeeklyAnswer.content}
              </p>
              <p className="mt-2 type-label-m text-m3-on-surface-variant">
                {myWeeklyAnswer.is_anonymous ? "Publiée anonymement" : "Publiée avec votre prénom"}
                {myWeeklyAnswer.is_hidden && " · masquée en attendant l'équipe Kaika"}
              </p>
            </div>
          ) : (
            <div className="rounded-[24px] bg-m3-surface-container-lowest p-4 text-m3-on-surface transition-shadow focus-within:shadow-[inset_0_0_0_2px_rgb(var(--m3-primary))]">
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Partagez votre pensée..."
                aria-label="Votre réponse à la question de la semaine"
                aria-describedby="weekly-answer-count"
                rows={4}
                maxLength={500}
                className="w-full resize-none bg-transparent type-body-l text-m3-on-surface placeholder:text-m3-on-surface-variant/70 focus:outline-none"
              />
              
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-m3-outline-variant pt-3">
                <span
                  id="weekly-answer-count"
                  className={cn(
                    "type-label-m",
                    answer.length < 10 ? "text-m3-error" : 
                    answer.length > 450 ? "text-m3-tertiary" : "text-m3-on-surface-variant"
                  )}
                >
                  {answer.length}/500 caractères
                  {answer.length < 10 && " (minimum 10)"}
                </span>
                
                <label className="flex cursor-pointer items-center gap-2 type-label-l text-m3-on-surface-variant">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="h-4 w-4 accent-[rgb(var(--m3-primary))]"
                  />
                  Rester anonyme
                </label>

                <div className="flex items-center gap-2">
                  {isEditing && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setIsEditing(false);
                        setAnswer("");
                        setIsAnonymous(true);
                      }}
                    >
                      Annuler
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={handleSubmit}
                    disabled={answer.length < 10 || answer.length > 500 || isSubmitting}
                    aria-busy={isSubmitting || undefined}
                  >
                    {isSubmitting ? (
                      <Loader2 className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Send aria-hidden="true" />
                    )}
                    {isEditing ? "Modifier" : "Envoyer"}
                  </Button>
                </div>
              </div>
            </div>
          )}

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center type-label-m opacity-80">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {weeklyQuestion.answers_count} réponse{weeklyQuestion.answers_count !== 1 ? "s" : ""} cette semaine
          </p>
        </div>
      </motion.div>

      {/* Réponses des autres */}
      {weeklyAnswers.length > 0 && (
        <div className="space-y-4">
          <h3 className="flex items-center gap-2 type-title-m text-m3-on-surface">
            <Flower2 className="h-5 w-5 text-m3-primary" aria-hidden="true" />
            Réponses de la communauté
          </h3>
          
          <div className="space-y-1">
            {weeklyAnswers
              .filter(a => a.id !== myWeeklyAnswer?.id)
              .map((answer) => (
                <WeeklyAnswerCard
                  key={answer.id}
                  answer={answer}
                  myReactions={myReactions[answer.id] || []}
                  onToggleReaction={(type) => toggleReaction(answer.id, type)}
                  onReport={(reason, details) => reportAnswer(answer.id, reason, details)}
                  onBlock={() => setBlocking(answer)}
                />
              ))}
          </div>
        </div>
      )}

      {rulesDialog}

      <AnimatePresence>
        {blocking && (
          <BlockAuthorDialog
            labelledBy="block-weekly-answer-title"
            hideOnly={blocking.is_anonymous}
            hiddenItem="answer"
            onCancel={() => setBlocking(null)}
            onConfirm={handleBlock}
          />
        )}
      </AnimatePresence>

      {/* Modal de confirmation de suppression */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <FableModal
            onClose={() => setShowDeleteConfirm(false)}
            labelledBy="weekly-delete-title"
            className="max-w-sm"
          >
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-[14px] bg-m3-error-container text-m3-on-error-container">
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 id="weekly-delete-title" className="mb-2 type-headline-s text-m3-on-surface">
              Supprimer votre réponse ?
            </h3>
            <p className="mb-6 type-body-m text-m3-on-surface-variant">
              Cette action est irréversible. Vous pourrez toujours en soumettre une nouvelle.
            </p>
            
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setShowDeleteConfirm(false)}>
                Annuler
              </Button>
              <Button type="button" variant="destructive" onClick={handleDelete}>
                <Trash2 aria-hidden="true" />
                Supprimer
              </Button>
            </div>
          </FableModal>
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
  onBlock,
}: {
  answer: WeeklyAnswer;
  myReactions: WeeklyReactionType[];
  onToggleReaction: (type: WeeklyReactionType) => void;
  onReport: (reason: string, details?: string) => Promise<boolean>;
  onBlock: () => void;
}) {
  const [showReportModal, setShowReportModal] = useState(false);

  const getReactionCount = (type: WeeklyReactionType) => answer.reactions?.[type] ?? 0;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ y: spatialDefault, opacity: effectsDefault }}
        className="m3-segment bg-m3-surface-container-low p-5 text-m3-on-surface"
      >
        {answer.authorName && (
          <p className="mb-1 type-label-l text-m3-on-surface-variant">{answer.authorName}</p>
        )}
        <p className="mb-4 type-body-l text-m3-on-surface">
          {answer.content}
        </p>
        
        <div className="flex items-center justify-between gap-2">
          {/* Réactions */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Réactions">
            {WEEKLY_REACTIONS.map((reaction) => {
              const count = getReactionCount(reaction.type);
              const isActive = myReactions.includes(reaction.type);
              
              return (
                <motion.button
                  type="button"
                  key={reaction.type}
                  onClick={() => onToggleReaction(reaction.type)}
                  aria-pressed={isActive}
                  aria-label={`${reaction.label}${count > 0 ? ` (${count})` : ""}`}
                  title={reaction.label}
                  whileTap={{ scale: 0.9 }}
                  animate={{ borderRadius: isActive ? 10 : 16 }}
                  transition={spatialFast}
                  className={cn(
                    "state-layer inline-flex h-8 items-center gap-1 border px-3 type-label-l transition-colors",
                    isActive
                      ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
                      : "border-m3-outline-variant text-m3-on-surface-variant"
                  )}
                >
                  <span aria-hidden="true">{reaction.emoji}</span>
                  {count > 0 && <span className="tabular-nums" aria-hidden="true">{count}</span>}
                </motion.button>
              );
            })}
          </div>
          
          {/* Signaler, bloquer */}
          <div className="flex shrink-0 items-center">
            <IconButton label="Signaler cette réponse" onClick={() => setShowReportModal(true)}>
              <Flag className="h-[18px] w-[18px]" aria-hidden="true" />
            </IconButton>
            <IconButton
              label={answer.is_anonymous ? "Masquer cette réponse" : "Bloquer l'auteur"}
              onClick={onBlock}
            >
              <UserX className="h-[18px] w-[18px]" aria-hidden="true" />
            </IconButton>
          </div>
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
    <FableModal onClose={onClose} labelledBy="weekly-report-title">
      <ReportFormBody
        idPrefix="weekly-report"
        title="Signaler cette réponse"
        successText="Notre équipe examinera ce contenu."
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
