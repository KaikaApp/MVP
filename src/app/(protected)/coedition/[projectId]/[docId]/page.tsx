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
import { CoeditionLoader } from "@/components/coedition/m3-ui";
import { effectsDefault, enterUp, spatialDefault, spatialFast } from "@/components/m3";
import { cn } from "@/lib/utils";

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
    return <CoeditionLoader label="Chargement du document..." />;
  }

  const unresolvedComments = comments.filter(c => !c.is_resolved).length;

  const panelButtonClass = (active: boolean) =>
    cn(
      "state-layer relative inline-flex h-10 w-10 items-center justify-center transition-[border-radius,background-color,color] duration-300 ease-[cubic-bezier(0.2,0,0,1)]",
      active
        ? "rounded-[12px] bg-m3-secondary-container text-m3-on-secondary-container"
        : "rounded-full text-m3-on-surface-variant"
    );

  const modeButtonClass = (active: boolean) =>
    cn(
      "state-layer flex h-10 items-center gap-1.5 px-3 type-label-l transition-colors sm:px-4",
      active
        ? "bg-m3-secondary-container text-m3-on-secondary-container"
        : "text-m3-on-surface-variant"
    );

  return (
    <motion.div
      className="flex h-[calc(100dvh-7rem)] min-h-[32rem] flex-col overflow-hidden rounded-[28px] bg-m3-surface-container-low text-m3-on-surface elev-1 lg:h-[calc(100dvh-4rem)]"
      {...enterUp(0, 16)}
    >
      {/* En-tête */}
      <header className="z-10 flex-none border-b border-m3-outline-variant/60 bg-m3-surface-container">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-2 sm:px-4">
          {/* Navigation */}
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <Link
              href={`/coedition/${projectId}`}
              className="state-layer flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-m3-on-surface-variant"
              aria-label={`Retour au projet ${currentProject.title}`}
              title="Retour au projet"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </Link>
            
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h1 className="min-w-0 truncate type-title-l text-m3-on-surface">
                  {currentDocument.title}
                </h1>
                <span 
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: currentProject.cover_color }}
                  aria-hidden="true"
                />
              </div>
              <p className="truncate type-body-s text-m3-on-surface-variant">
                {currentProject.title}
              </p>
            </div>
          </div>

          {/* Centre - État de sauvegarde et présence */}
          <div className="flex items-center gap-3">
            <div className="min-w-[6.5rem]" role="status" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                {isSaving ? (
                  <motion.span
                    key="saving"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ y: spatialFast, opacity: effectsDefault }}
                    className="flex h-8 items-center gap-1.5 rounded-full bg-m3-surface-container-highest px-3 type-label-m text-m3-on-surface-variant"
                  >
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Sauvegarde...</span>
                  </motion.span>
                ) : lastSavedAt ? (
                  <motion.span
                    key="saved"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ y: spatialFast, opacity: effectsDefault }}
                    className="flex h-8 items-center gap-1.5 rounded-full bg-m3-success-container px-3 type-label-m text-m3-on-success-container"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sauvegardé</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="cloud"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ y: spatialFast, opacity: effectsDefault }}
                    className="flex h-8 items-center gap-1.5 rounded-full px-3 type-label-m text-m3-on-surface-variant"
                  >
                    <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Brouillon</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {/* Présence */}
            <PresenceList users={presence} />
          </div>

          {/* Actions droite */}
          <div className="flex items-center gap-2">
            {/* Mode d'édition (bouton segmenté M3) */}
            {canEdit && (
              <div
                className="flex items-center overflow-hidden rounded-full border border-m3-outline-variant"
                role="group"
                aria-label="Mode d'écriture"
              >
                <button
                  type="button"
                  onClick={() => setEditorMode("edit")}
                  aria-pressed={editorMode === "edit"}
                  className={modeButtonClass(editorMode === "edit")}
                >
                  {editorMode === "edit" ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Édition</span>
                </button>
                <span className="h-10 w-px bg-m3-outline-variant" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setEditorMode("suggest")}
                  aria-pressed={editorMode === "suggest"}
                  className={modeButtonClass(editorMode === "suggest")}
                >
                  {editorMode === "suggest" ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <PenTool className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Suggestion</span>
                </button>
              </div>
            )}

            {!canEdit && (
              <span className="flex h-8 items-center gap-1.5 rounded-full bg-m3-surface-container-highest px-3 type-label-m text-m3-on-surface-variant">
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Lecture seule</span>
              </span>
            )}

            {/* Panneaux latéraux */}
            <div className="ml-1 flex items-center gap-1">
              {canComment && (
                <button
                  type="button"
                  onClick={() => togglePanel("comments")}
                  aria-label={
                    unresolvedComments > 0
                      ? `Commentaires (${unresolvedComments} non résolus)`
                      : "Commentaires"
                  }
                  aria-pressed={rightPanel === "comments"}
                  title="Commentaires"
                  className={panelButtonClass(rightPanel === "comments")}
                >
                  <MessageSquare className="h-5 w-5" aria-hidden="true" />
                  {unresolvedComments > 0 && (
                    <span
                      className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-m3-error px-1 type-label-s text-m3-on-error"
                      aria-hidden="true"
                    >
                      {unresolvedComments}
                    </span>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => togglePanel("versions")}
                aria-label="Historique des versions"
                aria-pressed={rightPanel === "versions"}
                title="Historique"
                className={panelButtonClass(rightPanel === "versions")}
              >
                <History className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Éditeur */}
        <section aria-label="Éditeur du document" className="min-w-0 flex-1 overflow-hidden">
          <CollaborativeEditor
            document={currentDocument}
            readOnly={!canEdit}
            mode={editorMode}
          />
        </section>

        {/* Panneau latéral (superposé sur mobile, dans le flux sur grand écran) */}
        <AnimatePresence>
          {rightPanel !== "none" && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ width: spatialDefault, opacity: effectsDefault }}
              className="absolute inset-y-0 right-0 z-20 max-w-full shrink-0 overflow-hidden border-l border-m3-outline-variant/60 bg-m3-surface-container-low elev-3 lg:static lg:!shadow-none"
              aria-label={rightPanel === "comments" ? "Commentaires" : "Historique des versions"}
            >
              <div className="h-full w-80 max-w-[100vw]">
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
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
