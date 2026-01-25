/**
 * Extensions Tiptap pour la collaboration
 * 
 * Ces extensions intègrent Y.js avec Tiptap pour la synchronisation temps réel.
 * 
 * Pour activer:
 * npm install @tiptap/extension-collaboration @tiptap/extension-collaboration-cursor
 */

/**
 * Configuration pour l'extension Collaboration
 */
export interface CollaborationConfig {
  /**
   * Le document Y.js partagé
   */
  document: unknown; // Y.Doc
  
  /**
   * Le fragment à synchroniser (par défaut: 'default')
   */
  fragment?: string;
}

/**
 * Configuration pour l'extension CollaborationCursor
 */
export interface CollaborationCursorConfig {
  /**
   * Le provider pour la synchronisation (Supabase, WebSocket, etc.)
   */
  provider: unknown;
  
  /**
   * Informations sur l'utilisateur courant
   */
  user: {
    name: string;
    color: string;
    avatar?: string;
  };
  
  /**
   * Fonction de rendu personnalisée pour le curseur
   */
  render?: (user: { name: string; color: string }) => HTMLElement;
}

/**
 * Crée un élément de curseur avec le style Kaika
 */
export function renderCursor(user: { name: string; color: string }): HTMLElement {
  const cursor = document.createElement("span");
  cursor.className = "collaboration-cursor";
  cursor.style.cssText = `
    position: relative;
    margin-left: -1px;
    margin-right: -1px;
    border-left: 2px solid ${user.color};
    pointer-events: none;
    word-break: normal;
  `;

  const label = document.createElement("div");
  label.className = "collaboration-cursor-label";
  label.style.cssText = `
    position: absolute;
    top: -1.4em;
    left: -1px;
    font-size: 12px;
    font-weight: 500;
    font-family: var(--font-outfit);
    color: white;
    background-color: ${user.color};
    padding: 2px 6px;
    border-radius: 6px 6px 6px 0;
    white-space: nowrap;
    user-select: none;
    z-index: 10;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    animation: cursorFadeIn 0.15s ease-out;
  `;
  label.textContent = user.name;
  cursor.appendChild(label);

  return cursor;
}

/**
 * CSS pour les curseurs collaboratifs
 */
export const collaborationStyles = `
  @keyframes cursorFadeIn {
    from {
      opacity: 0;
      transform: translateY(5px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .collaboration-cursor-label {
    transition: opacity 0.15s ease;
  }

  .ProseMirror .collaboration-cursor.is-inactive .collaboration-cursor-label {
    opacity: 0;
  }

  /* Selection des autres utilisateurs */
  .ProseMirror .collaboration-selection {
    background-color: var(--selection-color, rgba(99, 102, 241, 0.2));
  }
`;

/**
 * Exemple d'utilisation avec Tiptap:
 * 
 * import { useEditor } from '@tiptap/react';
 * import StarterKit from '@tiptap/starter-kit';
 * import Collaboration from '@tiptap/extension-collaboration';
 * import CollaborationCursor from '@tiptap/extension-collaboration-cursor';
 * import * as Y from 'yjs';
 * import { SupabaseProvider, getCursorColor } from './provider';
 * 
 * const ydoc = new Y.Doc();
 * const provider = new SupabaseProvider({
 *   documentId: 'xxx',
 *   userId: 'yyy',
 *   userName: 'John',
 *   userColor: getCursorColor('yyy'),
 * });
 * 
 * await provider.connect(ydoc, new Y.Awareness(ydoc));
 * 
 * const editor = useEditor({
 *   extensions: [
 *     StarterKit.configure({
 *       history: false, // Désactiver l'historique local car Y.js gère ça
 *     }),
 *     Collaboration.configure({
 *       document: ydoc,
 *     }),
 *     CollaborationCursor.configure({
 *       provider,
 *       user: {
 *         name: 'John',
 *         color: getCursorColor('yyy'),
 *       },
 *       render: renderCursor,
 *     }),
 *   ],
 * });
 */


