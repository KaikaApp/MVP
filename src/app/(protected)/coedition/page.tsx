"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  Plus, 
  Users2, 
  FileStack, 
  Loader2,
  Feather,
  ArrowRight,
  Clock,
  TrendingUp
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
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
            <p className="text-text-muted font-medium">Chargement de vos projets...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  // Calcul des stats
  const totalDocs = projects.reduce((acc, p) => acc + (p.document_count || 0), 0);
  const totalCollabs = projects.reduce((acc, p) => acc + (p.member_count || 0), 0);
  const recentProject = projects.length > 0 ? projects[0] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Hero Header */}
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mb-12"
      >
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="space-y-4">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-100/80 text-violet-700 text-sm font-medium backdrop-blur-sm"
            >
              <Users2 className="w-4 h-4" />
              <span>Écriture collaborative</span>
            </motion.div>
            
            <h1 className="text-4xl md:text-5xl font-display tracking-tight text-slate-900">
              <span className="block">Écrivez</span>
              <span className="block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
                ensemble
              </span>
            </h1>
            
            <p className="text-lg text-slate-600 max-w-md leading-relaxed">
              Créez, collaborez et donnez vie à vos histoires en temps réel avec vos proches.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Link
              href="/coedition/new"
              className="group inline-flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-2xl font-semibold transition-all duration-300 shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40 hover:-translate-y-1"
            >
              <Plus className="w-5 h-5" />
              <span>Nouveau projet</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </motion.header>

      {/* Contenu principal */}
      <AnimatePresence mode="wait">
        {projects.length === 0 ? (
          /* État vide - Premier projet */
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <div className="relative bg-white/70 backdrop-blur-xl rounded-[2rem] border border-white/50 shadow-2xl shadow-slate-200/50 overflow-hidden">
              {/* Décoration */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-violet-200/40 to-transparent rounded-bl-full" />
              <div className="absolute bottom-0 left-0 w-60 h-60 bg-gradient-to-tr from-fuchsia-200/30 to-transparent rounded-tr-full" />
              
              <div className="relative px-8 py-16 md:px-16 md:py-20 flex flex-col items-center text-center">
                <motion.div 
                  className="mb-8"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                >
                  <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-2xl shadow-violet-500/30 rotate-3 hover:rotate-0 transition-transform duration-500">
                    <Feather className="w-14 h-14 text-white" />
                  </div>
                </motion.div>
                
                <motion.h2 
                  className="text-2xl md:text-3xl font-display text-slate-900 mb-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  Votre premier projet vous attend
                </motion.h2>
                
                <motion.p 
                  className="text-slate-600 max-w-lg mb-10 leading-relaxed"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  Lancez-vous dans l&apos;aventure de l&apos;écriture collaborative. 
                  Invitez des amis, partagez vos idées et créez ensemble des histoires mémorables.
                </motion.p>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Link
                    href="/coedition/new"
                    className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-2xl font-semibold transition-all duration-300 shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40 hover:-translate-y-1"
                  >
                    <Feather className="w-5 h-5" />
                    <span>Créer mon premier projet</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>
                
                {/* Features mini */}
                <motion.div 
                  className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 pt-10 border-t border-slate-200/50 w-full max-w-2xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  {[
                    { icon: Users2, label: "Collaboration temps réel", desc: "Écrivez simultanément" },
                    { icon: FileStack, label: "Documents illimités", desc: "Organisez vos chapitres" },
                    { icon: Clock, label: "Historique complet", desc: "Versioning automatique" },
                  ].map((feature, i) => (
                    <div key={i} className="flex flex-col items-center text-center p-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center mb-3">
                        <feature.icon className="w-6 h-6 text-violet-600" />
                      </div>
                      <h3 className="font-semibold text-slate-800 text-sm">{feature.label}</h3>
                      <p className="text-slate-500 text-xs mt-1">{feature.desc}</p>
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Liste des projets */
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            {/* Stats Cards */}
            <motion.div 
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <StatCard 
                icon={FileStack}
                value={projects.length}
                label="Projets"
                gradient="from-violet-500 to-indigo-500"
              />
              <StatCard 
                icon={Feather}
                value={totalDocs}
                label="Documents"
                gradient="from-fuchsia-500 to-pink-500"
              />
              <StatCard 
                icon={Users2}
                value={totalCollabs}
                label="Collaborateurs"
                gradient="from-amber-500 to-orange-500"
              />
              <StatCard 
                icon={TrendingUp}
                value={recentProject ? "Actif" : "-"}
                label="Dernier projet"
                gradient="from-emerald-500 to-teal-500"
                isText
              />
            </motion.div>

            {/* Section projets */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-display font-semibold text-slate-800">
                  Vos projets
                </h2>
                <span className="text-sm text-slate-500">
                  {projects.length} projet{projects.length > 1 ? "s" : ""}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {projects.map((project, index) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ 
                      delay: 0.1 + index * 0.08,
                      duration: 0.5,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                  >
                    <ProjectCard project={project} />
                  </motion.div>
                ))}
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Composant StatCard
function StatCard({ 
  icon: Icon, 
  value, 
  label, 
  gradient,
  isText = false
}: { 
  icon: React.ComponentType<{ className?: string }>;
  value: number | string;
  label: string;
  gradient: string;
  isText?: boolean;
}) {
  return (
    <div className="group relative bg-white/60 backdrop-blur-xl rounded-2xl p-5 border border-white/50 shadow-lg shadow-slate-200/30 hover:shadow-xl hover:shadow-slate-200/40 transition-all duration-300 hover:-translate-y-1">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-3 shadow-lg`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className={`${isText ? "text-lg" : "text-2xl"} font-bold text-slate-800`}>
        {value}
      </p>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}
