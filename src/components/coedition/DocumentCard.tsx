"use client";

import Link from "next/link";
import { useState } from "react";
import { FileText, Clock, MessageSquare, PenTool, MoreVertical, Trash2, Edit3 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatRelativeTime, truncate } from "@/lib/coedition/utils";
import { useCoeditionStore } from "@/lib/stores/coedition";
import type { CoeditionDocumentWithStats } from "@/lib/coedition/types";

interface DocumentCardProps {
  document: CoeditionDocumentWithStats;
  projectId: string;
  canEdit: boolean;
}

export function DocumentCard({ document, projectId, canEdit }: DocumentCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const { deleteDocument } = useCoeditionStore();

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!confirm("Supprimer ce document ?")) return;
    
    await deleteDocument(document.id);
    setShowMenu(false);
  };

  return (
    <Link
      href={`/coedition/${projectId}/${document.id}`}
      className="block bg-white rounded-xl border border-cream-200 p-4 hover:border-indigo-200 hover:shadow-md transition-all group"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
            <FileText className="w-5 h-5 text-indigo-500" />
          </div>
          
          <div className="min-w-0 flex-1">
            <h3 className="font-medium text-text-primary group-hover:text-indigo-600 transition-colors truncate">
              {document.title}
            </h3>
            <div className="flex items-center gap-3 mt-1 text-xs text-text-muted">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formatRelativeTime(document.updated_at)}
              </span>
              <span>{document.word_count} mots</span>
            </div>
          </div>
        </div>

        {/* Badges et menu */}
        <div className="flex items-center gap-2 ml-4">
          {document.pending_comments > 0 && (
            <span className="flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-600 text-xs rounded-lg">
              <MessageSquare className="w-3 h-3" />
              {document.pending_comments}
            </span>
          )}
          {document.pending_suggestions > 0 && (
            <span className="flex items-center gap-1 px-2 py-1 bg-violet-50 text-violet-600 text-xs rounded-lg">
              <PenTool className="w-3 h-3" />
              {document.pending_suggestions}
            </span>
          )}

          {canEdit && (
            <div className="relative">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-1 hover:bg-cream-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
              >
                <MoreVertical className="w-4 h-4 text-text-muted" />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute right-0 mt-1 w-40 bg-white rounded-xl shadow-lg border border-cream-200 py-1 z-20"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={handleDelete}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors w-full"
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
    </Link>
  );
}

