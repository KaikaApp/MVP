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
import { ShapeBadge, effectsDefault, spatialDefault, spatialFast } from "@/components/m3";
import { cn } from "@/lib/utils";
import { menuItemClass, menuSurfaceClass } from "./m3-ui";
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
      className={cn("group block rounded-[28px] focus-visible:outline-offset-4", showMenu && "relative z-30")}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.article 
        className="relative bg-m3-surface-container-low p-5 text-m3-on-surface"
        initial="rest"
        animate={isHovered ? "hover" : "rest"}
        whileTap="press"
        variants={{
          rest: { borderRadius: 28, transition: spatialDefault },
          hover: { borderRadius: 36, transition: spatialFast },
          press: { borderRadius: 22, transition: spatialFast },
        }}
      >
        <div className="flex items-start gap-4">
          {/* Icône document */}
          <ShapeBadge shape="cookie6" hoverShape="clover4" tone="primary" className="h-12 w-12">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </ShapeBadge>
          
          {/* Contenu principal */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="truncate type-title-l text-m3-on-surface transition-colors group-hover:text-m3-primary">
                  {document.title}
                </h3>
                
                {/* Métadonnées */}
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="flex items-center gap-1.5 type-body-s text-m3-on-surface-variant">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatRelativeTime(document.updated_at)}
                  </span>
                  <span className="flex items-center gap-1.5 type-body-s text-m3-on-surface-variant">
                    <Hash className="h-3.5 w-3.5" aria-hidden="true" />
                    {document.word_count.toLocaleString()} mots
                  </span>
                </div>
              </div>

              {/* Badges notifications */}
              <div className="flex flex-shrink-0 items-center gap-2">
                {document.pending_comments > 0 && (
                  <motion.span 
                    className="flex h-7 items-center gap-1.5 rounded-full bg-m3-tertiary-container px-2.5 type-label-m text-m3-on-tertiary-container"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={spatialFast}
                    aria-label={`${document.pending_comments} commentaires en attente`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    {document.pending_comments}
                  </motion.span>
                )}
                {document.pending_suggestions > 0 && (
                  <motion.span 
                    className="flex h-7 items-center gap-1.5 rounded-full bg-m3-secondary-container px-2.5 type-label-m text-m3-on-secondary-container"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={spatialFast}
                    aria-label={`${document.pending_suggestions} suggestions en attente`}
                  >
                    <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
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
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                aria-label={`Options du document ${document.title}`}
                aria-haspopup="menu"
                aria-expanded={showMenu}
                className={cn(
                  "state-layer -mr-2 -mt-2 flex h-10 w-10 items-center justify-center rounded-full transition-[opacity,background-color] lg:focus-visible:opacity-100",
                  showMenu
                    ? "bg-m3-secondary-container text-m3-on-secondary-container"
                    : "text-m3-on-surface-variant",
                  !showMenu && !isHovered && "lg:opacity-0"
                )}
              >
                <MoreVertical className="h-5 w-5" aria-hidden="true" />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    role="menu"
                    aria-label={`Actions pour ${document.title}`}
                    initial={{ opacity: 0, y: -8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.95 }}
                    transition={spatialFast}
                    style={{ transformOrigin: "top right" }}
                    className={cn(menuSurfaceClass, "w-44")}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleDelete}
                      className={cn(menuItemClass, "text-m3-error")}
                    >
                      <Trash2 className="h-5 w-5" aria-hidden="true" />
                      <span>Supprimer</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Pied : invitation à ouvrir */}
        <motion.div 
          className="mt-4 flex items-center justify-end border-t border-m3-outline-variant/60 pt-3"
          initial={false}
          animate={{ opacity: isHovered ? 1 : 0.6 }}
          transition={effectsDefault}
        >
          <span className="flex items-center gap-1 type-label-l text-m3-primary">
            <span>Ouvrir</span>
            <motion.span
              className="flex"
              initial={false}
              animate={{ x: isHovered ? 4 : 0 }}
              transition={spatialFast}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </motion.span>
          </span>
        </motion.div>
      </motion.article>
    </Link>
  );
}
