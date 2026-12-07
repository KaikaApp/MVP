"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { 
  Loader2,
  Feather,
  Users2,
  Eye,
  MessageSquare,
  Edit3,
  Check,
  Palette,
  ArrowRight
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { PROJECT_COLORS, type Permission } from "@/lib/coedition/types";
import { COVER_PATTERN } from "@/components/coedition/m3-ui";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { Textarea } from "@/components/m3/ui/textarea";
import { Label } from "@/components/m3/ui/label";
import { PageHeader, enterUp, effectsDefault, spatialFast } from "@/components/m3";
import { cn } from "@/lib/utils";

export default function NewProjectPage() {
  const router = useRouter();
  const { createProject } = useCoeditionStore();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [defaultPermission, setDefaultPermission] = useState<Permission>("view");
  const [coverColor, setCoverColor] = useState<string>(PROJECT_COLORS[0]);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);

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
      description: "Les invités peuvent uniquement lire le contenu",
      icon: Eye,
      badge: "bg-m3-surface-container-highest text-m3-on-surface-variant",
    },
    {
      value: "comment" as Permission,
      label: "Commentaire",
      description: "Les invités peuvent lire et laisser des commentaires",
      icon: MessageSquare,
      badge: "bg-m3-tertiary-container text-m3-on-tertiary-container",
    },
    {
      value: "edit" as Permission,
      label: "Édition",
      description: "Les invités peuvent modifier le contenu",
      icon: Edit3,
      badge: "bg-m3-success-container text-m3-on-success-container",
    },
  ];

  const canProceed = step === 1 ? title.trim().length > 0 : true;

  return (
    <div className="mx-auto w-full max-w-2xl pb-24">
      {/* En-tête */}
      <PageHeader
        backHref="/coedition"
        backLabel="Retour aux projets"
        icon={<Feather className="h-6 w-6" aria-hidden="true" />}
        shape="cookie9"
        tone="primary"
        title="Nouveau projet"
        subtitle="Créez un espace pour collaborer avec votre équipe"
      />

      {/* Étapes */}
      <motion.ol 
        className="mb-8 flex items-center justify-center gap-3"
        aria-label="Étapes de création"
        {...enterUp(0.08, 12)}
      >
        {[1, 2].map((s) => (
          <li key={s} className="flex items-center gap-3">
            {s === 2 && <span className="h-px w-10 bg-m3-outline-variant sm:w-16" aria-hidden="true" />}
            <button
              type="button"
              onClick={() => s < step && setStep(s)}
              aria-current={s === step ? "step" : undefined}
              disabled={s > step}
              className={cn(
                "state-layer flex items-center gap-2 rounded-full py-1 pl-1 pr-3 disabled:cursor-default",
                s < step ? "cursor-pointer" : "cursor-default"
              )}
            >
              <motion.span
                className={cn(
                  "flex h-8 w-8 items-center justify-center type-label-l transition-colors",
                  s === step 
                    ? "bg-m3-primary text-m3-on-primary" 
                    : s < step 
                      ? "bg-m3-success-container text-m3-on-success-container" 
                      : "bg-m3-surface-container-highest text-m3-on-surface-variant"
                )}
                initial={false}
                animate={{ borderRadius: s === step ? 10 : 16 }}
                transition={spatialFast}
              >
                {s < step ? <Check className="h-4 w-4" aria-hidden="true" /> : s}
              </motion.span>
              <span className={cn(
                "hidden type-label-l sm:block",
                s === step ? "text-m3-on-surface" : "text-m3-on-surface-variant"
              )}>
                {s === 1 ? 'Informations' : 'Permissions'}
              </span>
            </button>
          </li>
        ))}
      </motion.ol>

      {/* Carte principale */}
      <motion.div
        className="overflow-hidden rounded-[28px] bg-m3-surface-container-low text-m3-on-surface"
        {...enterUp(0.14)}
      >
        {/* Aperçu du projet */}
        <div 
          className="relative h-40 overflow-hidden transition-colors duration-500"
          style={{ backgroundColor: coverColor }}
          aria-hidden="true"
        >
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: COVER_PATTERN }} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <motion.p 
              className="type-headline-s text-white"
              key={title || "placeholder"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ y: spatialFast, opacity: effectsDefault }}
            >
              {title || "Titre de votre projet"}
            </motion.p>
            {description && (
              <motion.p 
                className="mt-1 line-clamp-1 type-body-m text-white/85"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={effectsDefault}
              >
                {description}
              </motion.p>
            )}
          </div>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-6 p-6 md:p-8">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ x: spatialFast, opacity: effectsDefault }}
                className="space-y-6"
              >
                {/* Couleur */}
                <fieldset>
                  <legend className="mb-3 flex items-center gap-2 type-label-l text-m3-on-surface-variant">
                    <Palette className="h-4 w-4" aria-hidden="true" />
                    Couleur du projet
                  </legend>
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
                            "relative h-11 w-11",
                            selected && "ring-2 ring-m3-primary ring-offset-2 ring-offset-m3-surface-container-low"
                          )}
                          style={{ backgroundColor: color }}
                          initial={false}
                          animate={{ borderRadius: selected ? 22 : 14, scale: selected ? 1.08 : 1 }}
                          whileHover={{ scale: selected ? 1.08 : 1.05 }}
                          whileTap={{ scale: 0.92 }}
                          transition={spatialFast}
                        >
                          {selected && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={spatialFast}
                              className="absolute inset-0 flex items-center justify-center"
                            >
                              <Check className="h-5 w-5 text-white drop-shadow-md" aria-hidden="true" />
                            </motion.span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Titre */}
                <div className="space-y-2">
                  <Label htmlFor="title">
                    Titre du projet <span className="text-m3-error" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Roman d'aventure, Recueil de poèmes..."
                    maxLength={255}
                    aria-required="true"
                    autoFocus
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">
                    Description <span className="font-normal opacity-80">(optionnelle)</span>
                  </Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Décrivez brièvement votre projet pour vos collaborateurs..."
                    rows={3}
                    className="min-h-[96px]"
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ x: spatialFast, opacity: effectsDefault }}
                className="space-y-6"
              >
                {/* Permissions */}
                <fieldset>
                  <legend className="mb-3 flex items-center gap-2 type-label-l text-m3-on-surface-variant">
                    <Users2 className="h-4 w-4" aria-hidden="true" />
                    Droits par défaut des invités
                  </legend>
                  <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label="Droits par défaut des invités">
                    {permissionOptions.map((option) => {
                      const selected = defaultPermission === option.value;
                      return (
                        <motion.button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setDefaultPermission(option.value)}
                          className={cn(
                            "state-layer border p-4 text-left transition-colors",
                            selected
                              ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
                              : "border-m3-outline-variant text-m3-on-surface"
                          )}
                          initial={false}
                          animate={{ borderRadius: selected ? 16 : 24 }}
                          transition={spatialFast}
                        >
                          <div className="flex items-start gap-4">
                            <span className={cn("flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full", option.badge)}>
                              <option.icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="flex-1">
                              <p className="type-title-m">
                                {option.label}
                              </p>
                              <p className={cn("mt-0.5 type-body-m", selected ? "opacity-85" : "text-m3-on-surface-variant")}>
                                {option.description}
                              </p>
                            </div>
                            {selected && (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={spatialFast}
                                className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-m3-primary text-m3-on-primary"
                              >
                                <Check className="h-4 w-4" aria-hidden="true" />
                              </motion.span>
                            )}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </fieldset>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Erreur */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ y: spatialFast, opacity: effectsDefault }}
                className="flex items-center gap-2 rounded-[20px] bg-m3-error-container px-5 py-4 type-body-m text-m3-on-error-container"
                role="alert"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-m3-error" aria-hidden="true" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            {step === 2 && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setStep(1)}
              >
                Retour
              </Button>
            )}
            
            {step === 1 ? (
              <Button
                type="button"
                size="lg"
                onClick={() => canProceed && setStep(2)}
                disabled={!canProceed}
                className="flex-1"
              >
                <span>Continuer</span>
                <ArrowRight aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="lg"
                disabled={isCreating || !title.trim()}
                aria-busy={isCreating || undefined}
                className="flex-1"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" />
                    <span>Création...</span>
                  </>
                ) : (
                  <>
                    <Feather aria-hidden="true" />
                    <span>Créer le projet</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
}
