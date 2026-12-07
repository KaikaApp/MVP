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
  AlertTriangle,
  Settings
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { 
  PROJECT_COLORS, 
  STATUS_LABELS, 
  PERMISSION_LABELS,
  type ProjectStatus,
  type Permission 
} from "@/lib/coedition/types";
import { CoeditionLoader, ChoiceChip } from "@/components/coedition/m3-ui";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { Textarea } from "@/components/m3/ui/textarea";
import { Label } from "@/components/m3/ui/label";
import { PageHeader, enterUp, spatialFast } from "@/components/m3";
import { cn } from "@/lib/utils";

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
    return <CoeditionLoader label="Chargement des paramètres..." />;
  }

  if (currentUserRole !== "owner") {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div className="rounded-[28px] bg-m3-error-container p-8 text-center text-m3-on-error-container" role="alert">
          <AlertTriangle className="mx-auto mb-4 h-12 w-12" aria-hidden="true" />
          <h2 className="mb-2 type-headline-s">
            Accès refusé
          </h2>
          <p className="mb-6 type-body-l opacity-90">
            Seul le propriétaire du projet peut accéder aux paramètres.
          </p>
          <Button asChild variant="outline" className="border-m3-on-error-container/40 text-m3-on-error-container">
            <Link href={`/coedition/${projectId}`}>
              <ArrowLeft aria-hidden="true" />
              Retour au projet
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const sectionClass = "rounded-[24px] bg-m3-surface-container-low p-6";
  const sectionTitleClass = "mb-3 block type-label-l text-m3-on-surface-variant";

  return (
    <div className="mx-auto max-w-2xl pb-24">
      {/* En-tête */}
      <PageHeader
        backHref={`/coedition/${projectId}`}
        backLabel="Retour au projet"
        icon={<Settings className="h-6 w-6" aria-hidden="true" />}
        shape="cookie6"
        tone="secondary"
        title="Paramètres du projet"
        subtitle={currentProject.title}
      />

      {/* Formulaire */}
      <motion.div className="space-y-4" {...enterUp(0.1)}>
        {/* Aperçu */}
        <div 
          className="relative flex h-28 items-end overflow-hidden rounded-[28px] p-5 transition-colors duration-500"
          style={{ backgroundColor: coverColor }}
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
          <p className="relative z-10 type-title-l text-white">
            {title || "Titre du projet"}
          </p>
        </div>

        {/* Couleur */}
        <fieldset className={sectionClass}>
          <legend className="sr-only">Couleur</legend>
          <span className={sectionTitleClass} aria-hidden="true">
            Couleur
          </span>
          <div className="flex flex-wrap gap-2">
            {PROJECT_COLORS.map((color) => {
              const selected = coverColor === color;
              return (
                <motion.button
                  key={color}
                  type="button"
                  onClick={() => setCoverColor(color)}
                  aria-label={`Couleur ${color}`}
                  aria-pressed={selected}
                  className={cn(
                    "h-11 w-11",
                    selected && "ring-2 ring-m3-primary ring-offset-2 ring-offset-m3-surface-container-low"
                  )}
                  style={{ backgroundColor: color }}
                  initial={false}
                  animate={{ borderRadius: selected ? 22 : 14, scale: selected ? 1.08 : 1 }}
                  whileTap={{ scale: 0.92 }}
                  transition={spatialFast}
                />
              );
            })}
          </div>
        </fieldset>

        {/* Titre et description */}
        <div className={cn(sectionClass, "space-y-4")}>
          <div className="space-y-2">
            <Label htmlFor="title">
              Titre
            </Label>
            <Input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="min-h-[96px]"
            />
          </div>
        </div>

        {/* Statut */}
        <fieldset className={sectionClass}>
          <legend className="sr-only">Statut du projet</legend>
          <span className={sectionTitleClass} aria-hidden="true">
            Statut du projet
          </span>
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
            {(Object.entries(STATUS_LABELS) as [ProjectStatus, string][]).map(([value, label]) => (
              <ChoiceChip
                key={value}
                selected={status === value}
                onClick={() => setStatus(value)}
              >
                {label}
              </ChoiceChip>
            ))}
          </div>
        </fieldset>

        {/* Permissions par défaut */}
        <fieldset className={sectionClass}>
          <legend className="sr-only">Droits par défaut des nouveaux membres</legend>
          <span className={sectionTitleClass} aria-hidden="true">
            Droits par défaut des nouveaux membres
          </span>
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
            {(Object.entries(PERMISSION_LABELS) as [Permission, string][]).map(([value, label]) => (
              <ChoiceChip
                key={value}
                selected={defaultPermission === value}
                onClick={() => setDefaultPermission(value)}
              >
                {label}
              </ChoiceChip>
            ))}
          </div>
        </fieldset>

        {/* Actions */}
        <div className="flex gap-4 pt-2">
          <Button
            type="button"
            size="lg"
            onClick={handleSave}
            disabled={isSaving}
            aria-busy={isSaving || undefined}
            className="flex-1"
          >
            {isSaving ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Save aria-hidden="true" />
            )}
            <span>Enregistrer</span>
          </Button>
        </div>

        {/* Zone danger */}
        <section
          className="rounded-[24px] border border-m3-error/40 bg-m3-error-container/40 p-6"
          aria-labelledby="coedition-danger-title"
        >
          <h3 id="coedition-danger-title" className="mb-2 type-title-m text-m3-error">
            Zone dangereuse
          </h3>
          <p className="mb-4 type-body-m text-m3-on-surface-variant">
            La suppression du projet est irréversible. Tous les documents, commentaires et versions seront perdus.
          </p>

          {!showDeleteConfirm ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDeleteConfirm(true)}
              className="border-m3-error/60 text-m3-error"
            >
              <Trash2 aria-hidden="true" />
              <span>Supprimer le projet</span>
            </Button>
          ) : (
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
              >
                <Trash2 aria-hidden="true" />
                <span>Confirmer la suppression</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Annuler
              </Button>
            </div>
          )}
        </section>
      </motion.div>
    </div>
  );
}
