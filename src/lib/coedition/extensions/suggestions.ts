/**
 * Extension Tiptap pour le mode suggestion
 * 
 * Permet aux utilisateurs de proposer des modifications qui peuvent être acceptées ou refusées.
 */

/**
 * Types de suggestion
 */
export type SuggestionType = "insertion" | "deletion" | "replacement";

/**
 * Attributs d'un mark de suggestion
 */
export interface SuggestionMarkAttributes {
  suggestionId: string;
  type: SuggestionType;
  originalText?: string;
  suggestedText?: string;
  userId: string;
  userName: string;
  createdAt: string;
}

/**
 * Configuration de l'extension Suggestion
 */
export interface SuggestionExtensionConfig {
  /**
   * Couleur pour les insertions
   */
  insertionColor?: string;
  
  /**
   * Couleur pour les suppressions
   */
  deletionColor?: string;
  
  /**
   * Callback quand une suggestion est cliquée
   */
  onSuggestionClick?: (suggestionId: string) => void;
  
  /**
   * Callback pour accepter une suggestion
   */
  onAccept?: (suggestionId: string) => void;
  
  /**
   * Callback pour refuser une suggestion
   */
  onReject?: (suggestionId: string) => void;
}

/**
 * CSS pour les suggestions
 */
export const suggestionStyles = `
  /* Insertions */
  .suggestion-insertion {
    background-color: rgba(34, 197, 94, 0.2);
    border-bottom: 2px solid rgb(34, 197, 94);
    text-decoration: underline;
    text-decoration-color: rgb(34, 197, 94);
    text-decoration-style: wavy;
  }

  /* Suppressions */
  .suggestion-deletion {
    background-color: rgba(239, 68, 68, 0.2);
    text-decoration: line-through;
    text-decoration-color: rgb(239, 68, 68);
    color: rgb(156, 163, 175);
  }

  /* Remplacements */
  .suggestion-replacement {
    position: relative;
  }

  .suggestion-replacement::after {
    content: attr(data-suggested);
    position: absolute;
    left: 0;
    top: 100%;
    background: rgba(139, 92, 246, 0.9);
    color: white;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
    z-index: 10;
    opacity: 0;
    transition: opacity 0.15s ease;
    pointer-events: none;
  }

  .suggestion-replacement:hover::after {
    opacity: 1;
  }

  /* Tooltip d'action */
  .suggestion-tooltip {
    position: absolute;
    top: -2rem;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 4px;
    padding: 4px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 20;
    animation: tooltipFadeIn 0.15s ease-out;
  }

  .suggestion-tooltip button {
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }

  .suggestion-tooltip button.accept {
    background: rgb(34, 197, 94);
    color: white;
  }

  .suggestion-tooltip button.accept:hover {
    background: rgb(22, 163, 74);
  }

  .suggestion-tooltip button.reject {
    background: rgb(239, 68, 68);
    color: white;
  }

  .suggestion-tooltip button.reject:hover {
    background: rgb(220, 38, 38);
  }

  @keyframes tooltipFadeIn {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(5px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }
`;

/**
 * Exemple d'implémentation avec Tiptap:
 * 
 * import { Mark } from '@tiptap/core';
 * import { Plugin } from 'prosemirror-state';
 * 
 * export const SuggestionMark = Mark.create({
 *   name: 'suggestion',
 * 
 *   addAttributes() {
 *     return {
 *       suggestionId: { default: null },
 *       type: { default: 'insertion' },
 *       originalText: { default: null },
 *       suggestedText: { default: null },
 *       userId: { default: null },
 *       userName: { default: null },
 *       createdAt: { default: null },
 *     };
 *   },
 * 
 *   parseHTML() {
 *     return [{ tag: 'span[data-suggestion-id]' }];
 *   },
 * 
 *   renderHTML({ HTMLAttributes }) {
 *     return [
 *       'span',
 *       {
 *         class: `suggestion-${HTMLAttributes.type}`,
 *         'data-suggestion-id': HTMLAttributes.suggestionId,
 *         'data-suggested': HTMLAttributes.suggestedText,
 *       },
 *       0,
 *     ];
 *   },
 * 
 *   addCommands() {
 *     return {
 *       setSuggestion: (attrs: Partial<SuggestionMarkAttributes>) => ({ commands }) => {
 *         return commands.setMark(this.name, {
 *           ...attrs,
 *           suggestionId: generateSuggestionId(),
 *           createdAt: new Date().toISOString(),
 *         });
 *       },
 *       acceptSuggestion: (suggestionId: string) => ({ tr, state }) => {
 *         // Implémenter l'acceptation
 *         return true;
 *       },
 *       rejectSuggestion: (suggestionId: string) => ({ tr, state }) => {
 *         // Implémenter le rejet
 *         return true;
 *       },
 *     };
 *   },
 * });
 */

/**
 * Génère un ID unique pour une suggestion
 */
export function generateSuggestionId(): string {
  return `sug_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Détermine le type de suggestion basé sur le changement
 */
export function getSuggestionType(
  originalText: string | null,
  suggestedText: string | null
): SuggestionType {
  if (!originalText && suggestedText) return "insertion";
  if (originalText && !suggestedText) return "deletion";
  return "replacement";
}

/**
 * Crée un diff visuel entre deux textes
 */
export function createDiff(original: string, suggested: string): string {
  // Implémentation simplifiée
  // Pour une implémentation complète, utiliser une bibliothèque comme 'diff'
  if (!original) return `+ ${suggested}`;
  if (!suggested) return `- ${original}`;
  return `${original} → ${suggested}`;
}


