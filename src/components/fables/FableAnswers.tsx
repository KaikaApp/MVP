"use client";

/**
 * Question de l'auteur aux lecteurs et leurs réponses (fable_answers).
 * Une réponse par personne (upsert), charte acceptée avant d'écrire,
 * signalement et blocage par réponse.
 */
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flag, MessageCircleQuestion, Pencil, Send, Trash2, UserX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/m3/ui/button";
import { Textarea } from "@/components/m3/ui/textarea";
import { ShapeBadge, enterUp } from "@/components/m3";
import { FableModal, ReportFormBody } from "./fable-ui";
import { useCommunityGate } from "@/components/moderation/use-community-gate";
import { createClient } from "@/lib/supabase/client";
import { deleteFableAnswer, fetchFableAnswers, upsertFableAnswer } from "@/lib/fables/answers";
import { FABLE_ANSWER_MAX_LENGTH, type FableAnswer } from "@/lib/fables/types";
import {
  blockAuthorOf,
  communityErrorMessage,
  isRulesNotAccepted,
  reportContent,
  type ReportReasonKey,
} from "@/lib/shared/moderation";

export function FableAnswers({
  fableId,
  question,
  isAuthor,
}: {
  fableId: string;
  question: string;
  isAuthor: boolean;
}) {
  const [answers, setAnswers] = useState<FableAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [reporting, setReporting] = useState<FableAnswer | null>(null);
  const [blocking, setBlocking] = useState<FableAnswer | null>(null);
  const { ensureRulesAccepted, resetRules, rulesDialog } = useCommunityGate();

  const load = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);
    try {
      setAnswers(await fetchFableAnswers(supabase, fableId, user?.id ?? null));
    } catch {
      toast.error("Impossible de charger les réponses.");
    } finally {
      setLoading(false);
    }
  }, [fableId]);

  useEffect(() => {
    void load();
  }, [load]);

  const mine = answers.find((a) => a.isMine) ?? null;
  const showForm = !isAuthor && (!mine || editing);

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || !userId) return;
    if (!(await ensureRulesAccepted())) return;
    setSending(true);
    try {
      await upsertFableAnswer(createClient(), fableId, userId, text);
      setDraft("");
      setEditing(false);
      await load();
      toast.success(mine ? "Réponse modifiée." : "Réponse envoyée à l'auteur.");
    } catch (error) {
      if (isRulesNotAccepted(error)) resetRules();
      toast.error(communityErrorMessage(error) ?? "Impossible d'envoyer la réponse.");
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (answer: FableAnswer) => {
    try {
      await deleteFableAnswer(createClient(), answer.id);
      setAnswers((prev) => prev.filter((a) => a.id !== answer.id));
      setEditing(false);
    } catch {
      toast.error("Impossible de supprimer la réponse.");
    }
  };

  const handleBlock = async () => {
    if (!blocking) return;
    try {
      await blockAuthorOf(createClient(), "fable_answer", blocking.id);
      setAnswers((prev) => prev.filter((a) => a.author_id !== blocking.author_id));
      toast.success("Cette personne est bloquée. Vous ne verrez plus ses textes.");
    } catch (error) {
      toast.error(communityErrorMessage(error) ?? "Impossible de bloquer cette personne.");
    } finally {
      setBlocking(null);
    }
  };

  return (
    <motion.section
      {...enterUp(0.05)}
      className="mx-auto mt-12 max-w-2xl rounded-[28px] bg-m3-surface-container-low px-6 py-8"
      aria-labelledby="fable-question-title"
    >
      <div className="mb-5 flex items-start gap-3">
        <ShapeBadge shape="cookie6" tone="tertiary" className="h-11 w-11 shrink-0">
          <MessageCircleQuestion className="h-5 w-5" aria-hidden="true" />
        </ShapeBadge>
        <div>
          <p className="type-label-m text-m3-on-surface-variant">L&apos;auteur vous demande</p>
          <h2 id="fable-question-title" className="type-title-l text-m3-on-surface">
            {question}
          </h2>
        </div>
      </div>

      {showForm && (
        <div className="mb-6 space-y-3">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Votre réponse, en quelques mots…"
            rows={3}
            maxLength={FABLE_ANSWER_MAX_LENGTH}
            aria-label="Votre réponse"
          />
          <div className="flex flex-wrap justify-end gap-2">
            {editing && (
              <Button variant="ghost" onClick={() => setEditing(false)}>
                Annuler
              </Button>
            )}
            <Button onClick={handleSend} loading={sending} disabled={!draft.trim() || sending}>
              <Send aria-hidden="true" />
              {mine ? "Modifier ma réponse" : "Répondre"}
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="type-body-m text-m3-on-surface-variant">Chargement des réponses…</p>
      ) : answers.length === 0 ? (
        <p className="type-body-m text-m3-on-surface-variant">
          {isAuthor ? "Personne n'a encore répondu." : "Soyez la première personne à répondre."}
        </p>
      ) : (
        <ul className="space-y-3">
          {answers.map((answer) => (
            <li key={answer.id} className="rounded-[20px] bg-m3-surface-container p-4">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="type-label-l text-m3-on-surface">
                  {answer.isMine ? "Vous" : answer.authorName}
                </span>
                <span className="type-label-s text-m3-on-surface-variant">
                  {new Date(answer.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                </span>
              </div>
              <p className="whitespace-pre-line type-body-m text-m3-on-surface">{answer.content}</p>
              <div className="mt-2 flex flex-wrap justify-end gap-1">
                {answer.isMine ? (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDraft(answer.content);
                        setEditing(true);
                      }}
                    >
                      <Pencil aria-hidden="true" />
                      Modifier
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(answer)}>
                      <Trash2 aria-hidden="true" />
                      Supprimer
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => setReporting(answer)}>
                      <Flag aria-hidden="true" />
                      Signaler
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setBlocking(answer)}>
                      <UserX aria-hidden="true" />
                      Bloquer
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {rulesDialog}

      <AnimatePresence>
        {reporting && userId && (
          <AnswerReportModal
            onClose={() => setReporting(null)}
            onSubmit={(reason, details) =>
              reportContent(createClient(), userId, { kind: "fable_answer", id: reporting.id }, reason, details)
            }
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {blocking && (
          <BlockAuthorDialog
            labelledBy="block-answer-title"
            onCancel={() => setBlocking(null)}
            onConfirm={handleBlock}
          />
        )}
      </AnimatePresence>
    </motion.section>
  );
}

function AnswerReportModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (reason: ReportReasonKey, details?: string) => Promise<void>;
}) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!reason) return;
    setSubmitting(true);
    try {
      await onSubmit(reason as ReportReasonKey, details);
      setSubmitted(true);
      setTimeout(onClose, 2000);
    } catch {
      toast.error("Impossible d'envoyer le signalement.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FableModal onClose={onClose} labelledBy="answer-report-title">
      <ReportFormBody
        idPrefix="answer-report"
        title="Signaler cette réponse"
        successText="L'équipe Kaika examinera cette réponse."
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

/** Confirmation de blocage (block_author_of), à placer dans un AnimatePresence. */
export function BlockAuthorDialog({
  labelledBy,
  onCancel,
  onConfirm,
  hideOnly = false,
  hiddenItem = "fable",
}: {
  labelledBy: string;
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
  /** Contenu anonyme : le serveur masque ce seul contenu, sans bloquer de compte. */
  hideOnly?: boolean;
  hiddenItem?: "fable" | "answer";
}) {
  const [busy, setBusy] = useState(false);
  const hidden =
    hiddenItem === "answer"
      ? {
          title: "Masquer cette réponse ?",
          body: "Cette réponse disparaîtra de la question de la semaine. Vous pourrez la retrouver en levant les masquages dans les réglages.",
        }
      : {
          title: "Masquer cette fable ?",
          body: "Cette fable disparaîtra de vos lectures et de vos favoris. Vous pourrez la retrouver en levant les masquages dans les réglages.",
        };
  return (
    <FableModal onClose={onCancel} labelledBy={labelledBy}>
      <h2 id={labelledBy} className="mb-2 type-headline-s text-m3-on-surface">
        {hideOnly ? hidden.title : "Bloquer cette personne ?"}
      </h2>
      <p className="type-body-m text-m3-on-surface-variant">
        {hideOnly
          ? hidden.body
          : "Vous ne verrez plus ses fables signées, ses réponses ni ses demandes SOS. Elle n’en est pas avertie. Vous pourrez lever les blocages dans les réglages."}
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          Annuler
        </Button>
        <Button
          variant="destructive"
          loading={busy}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onConfirm();
            } finally {
              setBusy(false);
            }
          }}
        >
          <UserX aria-hidden="true" />
          {hideOnly ? "Masquer" : "Bloquer"}
        </Button>
      </div>
    </FableModal>
  );
}
