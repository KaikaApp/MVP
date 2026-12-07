"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { 
  PenLine, 
  Eye, 
  EyeOff, 
  Edit3, 
  Trash2, 
  Clock,
  Heart,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/m3/ui/button";
import { IconButton, PageHeader, ShapeBadge, Skeleton, enterUp, spatialDefault, effectsDefault } from "@/components/m3";
import { useFablesStore } from "@/lib/stores/fables";
import { FABLE_CATEGORIES } from "@/lib/fables/types";
import { findTheme } from "@/lib/shared/emotions";
import { detectCrisis } from "@/lib/shared/crisis";
import { CrisisWarningDialog } from "@/components/moderation/CrisisWarningDialog";

export default function MyFablesPage() {
  const { myFables, loading, fetchMyFables, deleteFable, publishFable, unpublishFable } = useFablesStore();

  useEffect(() => {
    fetchMyFables();
  }, [fetchMyFables]);

  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette fable ?")) {
      await deleteFable(id);
    }
  };

  // Fable en attente de confirmation après l'avertissement de détresse.
  const [crisisFableId, setCrisisFableId] = useState<string | null>(null);

  const handleTogglePublish = async (id: string, isPublished: boolean) => {
    if (isPublished) {
      await unpublishFable(id);
      return;
    }
    const fable = myFables.find((f) => f.id === id);
    if (fable && detectCrisis(`${fable.title}\n${fable.reader_question ?? ""}\n${fable.body}`)) {
      setCrisisFableId(id);
      return;
    }
    await publishFable(id);
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <PageHeader
        className="mb-2"
        backHref="/fables"
        backLabel="Retour aux fables"
        icon={<PenLine className="h-6 w-6" aria-hidden="true" />}
        shape="flower"
        tone="primary"
        title="Mes fables"
        subtitle={`${myFables.length} fable${myFables.length !== 1 ? "s" : ""}`}
        actions={
          <Button asChild>
            <Link href="/fables/new">
              <Plus aria-hidden="true" />
              Nouvelle fable
            </Link>
          </Button>
        }
      />

      {/* Liste des fables */}
      {loading ? (
        <div className="space-y-1" role="status" aria-label="Chargement de mes fables">
          {[1, 2, 3].map((i) => (
            <div key={i} className="m3-segment bg-m3-surface-container-low p-4 sm:p-5">
              <div className="flex items-start gap-4">
                <Skeleton className="h-20 w-20 rounded-[16px]" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : myFables.length === 0 ? (
        <motion.div className="py-16 text-center" {...enterUp(0.1)}>
          <motion.div className="mx-auto mb-6 w-fit" initial="rest" animate="rest" whileHover="hover">
            <ShapeBadge shape="flower" tone="primary" className="h-20 w-20">
              <PenLine className="h-9 w-9" aria-hidden="true" />
            </ShapeBadge>
          </motion.div>
          <h2 className="mb-2 type-headline-s text-m3-on-surface">
            Aucune fable pour le moment
          </h2>
          <p className="mx-auto mb-6 max-w-sm type-body-l text-m3-on-surface-variant">
            Commencez à écrire votre première histoire et partagez-la avec la communauté.
          </p>
          <Button asChild size="lg">
            <Link href="/fables/new">
              <PenLine aria-hidden="true" />
              Écrire ma première fable
            </Link>
          </Button>
        </motion.div>
      ) : (
        <ul className="space-y-1">
          {myFables.map((fable, index) => {
            const baseCategory = FABLE_CATEGORIES.find(c => c.value === fable.category);
            const theme = findTheme(fable.theme);
            // Fable du mobile : le thème remplace la catégorie par défaut.
            const category =
              theme && (!baseCategory || baseCategory.value === "other")
                ? { emoji: theme.emoji, label: theme.label }
                : baseCategory;
            const delay = Math.min(index, 8) * 0.05;
            
            return (
              <motion.li
                key={fable.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ y: { ...spatialDefault, delay }, opacity: { ...effectsDefault, delay } }}
                className="m3-segment group bg-m3-surface-container-low p-4 text-m3-on-surface sm:p-5"
              >
                <div className="flex items-start gap-4">
                  {/* Image */}
                  {fable.cover_image ? (
                    <img
                      src={fable.cover_image}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-[16px] object-cover sm:h-20 sm:w-20"
                    />
                  ) : (
                    <div
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[16px] bg-m3-tertiary-container transition-[border-radius] duration-500 group-hover:rounded-[28px] sm:h-20 sm:w-20"
                      aria-hidden="true"
                    >
                      <span className="text-2xl">{category?.emoji}</span>
                    </div>
                  )}

                  {/* Contenu */}
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className={cn(
                        "inline-flex h-6 items-center gap-1 rounded-[8px] px-2 type-label-m",
                        fable.is_published
                          ? "bg-m3-success-container text-m3-on-success-container"
                          : "bg-m3-surface-container-highest text-m3-on-surface-variant"
                      )}>
                        {fable.is_published ? (
                          <>
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Publié
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            Brouillon
                          </>
                        )}
                      </span>
                      <span className="type-label-m text-m3-on-surface-variant">
                        <span aria-hidden="true">{category?.emoji}</span> {category?.label}
                      </span>
                    </div>

                    <h2 className="mb-1 truncate type-title-l text-m3-on-surface">
                      {fable.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 type-label-m text-m3-on-surface-variant">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {fable.reading_time} min
                      </span>
                      {fable.is_published && (
                        <span className="flex items-center gap-1">
                          <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="sr-only">J&apos;aime :</span>
                          {fable.likes_count}
                        </span>
                      )}
                      <span>
                        Modifié le {new Date(fable.updated_at).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="-mr-1 -mt-1 flex shrink-0 flex-col items-center sm:flex-row">
                    <Link
                      href={`/fables/edit/${fable.slug}`}
                      aria-label={`Modifier « ${fable.title} »`}
                      title="Modifier"
                      className="state-layer flex h-10 w-10 items-center justify-center rounded-full text-m3-on-surface-variant"
                    >
                      <Edit3 className="h-[18px] w-[18px]" aria-hidden="true" />
                    </Link>
                    <IconButton
                      label={fable.is_published ? `Dépublier « ${fable.title} »` : `Publier « ${fable.title} »`}
                      onClick={() => handleTogglePublish(fable.id, fable.is_published)}
                    >
                      {fable.is_published ? (
                        <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                      ) : (
                        <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                      )}
                    </IconButton>
                    <IconButton
                      label={`Supprimer « ${fable.title} »`}
                      onClick={() => handleDelete(fable.id)}
                      className="text-m3-error"
                    >
                      <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
                    </IconButton>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
      <CrisisWarningDialog
        open={crisisFableId !== null}
        onBack={() => setCrisisFableId(null)}
        onContinue={() => {
          const id = crisisFableId;
          setCrisisFableId(null);
          if (id) void publishFable(id);
        }}
      />
    </div>
  );
}
