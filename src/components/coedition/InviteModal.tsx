"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, Link as LinkIcon, Eye, MessageSquare, Edit3, Loader2 } from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { generateInviteUrl } from "@/lib/coedition/utils";
import { PERMISSION_LABELS, type Permission, type CoeditionInvite } from "@/lib/coedition/types";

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
    { value: "view" as Permission, label: "Lecture", icon: Eye },
    { value: "comment" as Permission, label: "Commentaire", icon: MessageSquare },
    { value: "edit" as Permission, label: "Édition", icon: Edit3 },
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

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-2xl shadow-2xl z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-cream-200">
              <h2 className="text-xl font-display font-semibold text-text-primary">
                Inviter des collaborateurs
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-cream-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-text-muted" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Créer une invitation */}
              <div>
                <h3 className="text-sm font-medium text-text-primary mb-3">
                  Créer un lien d'invitation
                </h3>
                
                <div className="flex gap-2">
                  <div className="flex-1 flex bg-cream-50 rounded-xl p-1">
                    {permissionOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setSelectedPermission(option.value)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                          selectedPermission === option.value
                            ? "bg-white text-indigo-600 shadow-sm"
                            : "text-text-muted hover:text-text-primary"
                        }`}
                      >
                        <option.icon className="w-4 h-4" />
                        <span>{option.label}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleCreateInvite}
                    disabled={isCreating}
                    className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 text-white rounded-xl font-medium transition-colors flex items-center gap-2"
                  >
                    {isCreating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <LinkIcon className="w-4 h-4" />
                    )}
                    <span>Créer</span>
                  </button>
                </div>
              </div>

              {/* Liste des invitations actives */}
              {activeInvites.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-text-primary mb-3">
                    Liens actifs
                  </h3>
                  
                  <div className="space-y-2">
                    {activeInvites.map((invite) => (
                      <div
                        key={invite.id}
                        className="flex items-center gap-3 p-3 bg-cream-50 rounded-xl"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-text-muted truncate">
                              {generateInviteUrl(invite.token)}
                            </span>
                            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs rounded-full font-medium">
                              {PERMISSION_LABELS[invite.permission]}
                            </span>
                          </div>
                          <p className="text-xs text-text-light mt-1">
                            {invite.uses} utilisation{invite.uses !== 1 ? "s" : ""}
                            {invite.max_uses && ` / ${invite.max_uses} max`}
                          </p>
                        </div>

                        <button
                          onClick={() => handleCopy(invite.token)}
                          className="p-2 hover:bg-white rounded-lg transition-colors"
                        >
                          {copiedToken === invite.token ? (
                            <Check className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <Copy className="w-4 h-4 text-text-muted" />
                          )}
                        </button>

                        <button
                          onClick={() => handleRevoke(invite.id)}
                          className="px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          Révoquer
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Info */}
              <p className="text-xs text-text-muted text-center">
                Les personnes qui utilisent ce lien rejoindront le projet avec le niveau d'accès choisi.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

