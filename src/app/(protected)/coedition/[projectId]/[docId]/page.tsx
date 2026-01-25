"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Loader2,
  Cloud,
  Check,
  Clock,
  Users,
  MessageSquare,
  History,
  Edit3,
  Eye,
  PenTool
} from "lucide-react";
import { useCoeditionStore, useCoeditionEditor, useCoeditionPermissions } from "@/lib/stores/coedition";
import { formatRelativeTime } from "@/lib/coedition/utils";
import { CollaborativeEditor } from "@/components/coedition/CollaborativeEditor";
import { PresenceList } from "@/components/coedition/PresenceList";
import { CommentPanel } from "@/components/coedition/CommentPanel";
import { VersionPanel } from "@/components/coedition/VersionPanel";

type RightPanel = "none" | "comments" | "versions";

export default function DocumentPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const docId = params.docId as string;
  
  const { 
    currentProject,
    currentDocument,
    presence,
    comments,
    loading,
    fetchProject,
    fetchDocument,
    subscribeToPresence,
    subscribeToDocumentChanges,
  } = useCoeditionStore();

  const {
    editorMode,
    isSaving,
    lastSavedAt,
    setEditorMode,
  } = useCoeditionEditor();

  const { canEdit, canComment } = useCoeditionPermissions();

  const [rightPanel, setRightPanel] = useState<RightPanel>("none");

  // Charger le projet et le document
  useEffect(() => {
    if (projectId && docId) {
      fetchProject(projectId);
      fetchDocument(docId);
    }
  }, [projectId, docId, fetchProject, fetchDocument]);

  // S'abonner aux changements en temps réel
  useEffect(() => {
    if (!docId) return;

    const unsubPresence = subscribeToPresence(docId);
    const unsubDoc = subscribeToDocumentChanges(docId);

    return () => {
      unsubPresence();
      unsubDoc();
    };
  }, [docId, subscribeToPresence, subscribeToDocumentChanges]);

  const togglePanel = useCallback((panel: RightPanel) => {
    setRightPanel((current) => current === panel ? "none" : panel);
  }, []);

  if (loading || !currentDocument || !currentProject) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-text-muted">Chargement du document...</p>
        </motion.div>
      </div>
    );
  }

  const unresolvedComments = comments.filter(c => !c.is_resolved).length;

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="flex-none border-b border-cream-200 bg-white/95 backdrop-blur-sm z-10">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Navigation */}
          <div className="flex items-center gap-4">
            <Link
              href={`/coedition/${projectId}`}
              className="p-2 hover:bg-cream-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-text-muted" />
            </Link>
            
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-semibold text-text-primary">
                  {currentDocument.title}
                </h1>
                <span 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: currentProject.cover_color }}
                />
              </div>
              <p className="text-xs text-text-muted">
                {currentProject.title}
              </p>
            </div>
          </div>

          {/* Centre - Status de sauvegarde */}
          <div className="flex items-center gap-4">
            <AnimatePresence mode="wait">
              {isSaving ? (
                <motion.div
                  key="saving"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5 text-xs text-text-muted"
                >
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Sauvegarde...</span>
                </motion.div>
              ) : lastSavedAt ? (
                <motion.div
                  key="saved"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5 text-xs text-emerald-600"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Sauvegardé</span>
                </motion.div>
              ) : (
                <motion.div
                  key="cloud"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5 text-xs text-text-light"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Brouillon</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Présence */}
            <PresenceList users={presence} />
          </div>

          {/* Actions droite */}
          <div className="flex items-center gap-2">
            {/* Mode d'édition */}
            {canEdit && (
              <div className="flex items-center bg-cream-100 rounded-lg p-1">
                <button
                  onClick={() => setEditorMode("edit")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    editorMode === "edit"
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-text-muted hover:text-text-primary"
                  }`}
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Édition</span>
                </button>
                <button
                  onClick={() => setEditorMode("suggest")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    editorMode === "suggest"
                      ? "bg-white text-amber-600 shadow-sm"
                      : "text-text-muted hover:text-text-primary"
                  }`}
                >
                  <PenTool className="w-4 h-4" />
                  <span>Suggestion</span>
                </button>
              </div>
            )}

            {!canEdit && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-cream-100 rounded-lg text-sm text-text-muted">
                <Eye className="w-4 h-4" />
                <span>Lecture seule</span>
              </div>
            )}

            {/* Panneaux latéraux */}
            <div className="flex items-center gap-1 ml-2">
              {canComment && (
                <button
                  onClick={() => togglePanel("comments")}
                  className={`relative p-2 rounded-lg transition-colors ${
                    rightPanel === "comments"
                      ? "bg-indigo-100 text-indigo-600"
                      : "hover:bg-cream-100 text-text-muted"
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                  {unresolvedComments > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unresolvedComments}
                    </span>
                  )}
                </button>
              )}
              <button
                onClick={() => togglePanel("versions")}
                className={`p-2 rounded-lg transition-colors ${
                  rightPanel === "versions"
                    ? "bg-indigo-100 text-indigo-600"
                    : "hover:bg-cream-100 text-text-muted"
                }`}
              >
                <History className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <div className="flex-1 flex overflow-hidden">
        {/* Éditeur */}
        <main className={`flex-1 overflow-hidden transition-all ${
          rightPanel !== "none" ? "mr-80" : ""
        }`}>
          <CollaborativeEditor
            document={currentDocument}
            readOnly={!canEdit}
            mode={editorMode}
          />
        </main>

        {/* Panneau latéral */}
        <AnimatePresence>
          {rightPanel !== "none" && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="fixed right-0 top-[73px] bottom-0 w-80 border-l border-cream-200 bg-white overflow-hidden"
            >
              {rightPanel === "comments" && (
                <CommentPanel 
                  documentId={docId}
                  onClose={() => setRightPanel("none")}
                />
              )}
              {rightPanel === "versions" && (
                <VersionPanel 
                  documentId={docId}
                  onClose={() => setRightPanel("none")}
                />
              )}
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}


