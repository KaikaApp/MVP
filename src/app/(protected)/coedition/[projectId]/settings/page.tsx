"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Loader2, 
  Save,
  Trash2,
  AlertTriangle
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { 
  PROJECT_COLORS, 
  STATUS_LABELS, 
  PERMISSION_LABELS,
  type ProjectStatus,
  type Permission 
} from "@/lib/coedition/types";

export default function ProjectSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  
  const { 
    currentProject, 
    currentUserRole,
    loading,
    fetchProject,
    updateProject,
    deleteProject,
  } = useCoeditionStore();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("active");
  const [defaultPermission, setDefaultPermission] = useState<Permission>("view");
  const [coverColor, setCoverColor] = useState<string>(PROJECT_COLORS[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (projectId) {
      fetchProject(projectId);
    }
  }, [projectId, fetchProject]);

  useEffect(() => {
    if (currentProject) {
      setTitle(currentProject.title);
      setDescription(currentProject.description || "");
      setStatus(currentProject.status);
      setDefaultPermission(currentProject.default_permission);
      setCoverColor(currentProject.cover_color);
    }
  }, [currentProject]);

  const handleSave = async () => {
    setIsSaving(true);
    
    await updateProject(projectId, {
      title,
      description: description || null,
      status,
      default_permission: defaultPermission,
      cover_color: coverColor,
    });
    
    setIsSaving(false);
  };

  const handleDelete = async () => {
    const success = await deleteProject(projectId);
    if (success) {
      router.push("/coedition");
    }
  };

  if (loading || !currentProject) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (currentUserRole !== "owner") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-display font-semibold text-red-700 mb-2">
            Accès refusé
          </h2>
          <p className="text-red-600 mb-4">
            Seul le propriétaire du projet peut accéder aux paramètres.
          </p>
          <Link
            href={`/coedition/${projectId}`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour au projet
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <Link
          href={`/coedition/${projectId}`}
          className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au projet</span>
        </Link>
        
        <h1 className="text-3xl font-display font-semibold text-text-primary">
          Paramètres du projet
        </h1>
      </motion.div>

      {/* Formulaire */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-6"
      >
        {/* Aperçu */}
        <div 
          className="h-24 rounded-2xl flex items-end p-4 relative overflow-hidden"
          style={{ backgroundColor: coverColor }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          <h2 className="relative z-10 text-lg font-display font-semibold text-white">
            {title || "Titre du projet"}
          </h2>
        </div>

        {/* Couleur */}
        <div className="bg-white rounded-2xl p-6 border border-cream-200">
          <label className="block text-sm font-medium text-text-primary mb-3">
            Couleur
          </label>
          <div className="flex flex-wrap gap-2">
            {PROJECT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setCoverColor(color)}
                className={`w-10 h-10 rounded-xl transition-all ${
                  coverColor === color 
                    ? "ring-2 ring-offset-2 ring-indigo-500 scale-110" 
                    : "hover:scale-105"
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Titre et description */}
        <div className="bg-white rounded-2xl p-6 border border-cream-200 space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-text-primary mb-2">
              Titre
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-text-primary mb-2">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none"
            />
          </div>
        </div>

        {/* Statut */}
        <div className="bg-white rounded-2xl p-6 border border-cream-200">
          <label className="block text-sm font-medium text-text-primary mb-3">
            Statut du projet
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(Object.entries(STATUS_LABELS) as [ProjectStatus, string][]).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatus(value)}
                className={`py-2 px-4 rounded-xl font-medium transition-all ${
                  status === value
                    ? "bg-indigo-500 text-white"
                    : "bg-cream-100 text-text-primary hover:bg-cream-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Permissions par défaut */}
        <div className="bg-white rounded-2xl p-6 border border-cream-200">
          <label className="block text-sm font-medium text-text-primary mb-3">
            Droits par défaut des nouveaux membres
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(Object.entries(PERMISSION_LABELS) as [Permission, string][]).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setDefaultPermission(value)}
                className={`py-2 px-4 rounded-xl font-medium transition-all ${
                  defaultPermission === value
                    ? "bg-indigo-500 text-white"
                    : "bg-cream-100 text-text-primary hover:bg-cream-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 py-3 px-4 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            <span>Enregistrer</span>
          </button>
        </div>

        {/* Zone danger */}
        <div className="bg-red-50 rounded-2xl p-6 border border-red-200">
          <h3 className="text-lg font-semibold text-red-700 mb-2">
            Zone dangereuse
          </h3>
          <p className="text-red-600 text-sm mb-4">
            La suppression du projet est irréversible. Tous les documents, commentaires et versions seront perdus.
          </p>

          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl font-medium transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Supprimer le projet</span>
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Confirmer la suppression</span>
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 bg-cream-100 hover:bg-cream-200 text-text-primary rounded-xl font-medium transition-colors"
              >
                Annuler
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

