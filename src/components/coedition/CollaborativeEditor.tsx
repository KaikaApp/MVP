"use client";

import { useEffect, useCallback, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Highlight from "@tiptap/extension-highlight";
import { useCoeditionStore, useCoeditionEditor } from "@/lib/stores/coedition";
import { debounce, countWords } from "@/lib/coedition/utils";
import { Toolbar } from "./Toolbar";
import { effectsDefault, spatialDefault } from "@/components/m3";
import { cn } from "@/lib/utils";
import type { CoeditionDocument, TiptapContent, EditorMode } from "@/lib/coedition/types";

interface CollaborativeEditorProps {
  document: CoeditionDocument;
  readOnly: boolean;
  mode: EditorMode;
}

/**
 * Éditeur collaboratif avec Tiptap
 * 
 * Pour activer la collaboration temps réel avec Y.js, décommenter les extensions
 * Collaboration et CollaborationCursor ci-dessous.
 */
export function CollaborativeEditor({ document, readOnly, mode }: CollaborativeEditorProps) {
  const { saveDocumentContent, setUnsavedChanges, isSaving, lastSavedAt } = useCoeditionEditor();
  const [wordCount, setWordCount] = useState(document.word_count || 0);

  // Sauvegarde avec debounce
  const debouncedSave = useMemo(
    () =>
      debounce((content: TiptapContent) => {
        saveDocumentContent(content);
      }, 2000),
    [saveDocumentContent]
  );

  // Initialiser l'éditeur Tiptap
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Désactiver history si on utilise Y.js pour la collaboration
        // history: false,
      }),
      Placeholder.configure({
        placeholder: "Commencez à écrire...",
        emptyEditorClass: "is-editor-empty",
      }),
      Highlight.configure({
        multicolor: true,
      }),
      // Pour activer la collaboration temps réel :
      // Collaboration.configure({
      //   document: ydoc,
      // }),
      // CollaborationCursor.configure({
      //   provider: supabaseProvider,
      //   user: { name: userName, color: userColor },
      // }),
    ],
    content: document.content_json,
    editable: !readOnly,
    editorProps: {
      attributes: {
        class: "prose prose-lg prose-indigo max-w-none focus:outline-none min-h-[400px]",
      },
    },
    onUpdate: ({ editor }) => {
      setUnsavedChanges(true);
      const json = editor.getJSON() as TiptapContent;
      debouncedSave(json);
      
      // Mettre à jour le compteur de mots
      const text = editor.getText();
      setWordCount(countWords(text));
    },
  });

  // Mettre à jour le contenu si le document change de l'extérieur
  useEffect(() => {
    if (editor && document.content_json) {
      const currentContent = JSON.stringify(editor.getJSON());
      const newContent = JSON.stringify(document.content_json);
      
      // Ne mettre à jour que si le contenu est différent
      if (currentContent !== newContent) {
        editor.commands.setContent(document.content_json);
      }
    }
  }, [document.content_json, editor]);

  // Mettre à jour le mode editable
  useEffect(() => {
    if (editor) {
      editor.setEditable(!readOnly);
    }
  }, [readOnly, editor]);

  // Raccourci Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        if (editor) {
          const content = editor.getJSON() as TiptapContent;
          saveDocumentContent(content);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editor, saveDocumentContent]);

  // Handlers pour la toolbar
  const handleBold = useCallback(() => editor?.chain().focus().toggleBold().run(), [editor]);
  const handleItalic = useCallback(() => editor?.chain().focus().toggleItalic().run(), [editor]);
  const handleStrike = useCallback(() => editor?.chain().focus().toggleStrike().run(), [editor]);
  const handleHeading1 = useCallback(() => editor?.chain().focus().toggleHeading({ level: 1 }).run(), [editor]);
  const handleHeading2 = useCallback(() => editor?.chain().focus().toggleHeading({ level: 2 }).run(), [editor]);
  const handleHeading3 = useCallback(() => editor?.chain().focus().toggleHeading({ level: 3 }).run(), [editor]);
  const handleBulletList = useCallback(() => editor?.chain().focus().toggleBulletList().run(), [editor]);
  const handleOrderedList = useCallback(() => editor?.chain().focus().toggleOrderedList().run(), [editor]);
  const handleBlockquote = useCallback(() => editor?.chain().focus().toggleBlockquote().run(), [editor]);
  const handleCode = useCallback(() => editor?.chain().focus().toggleCodeBlock().run(), [editor]);
  const handleUndo = useCallback(() => editor?.chain().focus().undo().run(), [editor]);
  const handleRedo = useCallback(() => editor?.chain().focus().redo().run(), [editor]);
  const handleHorizontalRule = useCallback(() => editor?.chain().focus().setHorizontalRule().run(), [editor]);

  if (!editor) {
    return (
      <div className="flex h-full items-center justify-center" role="status">
        <div className="type-body-l text-m3-on-surface-variant motion-safe:animate-pulse">Chargement de l&apos;éditeur...</div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      {!readOnly && (
        <Toolbar
          onBold={handleBold}
          onItalic={handleItalic}
          onStrike={handleStrike}
          onHeading1={handleHeading1}
          onHeading2={handleHeading2}
          onHeading3={handleHeading3}
          onBulletList={handleBulletList}
          onOrderedList={handleOrderedList}
          onBlockquote={handleBlockquote}
          onCode={handleCode}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onHorizontalRule={handleHorizontalRule}
          isBold={editor.isActive("bold")}
          isItalic={editor.isActive("italic")}
          isStrike={editor.isActive("strike")}
          isHeading1={editor.isActive("heading", { level: 1 })}
          isHeading2={editor.isActive("heading", { level: 2 })}
          isHeading3={editor.isActive("heading", { level: 3 })}
          isBulletList={editor.isActive("bulletList")}
          isOrderedList={editor.isActive("orderedList")}
          isBlockquote={editor.isActive("blockquote")}
          isCode={editor.isActive("codeBlock")}
          canUndo={editor.can().undo()}
          canRedo={editor.can().redo()}
          disabled={readOnly}
        />
      )}

      {/* Indicateur de mode suggestion */}
      {mode === "suggest" && !readOnly && (
        <div
          className="flex items-center gap-2 border-b border-m3-outline-variant/60 bg-m3-tertiary-container px-4 py-2 type-body-s text-m3-on-tertiary-container"
          role="status"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-m3-tertiary motion-safe:animate-pulse" aria-hidden="true" />
          Mode suggestion actif - Vos modifications seront proposées pour validation
        </div>
      )}

      {/* Zone d'écriture : papier clair, lisible quel que soit le thème */}
      <div className="flex-1 overflow-y-auto bg-m3-surface-container-low px-3 py-4 sm:px-6 sm:py-8">
        <motion.div
          className="m3-paper mx-auto max-w-3xl rounded-[24px] px-5 py-6 sm:px-10 sm:py-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ y: spatialDefault, opacity: effectsDefault }}
        >
          <EditorContent 
            editor={editor} 
            className={cn(mode === "suggest" && "border-l-4 border-m3-tertiary pl-4")}
          />
        </motion.div>
      </div>

      {/* Barre de statut */}
      <div className="flex items-center justify-between gap-3 border-t border-m3-outline-variant/60 bg-m3-surface-container px-4 py-2 type-label-m text-m3-on-surface-variant">
        <span className="tabular-nums">{wordCount} mots</span>
        <span>
          {isSaving
            ? "Sauvegarde en cours..."
            : lastSavedAt
            ? `Dernière sauvegarde ${lastSavedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`
            : "Non sauvegardé"}
        </span>
      </div>
    </div>
  );
}
