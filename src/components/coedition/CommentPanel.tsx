"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Check, MessageSquare, Reply, MoreVertical, Trash2 } from "lucide-react";
import { useCoeditionStore, useCoeditionPermissions } from "@/lib/stores/coedition";
import { getDisplayName, getInitials, getUserColor, formatRelativeTime } from "@/lib/coedition/utils";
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
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-cream-200">
        <h3 className="font-display font-semibold text-text-primary flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-500" />
          Commentaires
          {unresolvedComments.length > 0 && (
            <span className="ml-1 px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs rounded-full">
              {unresolvedComments.length}
            </span>
          )}
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-cream-100 rounded-lg transition-colors"
        >
          <X className="w-4 h-4 text-text-muted" />
        </button>
      </div>

      {/* Contenu */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {unresolvedComments.length === 0 && resolvedComments.length === 0 ? (
          <div className="text-center py-8 text-text-muted">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Aucun commentaire</p>
            <p className="text-xs mt-1">Sélectionnez du texte pour commenter</p>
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
              <div className="pt-4 border-t border-cream-200">
                <p className="text-xs text-text-muted mb-3 uppercase tracking-wide">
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
        <form onSubmit={handleSubmit} className="p-4 border-t border-cream-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Ajouter un commentaire..."
              className="flex-1 px-3 py-2 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
            <button
              type="submit"
              disabled={!newComment.trim() || isSubmitting}
              className="p-2 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 text-white rounded-xl transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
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
    <div className={`p-3 rounded-xl ${isResolved ? "bg-cream-50 opacity-60" : "bg-white border border-cream-200"}`}>
      {/* Auteur */}
      <div className="flex items-start gap-2 mb-2">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
          style={{ backgroundColor: color }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm text-text-primary">
              {displayName}
            </span>
            <span className="text-xs text-text-muted">
              {formatRelativeTime(comment.created_at)}
            </span>
          </div>
          <p className="text-sm text-text-secondary mt-1">
            {comment.content}
          </p>
        </div>

        {/* Actions */}
        {(isAuthor || canEdit) && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 hover:bg-cream-100 rounded-lg transition-colors"
            >
              <MoreVertical className="w-4 h-4 text-text-muted" />
            </button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute right-0 mt-1 w-32 bg-white rounded-xl shadow-lg border border-cream-200 py-1 z-10"
                >
                  {canEdit && !isResolved && (
                    <button
                      onClick={() => {
                        onResolve();
                        setShowMenu(false);
                      }}
                      className="w-full px-3 py-2 text-left text-sm text-text-primary hover:bg-cream-50 flex items-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      Résoudre
                    </button>
                  )}
                  <button
                    onClick={() => {
                      onDelete();
                      setShowMenu(false);
                    }}
                    className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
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
        <div className="ml-9 mt-3 space-y-2 border-l-2 border-cream-200 pl-3">
          {comment.replies.map((reply) => {
            const replyName = getDisplayName(reply.user);
            const replyInitials = getInitials(replyName);
            const replyColor = getUserColor(reply.user_id);

            return (
              <div key={reply.id} className="flex items-start gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
                  style={{ backgroundColor: replyColor }}
                >
                  {replyInitials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-xs text-text-primary">
                      {replyName}
                    </span>
                    <span className="text-xs text-text-muted">
                      {formatRelativeTime(reply.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-text-secondary">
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
          onClick={onReplyClick}
          className="ml-9 mt-2 text-xs text-indigo-500 hover:text-indigo-600 flex items-center gap-1"
        >
          <Reply className="w-3 h-3" />
          Répondre
        </button>
      )}

      {/* Formulaire de réponse */}
      {isReplyingTo && (
        <div className="ml-9 mt-2 flex gap-2">
          <input
            type="text"
            value={replyContent}
            onChange={(e) => onReplyChange(e.target.value)}
            placeholder="Votre réponse..."
            className="flex-1 px-3 py-1.5 bg-cream-50 border border-cream-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            autoFocus
          />
          <button
            onClick={onReplySubmit}
            disabled={!replyContent.trim() || isSubmitting}
            className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 text-white rounded-lg text-sm transition-colors"
          >
            Envoyer
          </button>
          <button
            onClick={onReplyCancel}
            className="px-3 py-1.5 text-text-muted hover:text-text-primary transition-colors text-sm"
          >
            Annuler
          </button>
        </div>
      )}
    </div>
  );
}


