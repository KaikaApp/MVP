/**
 * Extension Tiptap pour les commentaires
 * 
 * Permet de marquer des portions de texte avec des commentaires.
 */

/**
 * Attributs d'un mark de commentaire
 */
export interface CommentMarkAttributes {
  commentId: string;
  resolved?: boolean;
}

/**
 * Configuration de l'extension Comment
 */
export interface CommentExtensionConfig {
  /**
   * Couleur des commentaires non résolus
   */
  unresolvedColor?: string;
  
  /**
   * Couleur des commentaires résolus
   */
  resolvedColor?: string;
  
  /**
   * Callback quand un commentaire est cliqué
   */
  onCommentClick?: (commentId: string) => void;
}

/**
 * CSS pour les commentaires
 */
export const commentStyles = `
  .comment-mark {
    background-color: rgba(251, 191, 36, 0.2);
    border-bottom: 2px solid rgb(251, 191, 36);
    cursor: pointer;
    transition: background-color 0.15s ease;
  }

  .comment-mark:hover {
    background-color: rgba(251, 191, 36, 0.4);
  }

  .comment-mark.is-resolved {
    background-color: rgba(34, 197, 94, 0.1);
    border-bottom-color: rgb(34, 197, 94);
  }

  .comment-mark.is-active {
    background-color: rgba(251, 191, 36, 0.4);
    box-shadow: 0 0 0 2px rgba(251, 191, 36, 0.3);
  }
`;

/**
 * Crée une marque de commentaire
 * 
 * Exemple avec Tiptap:
 * 
 * import { Mark } from '@tiptap/core';
 * 
 * export const CommentMark = Mark.create({
 *   name: 'comment',
 * 
 *   addAttributes() {
 *     return {
 *       commentId: { default: null },
 *       resolved: { default: false },
 *     };
 *   },
 * 
 *   parseHTML() {
 *     return [{ tag: 'span[data-comment-id]' }];
 *   },
 * 
 *   renderHTML({ HTMLAttributes }) {
 *     return [
 *       'span',
 *       {
 *         class: `comment-mark ${HTMLAttributes.resolved ? 'is-resolved' : ''}`,
 *         'data-comment-id': HTMLAttributes.commentId,
 *       },
 *       0,
 *     ];
 *   },
 * 
 *   addCommands() {
 *     return {
 *       setComment: (commentId: string) => ({ commands }) => {
 *         return commands.setMark(this.name, { commentId });
 *       },
 *       unsetComment: (commentId: string) => ({ tr, state }) => {
 *         // Supprimer les marks avec ce commentId
 *         const { from, to } = state.selection;
 *         tr.removeMark(from, to, this.type);
 *         return true;
 *       },
 *       resolveComment: (commentId: string) => ({ tr, state }) => {
 *         // Marquer comme résolu
 *         state.doc.descendants((node, pos) => {
 *           node.marks
 *             .filter(mark => mark.type.name === 'comment' && mark.attrs.commentId === commentId)
 *             .forEach(mark => {
 *               tr.removeMark(pos, pos + node.nodeSize, mark);
 *               tr.addMark(pos, pos + node.nodeSize, this.type.create({ ...mark.attrs, resolved: true }));
 *             });
 *         });
 *         return true;
 *       },
 *     };
 *   },
 * 
 *   addProseMirrorPlugins() {
 *     const { onCommentClick } = this.options;
 *     return [
 *       new Plugin({
 *         props: {
 *           handleClick(view, pos, event) {
 *             const marks = view.state.doc.resolve(pos).marks();
 *             const commentMark = marks.find(m => m.type.name === 'comment');
 *             if (commentMark && onCommentClick) {
 *               onCommentClick(commentMark.attrs.commentId);
 *               return true;
 *             }
 *             return false;
 *           },
 *         },
 *       }),
 *     ];
 *   },
 * });
 */

/**
 * Utilitaires pour les commentaires
 */
export function getCommentRangeFromSelection(
  from: number,
  to: number,
  documentText: string
): { from: number; to: number; text: string } {
  return {
    from,
    to,
    text: documentText.slice(from, to),
  };
}

/**
 * Génère un ID unique pour un commentaire
 */
export function generateCommentId(): string {
  return `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}


