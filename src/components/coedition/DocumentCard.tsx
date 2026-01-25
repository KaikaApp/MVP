"use client";

import Link from "next/link";
import { useState } from "react";
import { 
  FileText, 
  Clock, 
  MessageSquare, 
  PenTool, 
  MoreVertical, 
  Trash2,
  ChevronRight,
  Hash
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatRelativeTime } from "@/lib/coedition/utils";
import { useCoeditionStore } from "@/lib/stores/coedition";
import type { CoeditionDocumentWithStats } from "@/lib/coedition/types";

interface DocumentCardProps {
  document: CoeditionDocumentWithStats;
  projectId: string;
  canEdit: boolean;
}

export function DocumentCard({ document, projectId, canEdit }: DocumentCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { deleteDocument } = useCoeditionStore();

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!confirm("Supprimer ce document ?")) return;
    
    await deleteDocument(document.id);
    setShowMenu(false);
  };

  const hasPending = document.pending_comments > 0 || document.pending_suggestions > 0;

  return (
    <Link
      href={`/coedition/${projectId}/${document.id}`}
      className="block group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div 
        className="relative bg-white/80 backdrop-blur-xl rounded-2xl border border-slate-200/50 p-5 transition-all duration-300 shadow-lg shadow-slate-200/30"
        whileHover={{ 
          y: -4,
          boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.1)"
        }}
      >
        <div className="flex items-start gap-4">
          {/* Icône document */}
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-violet-500/20 group-hover:scale-105 transition-transform">
            <FileText className="w-6 h-6 text-white" />
          </div>
          
          {/* Contenu principal */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-slate-800 group-hover:text-violet-600 transition-colors truncate text-lg">
                  {document.title}
                </h3>
                
                {/* Métadonnées */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                  <span className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    {formatRelativeTime(document.updated_at)}
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Hash className="w-3.5 h-3.5" />
                    {document.word_count.toLocaleString()} mots
                  </span>
                </div>
              </div>

              {/* Badges notifications */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {document.pending_comments > 0 && (
                  <motion.span 
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-lg"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {document.pending_comments}
                  </motion.span>
                )}
                {document.pending_suggestions > 0 && (
                  <motion.span 
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-violet-100 text-violet-700 text-xs font-semibold rounded-lg"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    {document.pending_suggestions}
                  </motion.span>
                )}
              </div>
            </div>
          </div>

          {/* Menu actions */}
          {canEdit && (
            <div className="relative flex-shrink-0">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className={`p-2 hover:bg-slate-100 rounded-lg transition-all ${
                  isHovered ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <MoreVertical className="w-4 h-4 text-slate-400" />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 5, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.95 }}
                    className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-20"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={handleDelete}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition-colors w-full"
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

        {/* Footer avec flèche au hover */}
        <motion.div 
          className="flex items-center justify-end mt-4 pt-3 border-t border-slate-100"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
        >
          <span className="flex items-center gap-1 text-sm font-medium text-violet-600">
            <span>Ouvrir</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
        </motion.div>
      </motion.div>
    </Link>
  );
}
