"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, 
  Copy, 
  Check, 
  Link as LinkIcon, 
  Eye, 
  MessageSquare, 
  Edit3, 
  Loader2,
  Share2,
  Info
} from "lucide-react";
import { IconButton, ShapeBadge, effectsDefault, spatialFast } from "@/components/m3";
import { Button } from "@/components/m3/ui/button";
import { cn } from "@/lib/utils";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { generateInviteUrl } from "@/lib/coedition/utils";
import { PERMISSION_LABELS, type Permission } from "@/lib/coedition/types";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

export function InviteModal({ isOpen, onClose, projectId }: InviteModalProps) {
  const { createInvite, currentProjectInvites, revokeInvite } = useCoeditionStore();
  
  const [selectedPermission, setSelectedPermission] = useState<Permission>("view");
  const [isCreating, setIsCreating] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const permissionOptions = [
    { 
      value: "view" as Permission, 
      label: "Lecture", 
      icon: Eye,
      badge: "bg-m3-surface-container-highest text-m3-on-surface-variant",
    },
    { 
      value: "comment" as Permission, 
      label: "Commentaire", 
      icon: MessageSquare,
      badge: "bg-m3-tertiary-container text-m3-on-tertiary-container",
    },
    { 
      value: "edit" as Permission, 
      label: "Édition", 
      icon: Edit3,
      badge: "bg-m3-success-container text-m3-on-success-container",
    },
  ];

  const handleCreateInvite = async () => {
    setIsCreating(true);
    await createInvite({
      project_id: projectId,
      permission: selectedPermission,
    });
    setIsCreating(false);
  };

  const handleCopy = async (token: string) => {
    const url = generateInviteUrl(token);
    await navigator.clipboard.writeText(url);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const handleRevoke = async (inviteId: string) => {
    await revokeInvite(inviteId);
  };

  const activeInvites = currentProjectInvites.filter(i => i.is_active);

  useEscapeKey(isOpen, onClose);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Voile */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={effectsDefault}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40"
            aria-hidden="true"
          />

          {/* Fenêtre (centrée par un conteneur flex : framer-motion pilote transform) */}
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="coedition-invite-title"
              aria-describedby="coedition-invite-desc"
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ scale: spatialFast, y: spatialFast, opacity: effectsDefault }}
              className="pointer-events-auto flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-[28px] bg-m3-surface-container-high text-m3-on-surface elev-3"
            >
              {/* En-tête */}
              <div className="flex items-center justify-between gap-3 px-6 pb-2 pt-6">
                <motion.div className="flex items-center gap-4" initial="rest" animate="rest" whileHover="hover">
                  <ShapeBadge shape="cookie9" tone="primary" className="h-12 w-12">
                    <Share2 className="h-5 w-5" aria-hidden="true" />
                  </ShapeBadge>
                  <div>
                    <h2 id="coedition-invite-title" className="type-headline-s text-m3-on-surface">
                      Inviter des collaborateurs
                    </h2>
                    <p id="coedition-invite-desc" className="type-body-m text-m3-on-surface-variant">
                      Partagez un lien pour inviter
                    </p>
                  </div>
                </motion.div>
                <IconButton label="Fermer" onClick={onClose} className="-mr-2 self-start">
                  <X className="h-5 w-5" aria-hidden="true" />
                </IconButton>
              </div>

              {/* Contenu */}
              <div className="space-y-6 overflow-y-auto p-6">
                {/* Créer une invitation */}
                <div>
                  <p id="coedition-invite-access" className="mb-3 type-label-l text-m3-on-surface-variant">
                    Niveau d&apos;accès
                  </p>
                  
                  <div className="mb-4 grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="coedition-invite-access">
                    {permissionOptions.map((option) => {
                      const selected = selectedPermission === option.value;
                      return (
                        <motion.button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setSelectedPermission(option.value)}
                          className={cn(
                            "state-layer flex flex-col items-center gap-2 border px-2 py-4 transition-colors",
                            selected
                              ? "border-transparent bg-m3-secondary-container text-m3-on-secondary-container"
                              : "border-m3-outline-variant text-m3-on-surface"
                          )}
                          initial={false}
                          animate={{ borderRadius: selected ? 16 : 24 }}
                          transition={spatialFast}
                        >
                          <span className={cn("flex h-10 w-10 items-center justify-center rounded-full", option.badge)}>
                            {selected ? (
                              <Check className="h-5 w-5" aria-hidden="true" />
                            ) : (
                              <option.icon className="h-5 w-5" aria-hidden="true" />
                            )}
                          </span>
                          <span className="type-label-l">
                            {option.label}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <Button
                    type="button"
                    size="lg"
                    onClick={handleCreateInvite}
                    disabled={isCreating}
                    aria-busy={isCreating || undefined}
                    className="w-full"
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="animate-spin" aria-hidden="true" />
                        <span>Création...</span>
                      </>
                    ) : (
                      <>
                        <LinkIcon aria-hidden="true" />
                        <span>Générer un lien d&apos;invitation</span>
                      </>
                    )}
                  </Button>
                </div>

                {/* Liste des invitations actives */}
                {activeInvites.length > 0 && (
                  <div>
                    <h3 className="mb-3 type-title-s text-m3-on-surface">
                      Liens actifs ({activeInvites.length})
                    </h3>
                    
                    <ul className="flex max-h-48 flex-col gap-0.5 overflow-y-auto pr-1">
                      {activeInvites.map((invite) => {
                        const option = permissionOptions.find(o => o.value === invite.permission);
                        return (
                          <motion.li
                            key={invite.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ y: spatialFast, opacity: effectsDefault }}
                            className="m3-segment flex items-center gap-3 bg-m3-surface-container-lowest p-3"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="mb-1 flex items-center gap-2">
                                <span className={cn(
                                  "inline-flex h-6 items-center gap-1 rounded-full px-2 type-label-m",
                                  option?.badge || "bg-m3-surface-container-highest text-m3-on-surface-variant"
                                )}>
                                  {option?.icon && <option.icon className="h-3 w-3" aria-hidden="true" />}
                                  {PERMISSION_LABELS[invite.permission]}
                                </span>
                                <span className="type-body-s text-m3-on-surface-variant">
                                  {invite.uses} utilisation{invite.uses !== 1 ? "s" : ""}
                                </span>
                              </div>
                              <p className="truncate font-mono text-xs text-m3-on-surface-variant">
                                {generateInviteUrl(invite.token)}
                              </p>
                            </div>

                            <div className="flex items-center gap-1">
                              <IconButton
                                label={copiedToken === invite.token ? "Lien copié" : "Copier le lien"}
                                onClick={() => handleCopy(invite.token)}
                                className={cn(copiedToken === invite.token && "text-m3-success")}
                              >
                                {copiedToken === invite.token ? (
                                  <Check className="h-5 w-5" aria-hidden="true" />
                                ) : (
                                  <Copy className="h-5 w-5" aria-hidden="true" />
                                )}
                              </IconButton>

                              <button
                                type="button"
                                onClick={() => handleRevoke(invite.id)}
                                className="state-layer h-9 rounded-full px-3 type-label-m text-m3-error"
                              >
                                Révoquer
                              </button>
                            </div>
                          </motion.li>
                        );
                      })}
                    </ul>
                    <span className="sr-only" role="status" aria-live="polite">
                      {copiedToken ? "Lien copié dans le presse-papiers" : ""}
                    </span>
                  </div>
                )}

                {/* Info */}
                <p className="flex items-start gap-3 rounded-[20px] bg-m3-surface-container px-4 py-3 type-body-s text-m3-on-surface-variant">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-m3-primary" aria-hidden="true" />
                  <span>Les personnes qui utilisent ce lien rejoindront automatiquement le projet avec le niveau d&apos;accès choisi.</span>
                </p>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
