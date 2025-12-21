"use client";

import Link from "next/link";
import { FileText, Users, Clock } from "lucide-react";
import { formatRelativeTime } from "@/lib/coedition/utils";
import type { CoeditionProjectWithStats } from "@/lib/coedition/types";

interface ProjectCardProps {
  project: CoeditionProjectWithStats;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link
      href={`/coedition/${project.id}`}
      className="block bg-white/80 backdrop-blur-sm rounded-2xl border border-cream-200/50 overflow-hidden hover:shadow-lg hover:border-indigo-200 transition-all group"
    >
      {/* Header coloré */}
      <div 
        className="h-24 relative overflow-hidden"
        style={{ backgroundColor: project.cover_color }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="font-display font-semibold text-white text-lg line-clamp-1 group-hover:underline">
            {project.title}
          </h3>
        </div>
      </div>

      {/* Contenu */}
      <div className="p-4">
        {project.description && (
          <p className="text-sm text-text-muted line-clamp-2 mb-4">
            {project.description}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs text-text-light">
          <span className="flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" />
            {project.document_count || 0}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {project.member_count || 0}
          </span>
          {project.last_document_update && (
            <span className="flex items-center gap-1 ml-auto">
              <Clock className="w-3.5 h-3.5" />
              {formatRelativeTime(project.last_document_update)}
            </span>
          )}
        </div>

        {/* Badge statut */}
        {project.status === "draft" && (
          <span className="inline-block mt-3 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full font-medium">
            Brouillon
          </span>
        )}
        {project.status === "archived" && (
          <span className="inline-block mt-3 px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full font-medium">
            Archivé
          </span>
        )}
      </div>
    </Link>
  );
}

