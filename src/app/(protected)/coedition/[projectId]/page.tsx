"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Plus, 
  FileText, 
  Users, 
  Settings,
  Loader2,
  Share2,
  Clock,
  MoreVertical,
  Trash2,
  Edit3
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { formatRelativeTime } from "@/lib/coedition/utils";
import { DocumentCard } from "@/components/coedition/DocumentCard";
import { MemberList } from "@/components/coedition/MemberList";
import { InviteModal } from "@/components/coedition/InviteModal";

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
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-text-muted">Chargement du projet...</p>
        </motion.div>
      </div>
    );
  }

  const isOwner = currentUserRole === "owner";
  const canEdit = isOwner || currentUserRole === "editor";

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header avec couleur du projet */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <Link
          href="/coedition"
          className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Tous les projets</span>
        </Link>

        <div 
          className="rounded-2xl p-6 relative overflow-hidden"
          style={{ backgroundColor: currentProject.cover_color }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-display font-semibold text-white">
                {currentProject.title}
              </h1>
              {currentProject.description && (
                <p className="text-white/80 mt-2 max-w-2xl">
                  {currentProject.description}
                </p>
              )}
              <div className="flex items-center gap-4 mt-4 text-white/70 text-sm">
                <span className="flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  {documents.length} document{documents.length !== 1 ? "s" : ""}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {currentProjectMembers.length} membre{currentProjectMembers.length !== 1 ? "s" : ""}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Modifié {formatRelativeTime(currentProject.updated_at)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isOwner && (
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl font-medium transition-colors backdrop-blur-sm"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Inviter</span>
                </button>
              )}

              {isOwner && (
                <div className="relative">
                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-colors backdrop-blur-sm"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>

                  <AnimatePresence>
                    {showMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-cream-200 py-1 z-20"
                      >
                        <Link
                          href={`/coedition/${projectId}/settings`}
                          className="flex items-center gap-2 px-4 py-2 text-text-primary hover:bg-cream-50 transition-colors"
                          onClick={() => setShowMenu(false)}
                        >
                          <Settings className="w-4 h-4" />
                          <span>Paramètres</span>
                        </Link>
                        <button
                          onClick={() => {
                            setShowMenu(false);
                            handleDeleteProject();
                          }}
                          className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors w-full"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Supprimer</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Documents */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-semibold text-text-primary">
              Documents
            </h2>
            {canEdit && (
              <button
                onClick={handleCreateDocument}
                disabled={isCreatingDoc}
                className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 text-white rounded-lg text-sm font-medium transition-colors"
              >
                {isCreatingDoc ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>Nouveau</span>
              </button>
            )}
          </div>

          <AnimatePresence mode="popLayout">
            {documents.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 text-center border border-cream-200/50"
              >
                <FileText className="w-12 h-12 text-text-light mx-auto mb-4" />
                <p className="text-text-muted mb-4">Aucun document dans ce projet</p>
                {canEdit && (
                  <button
                    onClick={handleCreateDocument}
                    disabled={isCreatingDoc}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-medium transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Créer un document</span>
                  </button>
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
                    transition={{ delay: index * 0.05 }}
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
        </div>

        {/* Sidebar - Membres */}
        <div className="space-y-4">
          <h2 className="text-lg font-display font-semibold text-text-primary">
            Équipe
          </h2>
          <MemberList 
            members={currentProjectMembers} 
            isOwner={isOwner}
            projectId={projectId}
          />
        </div>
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

