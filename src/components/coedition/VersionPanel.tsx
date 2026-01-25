"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, History, RotateCcw, Plus, Loader2 } from "lucide-react";
import { useCoeditionStore, useCoeditionPermissions } from "@/lib/stores/coedition";
import { formatDateTime, formatRelativeTime } from "@/lib/coedition/utils";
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
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-cream-200">
        <h3 className="font-display font-semibold text-text-primary flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-500" />
          Historique
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-cream-100 rounded-lg transition-colors"
        >
          <X className="w-4 h-4 text-text-muted" />
        </button>
      </div>

      {/* Contenu */}
      <div className="flex-1 overflow-y-auto">
        {/* Créer une version */}
        {canEdit && (
          <div className="p-4 border-b border-cream-200">
            {showCreateForm ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={versionTitle}
                  onChange={(e) => setVersionTitle(e.target.value)}
                  placeholder="Nom de la version (optionnel)"
                  className="w-full px-3 py-2 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleCreate}
                    disabled={isCreating}
                    className="flex-1 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    {isCreating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    Créer
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateForm(false);
                      setVersionTitle("");
                    }}
                    className="px-4 py-2 text-text-muted hover:text-text-primary transition-colors text-sm"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowCreateForm(true)}
                className="w-full py-2 border-2 border-dashed border-cream-300 hover:border-indigo-300 rounded-xl text-sm text-text-muted hover:text-indigo-500 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Créer un point de sauvegarde
              </button>
            )}
          </div>
        )}

        {/* Liste des versions */}
        <div className="p-4 space-y-3">
          {versions.length === 0 ? (
            <div className="text-center py-8 text-text-muted">
              <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Aucune version sauvegardée</p>
              <p className="text-xs mt-1">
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-3 rounded-xl border ${
        isLatest 
          ? "border-indigo-200 bg-indigo-50" 
          : "border-cream-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm text-text-primary">
              {version.title || `Version ${version.version_number}`}
            </span>
            {isLatest && (
              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs rounded-full font-medium">
                Dernière
              </span>
            )}
          </div>
          <p className="text-xs text-text-muted mt-1">
            {formatDateTime(version.created_at)}
          </p>
          <p className="text-xs text-text-light mt-0.5">
            {version.word_count} mots
          </p>
        </div>

        {canRestore && !isLatest && (
          <button
            onClick={onRestore}
            disabled={isRestoring}
            className="p-1.5 hover:bg-cream-100 rounded-lg transition-colors text-text-muted hover:text-indigo-500"
            title="Restaurer cette version"
          >
            {isRestoring ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RotateCcw className="w-4 h-4" />
            )}
          </button>
        )}
      </div>
    </motion.div>
  );
}


