"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  Plus, 
  Users, 
  FileText, 
  Clock, 
  Loader2,
  FolderOpen,
  Sparkles
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { formatRelativeTime } from "@/lib/coedition/utils";
import { ProjectCard } from "@/components/coedition/ProjectCard";

export default function CoeditionPage() {
  const { projects, loading, uiState, fetchProjects } = useCoeditionStore();

  useEffect(() => {
    if (uiState === "loading") {
      fetchProjects();
    }
  }, [uiState, fetchProjects]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-text-muted">Chargement de vos projets...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-semibold text-text-primary flex items-center gap-3">
              <Users className="w-8 h-8 text-indigo-500" />
              Co-édition
            </h1>
            <p className="text-text-muted mt-1">
              Créez et collaborez sur des projets d&apos;écriture en temps réel
            </p>
          </div>

          <Link
            href="/coedition/new"
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/20"
          >
            <Plus className="w-5 h-5" />
            <span>Nouveau projet</span>
          </Link>
        </div>
      </motion.div>

      {/* Empty state */}
      <AnimatePresence mode="wait">
        {projects.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center mb-6">
              <FolderOpen className="w-12 h-12 text-indigo-500" />
            </div>
            <h2 className="text-xl font-display font-semibold text-text-primary mb-2">
              Aucun projet pour l&apos;instant
            </h2>
            <p className="text-text-muted max-w-md mb-8">
              Créez votre premier projet collaboratif et invitez des personnes 
              à écrire avec vous en temps réel.
            </p>
            <Link
              href="/coedition/new"
              className="flex items-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-medium transition-colors"
            >
              <Sparkles className="w-5 h-5" />
              <span>Créer mon premier projet</span>
            </Link>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Stats rapides */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-indigo-100/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                    <FolderOpen className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-text-primary">{projects.length}</p>
                    <p className="text-sm text-text-muted">Projets</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-violet-100/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-text-primary">
                      {projects.reduce((acc, p) => acc + (p.document_count || 0), 0)}
                    </p>
                    <p className="text-sm text-text-muted">Documents</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-pink-100/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center">
                    <Users className="w-5 h-5 text-pink-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-text-primary">
                      {projects.reduce((acc, p) => acc + (p.member_count || 0), 0)}
                    </p>
                    <p className="text-sm text-text-muted">Collaborateurs</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Liste des projets */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ProjectCard project={project} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

