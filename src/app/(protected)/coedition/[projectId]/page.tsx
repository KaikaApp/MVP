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
  Feather,
  ChevronRight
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
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-xl shadow-violet-500/25">
              <Feather className="w-8 h-8 text-white" />
            </div>
            <motion.div 
              className="absolute -inset-2 rounded-3xl border-2 border-violet-400/30"
              animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
          <div className="text-center">
            <Loader2 className="w-5 h-5 text-violet-500 animate-spin mx-auto mb-2" />
            <p className="text-slate-500 font-medium">Chargement du projet...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  const isOwner = currentUserRole === "owner";
  const canEdit = isOwner || currentUserRole === "editor";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Header avec couleur du projet */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <Link
          href="/coedition"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Tous les projets</span>
        </Link>

        <div 
          className="relative rounded-3xl overflow-hidden shadow-2xl"
          style={{ backgroundColor: currentProject.cover_color }}
        >
          {/* Pattern décoratif */}
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
          
          {/* Cercle décoratif */}
          <div 
            className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full opacity-20"
            style={{ backgroundColor: "rgba(255,255,255,0.3)" }}
          />
          
          <div className="relative z-10 p-8 md:p-10">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div>
                <motion.h1 
                  className="text-3xl md:text-4xl font-display font-semibold text-white mb-3"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  {currentProject.title}
                </motion.h1>
                {currentProject.description && (
                  <motion.p 
                    className="text-white/80 max-w-2xl leading-relaxed"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                  >
                    {currentProject.description}
                  </motion.p>
                )}
                
                {/* Stats */}
                <motion.div 
                  className="flex flex-wrap items-center gap-4 mt-5"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-white/15 backdrop-blur-sm rounded-full text-white/90 text-sm">
                    <FileText className="w-4 h-4" />
                    <span>{documents.length} document{documents.length !== 1 ? "s" : ""}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-white/15 backdrop-blur-sm rounded-full text-white/90 text-sm">
                    <Users2 className="w-4 h-4" />
                    <span>{currentProjectMembers.length} membre{currentProjectMembers.length !== 1 ? "s" : ""}</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/70 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>Modifié {formatRelativeTime(currentProject.updated_at)}</span>
                  </div>
                </motion.div>
              </div>

              {/* Actions */}
              <motion.div 
                className="flex items-center gap-3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 }}
              >
                {isOwner && (
                  <button
                    onClick={() => setShowInviteModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl font-semibold transition-all backdrop-blur-sm hover:scale-105"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Inviter</span>
                  </button>
                )}

                {isOwner && (
                  <div className="relative">
                    <button
                      onClick={() => setShowMenu(!showMenu)}
                      className="p-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all backdrop-blur-sm"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>

                    <AnimatePresence>
                      {showMenu && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-20"
                        >
                          <Link
                            href={`/coedition/${projectId}/settings`}
                            className="flex items-center gap-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 transition-colors"
                            onClick={() => setShowMenu(false)}
                          >
                            <Settings className="w-4 h-4" />
                            <span>Paramètres</span>
                          </Link>
                          <div className="h-px bg-slate-100 my-1" />
                          <button
                            onClick={() => {
                              setShowMenu(false);
                              handleDeleteProject();
                            }}
                            className="flex items-center gap-3 px-4 py-2.5 text-rose-600 hover:bg-rose-50 transition-colors w-full"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Supprimer le projet</span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Documents - Zone principale */}
        <motion.section 
          className="lg:col-span-2 space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-semibold text-slate-800">
              Documents
            </h2>
            {canEdit && (
              <button
                onClick={handleCreateDocument}
                disabled={isCreatingDoc}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:from-slate-300 disabled:to-slate-300 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-violet-500/20"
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
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/70 backdrop-blur-xl rounded-2xl p-12 text-center border border-slate-200/50 shadow-xl"
              >
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center mx-auto mb-6">
                  <FileText className="w-10 h-10 text-violet-500" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">
                  Aucun document encore
                </h3>
                <p className="text-slate-500 mb-6 max-w-sm mx-auto">
                  Créez votre premier document pour commencer à écrire avec votre équipe.
                </p>
                {canEdit && (
                  <button
                    onClick={handleCreateDocument}
                    disabled={isCreatingDoc}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-violet-500/20"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Créer un document</span>
                  </button>
                )}
              </motion.div>
            ) : (
              <div className="space-y-4">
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
        </motion.section>

        {/* Sidebar - Membres */}
        <motion.aside 
          className="space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-semibold text-slate-800">
              Équipe
            </h2>
            <span className="text-sm text-slate-500">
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
