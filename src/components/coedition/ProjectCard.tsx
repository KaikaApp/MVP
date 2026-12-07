"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { effectsDefault, spatialDefault, spatialFast } from "@/components/m3";
import { COVER_PATTERN } from "./m3-ui";
import { FileText, Users2, Clock, ChevronRight, Feather } from "lucide-react";
import { formatRelativeTime } from "@/lib/coedition/utils";
import type { CoeditionProjectWithStats } from "@/lib/coedition/types";

interface ProjectCardProps {
  project: CoeditionProjectWithStats;
}

// Fonction pour générer une couleur de texte contrastée
function getContrastColor(hexColor: string): string {
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.95)';
}

// Fonction pour éclaircir une couleur
function lightenColor(hexColor: string, percent: number): string {
  const hex = hexColor.replace('#', '');
  const r = Math.min(255, parseInt(hex.substr(0, 2), 16) + (255 * percent / 100));
  const g = Math.min(255, parseInt(hex.substr(2, 2), 16) + (255 * percent / 100));
  const b = Math.min(255, parseInt(hex.substr(4, 2), 16) + (255 * percent / 100));
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const textColor = getContrastColor(project.cover_color);

  return (
    <Link
      href={`/coedition/${project.id}`}
      className="group block rounded-[28px] focus-visible:outline-offset-4"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.article
        className="relative overflow-hidden bg-m3-surface-container-low text-m3-on-surface"
        initial={false}
        animate={{ borderRadius: isHovered ? 40 : 28, y: isHovered ? -4 : 0 }}
        whileTap={{ scale: 0.98, borderRadius: 24 }}
        transition={spatialDefault}
      >
        {/* Couverture à la couleur du projet */}
        <div 
          className="relative h-32 overflow-hidden"
          style={{ backgroundColor: project.cover_color }}
        >
          {/* Motif décoratif */}
          <div 
            className="absolute inset-0 opacity-10"
            style={{ backgroundImage: COVER_PATTERN }}
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" aria-hidden="true" />
          
          {/* Cercle décoratif */}
          <motion.div 
            className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full opacity-20"
            style={{ backgroundColor: lightenColor(project.cover_color, 30) }}
            animate={isHovered ? { scale: 1.2 } : { scale: 1 }}
            transition={spatialDefault}
            aria-hidden="true"
          />
          
          {/* Badge statut */}
          {project.status !== "active" && (
            <div className="absolute left-3 top-3">
              {project.status === "draft" && (
                <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-m3-tertiary-container px-3 type-label-m text-m3-on-tertiary-container">
                  <span className="h-1.5 w-1.5 rounded-full bg-m3-tertiary" aria-hidden="true" />
                  Brouillon
                </span>
              )}
              {project.status === "archived" && (
                <span className="inline-flex h-7 items-center rounded-full bg-m3-surface-container-highest px-3 type-label-m text-m3-on-surface-variant">
                  Archivé
                </span>
              )}
            </div>
          )}

          {/* Titre sur la couverture */}
          <div className="absolute bottom-0 left-0 right-0 p-5">
            <h3 
              className="line-clamp-2 type-title-l decoration-2 underline-offset-2 group-hover:underline"
              style={{ color: textColor }}
            >
              {project.title}
            </h3>
          </div>
        </div>

        {/* Contenu */}
        <div className="p-5">
          {project.description && (
            <p className="mb-4 line-clamp-2 type-body-m text-m3-on-surface-variant">
              {project.description}
            </p>
          )}

          {/* Statistiques */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-m3-surface-container-highest px-3 type-label-m text-m3-on-surface-variant"
              aria-label={`${project.document_count || 0} documents`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" style={{ color: project.cover_color }} />
              <span>{project.document_count || 0}</span>
            </span>
            
            <span
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-m3-surface-container-highest px-3 type-label-m text-m3-on-surface-variant"
              aria-label={`${project.member_count || 0} membres`}
            >
              <Users2 className="h-4 w-4" aria-hidden="true" style={{ color: project.cover_color }} />
              <span>{project.member_count || 0}</span>
            </span>
            
            {project.last_document_update && (
              <span className="ml-auto flex items-center gap-1.5 type-body-s text-m3-on-surface-variant">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{formatRelativeTime(project.last_document_update)}</span>
              </span>
            )}
          </div>
        </div>

        {/* Pied : invitation à ouvrir */}
        <div className="flex items-center justify-between border-t border-m3-outline-variant/60 px-5 py-3">
          <motion.span
            className="flex items-center gap-2 type-label-l text-m3-primary"
            initial={false}
            animate={{ opacity: isHovered ? 1 : 0.7 }}
            transition={effectsDefault}
          >
            <Feather className="h-4 w-4" aria-hidden="true" />
            <span>Ouvrir le projet</span>
          </motion.span>
          <motion.span
            className="flex text-m3-primary"
            initial={false}
            animate={{ x: isHovered ? 4 : 0 }}
            transition={spatialFast}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </motion.span>
        </div>
      </motion.article>
    </Link>
  );
}
