"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Check, MessageSquare, Reply, MoreVertical, Trash2 } from "lucide-react";
import { useCoeditionStore, useCoeditionPermissions } from "@/lib/stores/coedition";
import { getDisplayName, getInitials, getUserColor, formatRelativeTime } from "@/lib/coedition/utils";
import { IconButton, spatialFast } from "@/components/m3";
import { Button } from "@/components/m3/ui/button";
import { m3FieldClasses } from "@/components/m3/ui/input";
import { cn } from "@/lib/utils";
import { menuItemClass, menuSurfaceClass } from "./m3-ui";
import type { CoeditionCommentWithUser } from "@/lib/coedition/types";

interface CommentPanelProps {
  documentId: string;
  onClose: () => void;
}

export function CommentPanel({ documentId, onClose }: CommentPanelProps) {
  const { comments, createComment, resolveComment, deleteComment } = useCoeditionStore();
  const { canComment, canEdit, currentUserId } = useCoeditionPermissions();
  
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const unresolvedComments = comments.filter(c => !c.is_resolved);
  const resolvedComments = comments.filter(c => c.is_resolved);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !canComment) return;

    setIsSubmitting(true);
    await createComment({
      document_id: documentId,
      content: newComment.trim(),
    });
    setNewComment("");
    setIsSubmitting(false);
  };

  const handleReply = async (parentId: string) => {
    if (!replyContent.trim() || !canComment) return;

    setIsSubmitting(true);
    await createComment({
      document_id: documentId,
      content: replyContent.trim(),
      parent_id: parentId,
    });
    setReplyContent("");
    setReplyingTo(null);
    setIsSubmitting(false);
  };

  return (
    <div className="flex h-full flex-col text-m3-on-surface">
      {/* En-tête */}
      <div className="flex items-center justify-between gap-2 py-3 pl-5 pr-3">
        <h3 className="flex items-center gap-2 type-title-l text-m3-on-surface">
          <MessageSquare className="h-5 w-5 text-m3-primary" aria-hidden="true" />
          Commentaires
          {unresolvedComments.length > 0 && (
            <span
              className="ml-1 rounded-full bg-m3-primary px-2 py-0.5 type-label-m text-m3-on-primary"
              aria-label={`${unresolvedComments.length} non résolus`}
            >
              {unresolvedComments.length}
            </span>
          )}
        </h3>
        <IconButton label="Fermer les commentaires" onClick={onClose}>
          <X className="h-5 w-5" aria-hidden="true" />
        </IconButton>
      </div>

      {/* Contenu */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
        {unresolvedComments.length === 0 && resolvedComments.length === 0 ? (
          <div className="py-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-m3-surface-container-highest">
              <MessageSquare className="h-6 w-6 text-m3-on-surface-variant" aria-hidden="true" />
            </div>
            <p className="type-title-s text-m3-on-surface">Aucun commentaire</p>
            <p className="mt-1 type-body-s text-m3-on-surface-variant">Sélectionnez du texte pour commenter</p>
          </div>
        ) : (
          <>
            {/* Commentaires non résolus */}
            {unresolvedComments.map((comment) => (
              <CommentThread
                key={comment.id}
                comment={comment}
                canComment={canComment}
                canEdit={canEdit}
                currentUserId={currentUserId}
                isReplyingTo={replyingTo === comment.id}
                replyContent={replyContent}
                onReplyClick={() => setReplyingTo(comment.id)}
                onReplyChange={setReplyContent}
                onReplySubmit={() => handleReply(comment.id)}
                onReplyCancel={() => {
                  setReplyingTo(null);
                  setReplyContent("");
                }}
                onResolve={() => resolveComment(comment.id)}
                onDelete={() => deleteComment(comment.id)}
                isSubmitting={isSubmitting}
              />
            ))}

            {/* Commentaires résolus */}
            {resolvedComments.length > 0 && (
              <div className="space-y-3 border-t border-m3-outline-variant/60 pt-4">
                <p className="type-label-m uppercase tracking-wide text-m3-on-surface-variant">
                  Résolus ({resolvedComments.length})
                </p>
                {resolvedComments.map((comment) => (
                  <CommentThread
                    key={comment.id}
                    comment={comment}
                    canComment={canComment}
                    canEdit={canEdit}
                    currentUserId={currentUserId}
                    isReplyingTo={false}
                    replyContent=""
                    onReplyClick={() => {}}
                    onReplyChange={() => {}}
                    onReplySubmit={() => {}}
                    onReplyCancel={() => {}}
                    onResolve={() => {}}
                    onDelete={() => deleteComment(comment.id)}
                    isSubmitting={false}
                    isResolved
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Formulaire nouveau commentaire */}
      {canComment && (
        <form onSubmit={handleSubmit} className="border-t border-m3-outline-variant/60 p-4">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Ajouter un commentaire..."
              aria-label="Nouveau commentaire"
              className={cn(m3FieldClasses(), "h-12 min-w-0 flex-1 rounded-full type-body-m")}
            />
            <motion.button
              type="submit"
              disabled={!newComment.trim() || isSubmitting}
              aria-label="Publier le commentaire"
              className="state-layer flex h-12 w-12 shrink-0 items-center justify-center bg-m3-primary text-m3-on-primary disabled:opacity-40"
              whileTap={{ borderRadius: 14, scale: 0.94 }}
              style={{ borderRadius: 24 }}
              transition={spatialFast}
            >
              <Send className="h-5 w-5" aria-hidden="true" />
            </motion.button>
          </div>
        </form>
      )}
    </div>
  );
}

interface CommentThreadProps {
  comment: CoeditionCommentWithUser;
  canComment: boolean;
  canEdit: boolean;
  currentUserId: string | null;
  isReplyingTo: boolean;
  replyContent: string;
  onReplyClick: () => void;
  onReplyChange: (value: string) => void;
  onReplySubmit: () => void;
  onReplyCancel: () => void;
  onResolve: () => void;
  onDelete: () => void;
  isSubmitting: boolean;
  isResolved?: boolean;
}

function CommentThread({
  comment,
  canComment,
  canEdit,
  currentUserId,
  isReplyingTo,
  replyContent,
  onReplyClick,
  onReplyChange,
  onReplySubmit,
  onReplyCancel,
  onResolve,
  onDelete,
  isSubmitting,
  isResolved = false,
}: CommentThreadProps) {
  const [showMenu, setShowMenu] = useState(false);
  const displayName = getDisplayName(comment.user);
  const initials = getInitials(displayName);
  const color = getUserColor(comment.user_id);
  const isAuthor = comment.user_id === currentUserId;

  return (
    <div
      className={cn(
        "rounded-[20px] p-4",
        isResolved ? "bg-m3-surface-container opacity-70" : "bg-m3-surface-container-high"
      )}
    >
      {/* Auteur */}
      <div className="flex items-start gap-3">
        <div
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full type-label-m text-white"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        >
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="type-title-s text-m3-on-surface">
              {displayName}
            </span>
            <span className="type-body-s text-m3-on-surface-variant">
              {formatRelativeTime(comment.created_at)}
            </span>
          </div>
          <p className="mt-1 break-words type-body-m text-m3-on-surface">
            {comment.content}
          </p>
        </div>

        {/* Actions */}
        {(isAuthor || canEdit) && (
          <div className="relative -mr-2 -mt-2">
            <IconButton
              label="Options du commentaire"
              aria-haspopup="menu"
              aria-expanded={showMenu}
              onClick={() => setShowMenu(!showMenu)}
              className={cn(showMenu && "bg-m3-secondary-container text-m3-on-secondary-container")}
            >
              <MoreVertical className="h-5 w-5" aria-hidden="true" />
            </IconButton>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  role="menu"
                  aria-label="Actions du commentaire"
                  initial={{ opacity: 0, y: -8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.95 }}
                  transition={spatialFast}
                  style={{ transformOrigin: "top right" }}
                  className={cn(menuSurfaceClass, "mt-1 w-40")}
                >
                  {canEdit && !isResolved && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onResolve();
                        setShowMenu(false);
                      }}
                      className={menuItemClass}
                    >
                      <Check className="h-5 w-5 text-m3-on-surface-variant" aria-hidden="true" />
                      Résoudre
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onDelete();
                      setShowMenu(false);
                    }}
                    className={cn(menuItemClass, "text-m3-error")}
                  >
                    <Trash2 className="h-5 w-5" aria-hidden="true" />
                    Supprimer
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Réponses */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="ml-11 mt-3 space-y-3 border-l-2 border-m3-outline-variant pl-3">
          {comment.replies.map((reply) => {
            const replyName = getDisplayName(reply.user);
            const replyInitials = getInitials(replyName);
            const replyColor = getUserColor(reply.user_id);

            return (
              <div key={reply.id} className="flex items-start gap-2">
                <div
                  className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full type-label-s text-white"
                  style={{ backgroundColor: replyColor }}
                  aria-hidden="true"
                >
                  {replyInitials}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="type-label-m text-m3-on-surface">
                      {replyName}
                    </span>
                    <span className="type-body-s text-m3-on-surface-variant">
                      {formatRelativeTime(reply.created_at)}
                    </span>
                  </div>
                  <p className="break-words type-body-m text-m3-on-surface">
                    {reply.content}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bouton répondre */}
      {canComment && !isResolved && !isReplyingTo && (
        <button
          type="button"
          onClick={onReplyClick}
          className="state-layer ml-9 mt-2 flex h-8 items-center gap-1.5 rounded-full px-3 type-label-m text-m3-primary"
        >
          <Reply className="h-3.5 w-3.5" aria-hidden="true" />
          Répondre
        </button>
      )}

      {/* Formulaire de réponse */}
      {isReplyingTo && (
        <div className="ml-11 mt-3 space-y-2">
          <input
            type="text"
            value={replyContent}
            onChange={(e) => onReplyChange(e.target.value)}
            placeholder="Votre réponse..."
            aria-label={`Répondre à ${displayName}`}
            className={cn(m3FieldClasses(), "h-10 rounded-full type-body-m")}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReplyCancel}
            >
              Annuler
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onReplySubmit}
              disabled={!replyContent.trim() || isSubmitting}
            >
              Envoyer
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
