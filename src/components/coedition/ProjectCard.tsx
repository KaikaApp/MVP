"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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
  const lightBg = lightenColor(project.cover_color, 85);

  return (
    <Link
      href={`/coedition/${project.id}`}
      className="block group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div 
        className="relative bg-white/80 backdrop-blur-xl rounded-2xl overflow-hidden border border-slate-200/50 shadow-lg shadow-slate-200/40 transition-all duration-500"
        whileHover={{ 
          y: -8,
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)"
        }}
      >
        {/* Header coloré avec pattern */}
        <div 
          className="relative h-32 overflow-hidden"
          style={{ backgroundColor: project.cover_color }}
        >
          {/* Pattern décoratif */}
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
          
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/10" />
          
          {/* Cercle décoratif */}
          <motion.div 
            className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full opacity-20"
            style={{ backgroundColor: lightenColor(project.cover_color, 30) }}
            animate={isHovered ? { scale: 1.2 } : { scale: 1 }}
            transition={{ duration: 0.5 }}
          />
          
          {/* Badge statut */}
          {project.status !== "active" && (
            <div className="absolute top-3 left-3">
              {project.status === "draft" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100/90 text-amber-800 text-xs font-semibold rounded-full backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Brouillon
                </span>
              )}
              {project.status === "archived" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100/90 text-slate-600 text-xs font-semibold rounded-full backdrop-blur-sm">
                  Archivé
                </span>
              )}
            </div>
          )}

          {/* Titre sur l'image */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 
              className="font-display font-semibold text-xl leading-tight line-clamp-2 group-hover:underline decoration-2 underline-offset-2"
              style={{ color: textColor }}
            >
              {project.title}
            </h3>
          </div>
        </div>

        {/* Contenu */}
        <div className="p-4">
          {/* Description */}
          {project.description && (
            <p className="text-sm text-slate-600 line-clamp-2 mb-4 leading-relaxed">
              {project.description}
            </p>
          )}

          {/* Stats */}
          <div className="flex items-center gap-4">
            <div 
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
              style={{ backgroundColor: lightBg, color: project.cover_color }}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{project.document_count || 0}</span>
            </div>
            
            <div 
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
              style={{ backgroundColor: lightBg, color: project.cover_color }}
            >
              <Users2 className="w-3.5 h-3.5" />
              <span>{project.member_count || 0}</span>
            </div>
            
            {project.last_document_update && (
              <div className="flex items-center gap-1.5 text-xs text-slate-500 ml-auto">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatRelativeTime(project.last_document_update)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer hover */}
        <motion.div 
          className="px-4 py-3 border-t border-slate-100 flex items-center justify-between"
          style={{ backgroundColor: `${project.cover_color}08` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center gap-2 text-sm font-medium" style={{ color: project.cover_color }}>
            <Feather className="w-4 h-4" />
            <span>Ouvrir le projet</span>
          </div>
          <ChevronRight 
            className="w-5 h-5 transition-transform group-hover:translate-x-1" 
            style={{ color: project.cover_color }}
          />
        </motion.div>
      </motion.div>
    </Link>
  );
}
