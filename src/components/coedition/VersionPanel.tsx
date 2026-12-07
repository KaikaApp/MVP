"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, History, RotateCcw, Plus, Loader2 } from "lucide-react";
import { useCoeditionStore, useCoeditionPermissions } from "@/lib/stores/coedition";
import { formatDateTime, formatRelativeTime } from "@/lib/coedition/utils";
import { IconButton, enterUp } from "@/components/m3";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { cn } from "@/lib/utils";
import type { CoeditionVersion } from "@/lib/coedition/types";

interface VersionPanelProps {
  documentId: string;
  onClose: () => void;
}

export function VersionPanel({ documentId, onClose }: VersionPanelProps) {
  const { versions, fetchVersions, createVersion, restoreVersion } = useCoeditionStore();
  const { canEdit } = useCoeditionPermissions();
  
  const [isCreating, setIsCreating] = useState(false);
  const [versionTitle, setVersionTitle] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  useEffect(() => {
    fetchVersions(documentId);
  }, [documentId, fetchVersions]);

  const handleCreate = async () => {
    setIsCreating(true);
    await createVersion(versionTitle.trim() || undefined);
    setVersionTitle("");
    setShowCreateForm(false);
    setIsCreating(false);
  };

  const handleRestore = async (versionId: string) => {
    if (!confirm("Restaurer cette version ? Une nouvelle version sera créée avec le contenu actuel avant la restauration.")) {
      return;
    }
    
    setRestoringId(versionId);
    await restoreVersion(versionId);
    setRestoringId(null);
  };

  return (
    <div className="flex h-full flex-col text-m3-on-surface">
      {/* En-tête */}
      <div className="flex items-center justify-between gap-2 py-3 pl-5 pr-3">
        <h3 className="flex items-center gap-2 type-title-l text-m3-on-surface">
          <History className="h-5 w-5 text-m3-primary" aria-hidden="true" />
          Historique
        </h3>
        <IconButton label="Fermer l'historique" onClick={onClose}>
          <X className="h-5 w-5" aria-hidden="true" />
        </IconButton>
      </div>

      {/* Contenu */}
      <div className="flex-1 overflow-y-auto">
        {/* Créer une version */}
        {canEdit && (
          <div className="border-b border-m3-outline-variant/60 px-4 pb-4">
            {showCreateForm ? (
              <div className="space-y-3">
                <Input
                  type="text"
                  value={versionTitle}
                  onChange={(e) => setVersionTitle(e.target.value)}
                  placeholder="Nom de la version (optionnel)"
                  aria-label="Nom de la version"
                  className="h-12 type-body-m"
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={handleCreate}
                    disabled={isCreating}
                    className="flex-1"
                  >
                    {isCreating ? (
                      <Loader2 className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Plus aria-hidden="true" />
                    )}
                    Créer
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setShowCreateForm(false);
                      setVersionTitle("");
                    }}
                  >
                    Annuler
                  </Button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="state-layer flex h-12 w-full items-center justify-center gap-2 rounded-full border border-dashed border-m3-outline type-label-l text-m3-primary"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Créer un point de sauvegarde
              </button>
            )}
          </div>
        )}

        {/* Liste des versions */}
        <div className="space-y-2 p-4">
          {versions.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-m3-surface-container-highest">
                <History className="h-6 w-6 text-m3-on-surface-variant" aria-hidden="true" />
              </div>
              <p className="type-title-s text-m3-on-surface">Aucune version sauvegardée</p>
              <p className="mt-1 type-body-s text-m3-on-surface-variant">
                Les versions sont créées automatiquement
              </p>
            </div>
          ) : (
            versions.map((version, index) => (
              <VersionItem
                key={version.id}
                version={version}
                isLatest={index === 0}
                canRestore={canEdit}
                isRestoring={restoringId === version.id}
                onRestore={() => handleRestore(version.id)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface VersionItemProps {
  version: CoeditionVersion;
  isLatest: boolean;
  canRestore: boolean;
  isRestoring: boolean;
  onRestore: () => void;
}

function VersionItem({ version, isLatest, canRestore, isRestoring, onRestore }: VersionItemProps) {
  return (
    <motion.div
      {...enterUp(0, 10)}
      className={cn(
        "rounded-[20px] p-4",
        isLatest 
          ? "bg-m3-secondary-container text-m3-on-secondary-container" 
          : "bg-m3-surface-container-high text-m3-on-surface"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="type-title-s">
              {version.title || `Version ${version.version_number}`}
            </span>
            {isLatest && (
              <span className="rounded-full bg-m3-primary px-2 py-0.5 type-label-s text-m3-on-primary">
                Dernière
              </span>
            )}
          </div>
          <p className={cn("mt-1 type-body-s", isLatest ? "opacity-80" : "text-m3-on-surface-variant")}>
            {formatDateTime(version.created_at)}
          </p>
          <p className={cn("mt-0.5 type-body-s", isLatest ? "opacity-70" : "text-m3-on-surface-variant/80")}>
            {version.word_count} mots
          </p>
        </div>

        {canRestore && !isLatest && (
          <IconButton
            label="Restaurer cette version"
            onClick={onRestore}
            disabled={isRestoring}
            aria-busy={isRestoring || undefined}
            className="-mr-1 -mt-1 disabled:opacity-60"
          >
            {isRestoring ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
            )}
          </IconButton>
        )}
      </div>
    </motion.div>
  );
}
