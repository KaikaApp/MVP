"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Plus, 
  FileText, 
  Users2, 
  Settings,
  Loader2,
  Share2,
  Clock,
  MoreVertical,
  Trash2,
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { formatRelativeTime } from "@/lib/coedition/utils";
import { DocumentCard } from "@/components/coedition/DocumentCard";
import { MemberList } from "@/components/coedition/MemberList";
import { InviteModal } from "@/components/coedition/InviteModal";
import { CoeditionLoader, COVER_PATTERN, menuItemClass, menuSurfaceClass } from "@/components/coedition/m3-ui";
import { Button } from "@/components/m3/ui/button";
import { ShapeBadge, enterUp, effectsDefault, spatialFast } from "@/components/m3";
import { cn } from "@/lib/utils";

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  
  const { 
    currentProject, 
    documents, 
    currentProjectMembers,
    currentUserRole,
    loading,
    fetchProject,
    createDocument,
    deleteProject,
  } = useCoeditionStore();

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isCreatingDoc, setIsCreatingDoc] = useState(false);

  useEffect(() => {
    if (projectId) {
      fetchProject(projectId);
    }
  }, [projectId, fetchProject]);

  const handleCreateDocument = async () => {
    setIsCreatingDoc(true);
    const docId = await createDocument({
      project_id: projectId,
      title: "Nouveau document",
    });
    setIsCreatingDoc(false);
    
    if (docId) {
      router.push(`/coedition/${projectId}/${docId}`);
    }
  };

  const handleDeleteProject = async () => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce projet ? Cette action est irréversible.")) {
      return;
    }
    
    const success = await deleteProject(projectId);
    if (success) {
      router.push("/coedition");
    }
  };

  if (loading || !currentProject) {
    return <CoeditionLoader label="Chargement du projet..." />;
  }

  const isOwner = currentUserRole === "owner";
  const canEdit = isOwner || currentUserRole === "editor";

  const chipClass =
    "flex h-8 items-center gap-2 rounded-full bg-m3-surface/90 px-3 type-label-l text-m3-on-surface";

  return (
    <div className="pb-24">
      {/* Retour */}
      <motion.div className="mb-4" {...enterUp(0, 12)}>
        <Link
          href="/coedition"
          className="state-layer group inline-flex h-10 items-center gap-2 rounded-full pl-3 pr-4 type-label-l text-m3-on-surface-variant"
        >
          <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
          <span>Tous les projets</span>
        </Link>
      </motion.div>

      {/* En-tête à la couleur du projet */}
      <motion.header className="mb-10" {...enterUp(0.05, 16)}>
        <div 
          className="relative rounded-[28px] elev-2"
          style={{ backgroundColor: currentProject.cover_color }}
        >
          <div className="absolute inset-0 overflow-hidden rounded-[28px]" aria-hidden="true">
            {/* Motif décoratif */}
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: COVER_PATTERN }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
            {/* Cercle décoratif */}
            <div 
              className="absolute -bottom-20 -right-20 h-80 w-80 rounded-full opacity-20"
              style={{ backgroundColor: "rgba(255,255,255,0.3)" }}
            />
          </div>
          
          <div className="relative z-10 p-6 sm:p-8 md:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <h1 className="mb-3 break-words type-display-m text-white">
                  {currentProject.title}
                </h1>
                {currentProject.description && (
                  <p className="max-w-2xl type-body-l text-white/85">
                    {currentProject.description}
                  </p>
                )}
                
                {/* Statistiques */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className={chipClass}>
                    <FileText className="h-4 w-4 text-m3-primary" aria-hidden="true" />
                    <span>{documents.length} document{documents.length !== 1 ? "s" : ""}</span>
                  </span>
                  <span className={chipClass}>
                    <Users2 className="h-4 w-4 text-m3-primary" aria-hidden="true" />
                    <span>{currentProjectMembers.length} membre{currentProjectMembers.length !== 1 ? "s" : ""}</span>
                  </span>
                  <span className="flex items-center gap-2 px-1 type-body-m text-white/80">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>Modifié {formatRelativeTime(currentProject.updated_at)}</span>
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                {isOwner && (
                  <Button
                    type="button"
                    size="lg"
                    onClick={() => setShowInviteModal(true)}
                    className="bg-m3-surface-container-high text-m3-on-surface"
                  >
                    <Share2 aria-hidden="true" />
                    <span>Inviter</span>
                  </Button>
                )}

                {isOwner && (
                  <div className="relative">
                    <motion.button
                      type="button"
                      onClick={() => setShowMenu(!showMenu)}
                      aria-label="Options du projet"
                      aria-haspopup="menu"
                      aria-expanded={showMenu}
                      className={cn(
                        "state-layer flex h-12 w-12 items-center justify-center rounded-full transition-colors",
                        showMenu
                          ? "bg-m3-secondary-container text-m3-on-secondary-container"
                          : "bg-m3-surface-container-high text-m3-on-surface-variant"
                      )}
                      whileTap={{ scale: 0.9 }}
                      transition={spatialFast}
                    >
                      <MoreVertical className="h-5 w-5" aria-hidden="true" />
                    </motion.button>

                    <AnimatePresence>
                      {showMenu && (
                        <motion.div
                          role="menu"
                          aria-label="Actions du projet"
                          initial={{ opacity: 0, y: -8, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.95 }}
                          transition={spatialFast}
                          style={{ transformOrigin: "top right" }}
                          className={cn(menuSurfaceClass, "w-56")}
                        >
                          <Link
                            href={`/coedition/${projectId}/settings`}
                            role="menuitem"
                            className={menuItemClass}
                            onClick={() => setShowMenu(false)}
                          >
                            <Settings className="h-5 w-5 text-m3-on-surface-variant" aria-hidden="true" />
                            <span>Paramètres</span>
                          </Link>
                          <div className="my-1 h-px bg-m3-outline-variant" role="separator" />
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setShowMenu(false);
                              handleDeleteProject();
                            }}
                            className={cn(menuItemClass, "text-m3-error")}
                          >
                            <Trash2 className="h-5 w-5" aria-hidden="true" />
                            <span>Supprimer le projet</span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Documents - Zone principale */}
        <motion.section 
          className="space-y-5 lg:col-span-2"
          aria-labelledby="coedition-docs-title"
          {...enterUp(0.12)}
        >
          <div className="flex items-center justify-between gap-4">
            <h2 id="coedition-docs-title" className="type-headline-s text-m3-on-surface">
              Documents
            </h2>
            {canEdit && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleCreateDocument}
                disabled={isCreatingDoc}
                aria-busy={isCreatingDoc || undefined}
              >
                {isCreatingDoc ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Plus aria-hidden="true" />
                )}
                <span>Nouveau</span>
              </Button>
            )}
          </div>

          <AnimatePresence mode="popLayout">
            {documents.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ scale: spatialFast, opacity: effectsDefault }}
                className="rounded-[28px] bg-m3-surface-container-low px-6 py-12 text-center"
              >
                <motion.div className="mx-auto mb-6 w-fit" initial="rest" animate="rest" whileHover="hover">
                  <ShapeBadge shape="cookie12" hoverShape="flower" tone="secondary" className="h-20 w-20">
                    <FileText className="h-9 w-9" aria-hidden="true" />
                  </ShapeBadge>
                </motion.div>
                <h3 className="mb-2 type-title-l text-m3-on-surface">
                  Aucun document encore
                </h3>
                <p className="mx-auto mb-6 max-w-sm type-body-m text-m3-on-surface-variant">
                  Créez votre premier document pour commencer à écrire avec votre équipe.
                </p>
                {canEdit && (
                  <Button
                    type="button"
                    size="lg"
                    onClick={handleCreateDocument}
                    disabled={isCreatingDoc}
                  >
                    <Plus aria-hidden="true" />
                    <span>Créer un document</span>
                  </Button>
                )}
              </motion.div>
            ) : (
              <div className="space-y-3">
                {documents.map((doc, index) => (
                  <motion.div
                    key={doc.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{
                      y: { ...spatialFast, delay: index * 0.05 },
                      x: spatialFast,
                      opacity: { ...effectsDefault, delay: index * 0.05 },
                    }}
                  >
                    <DocumentCard 
                      document={doc} 
                      projectId={projectId}
                      canEdit={canEdit}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </motion.section>

        {/* Barre latérale - Membres */}
        <motion.aside 
          className="space-y-5"
          aria-labelledby="coedition-team-title"
          {...enterUp(0.18)}
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="coedition-team-title" className="type-headline-s text-m3-on-surface">
              Équipe
            </h2>
            <span className="type-label-l text-m3-on-surface-variant">
              {currentProjectMembers.length} membre{currentProjectMembers.length > 1 ? "s" : ""}
            </span>
          </div>
          <MemberList 
            members={currentProjectMembers} 
            isOwner={isOwner}
            projectId={projectId}
          />
        </motion.aside>
      </div>

      {/* Modal d'invitation */}
      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        projectId={projectId}
      />
    </div>
  );
}
