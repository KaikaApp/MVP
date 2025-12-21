"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, 
  Loader2,
  Sparkles,
  Users,
  Eye,
  MessageSquare,
  Edit3
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { PROJECT_COLORS, type Permission } from "@/lib/coedition/types";

export default function NewProjectPage() {
  const router = useRouter();
  const { createProject } = useCoeditionStore();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [defaultPermission, setDefaultPermission] = useState<Permission>("view");
  const [coverColor, setCoverColor] = useState<string>(PROJECT_COLORS[0]);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError("Le titre est requis");
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      const projectId = await createProject({
        title: title.trim(),
        description: description.trim() || undefined,
        default_permission: defaultPermission,
        cover_color: coverColor,
        status: "active",
      });

      if (projectId) {
        router.push(`/coedition/${projectId}`);
      } else {
        setError("Erreur lors de la création du projet");
      }
    } catch {
      setError("Une erreur est survenue");
    } finally {
      setIsCreating(false);
    }
  };

  const permissionOptions = [
    {
      value: "view" as Permission,
      label: "Lecture",
      description: "Les invités peuvent uniquement lire",
      icon: Eye,
    },
    {
      value: "comment" as Permission,
      label: "Commentaire",
      description: "Les invités peuvent lire et commenter",
      icon: MessageSquare,
    },
    {
      value: "edit" as Permission,
      label: "Édition",
      description: "Les invités peuvent lire, commenter et modifier",
      icon: Edit3,
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <Link
          href="/coedition"
          className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux projets</span>
        </Link>
        
        <h1 className="text-3xl font-display font-semibold text-text-primary flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-indigo-500" />
          Nouveau projet
        </h1>
        <p className="text-text-muted mt-1">
          Créez un espace de collaboration pour votre équipe
        </p>
      </motion.div>

      {/* Formulaire */}
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* Aperçu de la carte */}
        <div 
          className="h-32 rounded-2xl flex items-end p-6 relative overflow-hidden"
          style={{ backgroundColor: coverColor }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          <div className="relative z-10">
            <h2 className="text-xl font-display font-semibold text-white">
              {title || "Titre du projet"}
            </h2>
            {description && (
              <p className="text-white/80 text-sm mt-1 line-clamp-1">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Couleur */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Couleur du projet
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

        {/* Titre */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-text-primary mb-2">
            Titre <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Roman collaboratif, Recueil de poèmes..."
            className="w-full px-4 py-3 bg-white border border-cream-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            maxLength={255}
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-text-primary mb-2">
            Description <span className="text-text-muted">(optionnelle)</span>
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Décrivez brièvement votre projet..."
            rows={3}
            className="w-full px-4 py-3 bg-white border border-cream-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none"
          />
        </div>

        {/* Permissions par défaut */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Droits par défaut des invités
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {permissionOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setDefaultPermission(option.value)}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  defaultPermission === option.value
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-cream-200 bg-white hover:border-indigo-200"
                }`}
              >
                <option.icon className={`w-5 h-5 mb-2 ${
                  defaultPermission === option.value ? "text-indigo-500" : "text-text-muted"
                }`} />
                <p className={`font-medium ${
                  defaultPermission === option.value ? "text-indigo-700" : "text-text-primary"
                }`}>
                  {option.label}
                </p>
                <p className="text-xs text-text-muted mt-1">
                  {option.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Erreur */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm"
          >
            {error}
          </motion.div>
        )}

        {/* Actions */}
        <div className="flex gap-4 pt-4">
          <Link
            href="/coedition"
            className="flex-1 py-3 px-4 bg-cream-100 hover:bg-cream-200 text-text-primary rounded-xl font-medium transition-colors text-center"
          >
            Annuler
          </Link>
          <button
            type="submit"
            disabled={isCreating || !title.trim()}
            className="flex-1 py-3 px-4 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Création...</span>
              </>
            ) : (
              <>
                <Users className="w-5 h-5" />
                <span>Créer le projet</span>
              </>
            )}
          </button>
        </div>
      </motion.form>
    </div>
  );
}

