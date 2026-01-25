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
  Share2
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { generateInviteUrl } from "@/lib/coedition/utils";
import { PERMISSION_LABELS, type Permission } from "@/lib/coedition/types";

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
      color: "from-slate-500 to-slate-600",
      bg: "bg-slate-100",
      textColor: "text-slate-700"
    },
    { 
      value: "comment" as Permission, 
      label: "Commentaire", 
      icon: MessageSquare,
      color: "from-amber-500 to-orange-500",
      bg: "bg-amber-100",
      textColor: "text-amber-700"
    },
    { 
      value: "edit" as Permission, 
      label: "Édition", 
      icon: Edit3,
      color: "from-emerald-500 to-teal-500",
      bg: "bg-emerald-100",
      textColor: "text-emerald-700"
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
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-3xl shadow-2xl z-50 overflow-hidden"
          >
            {/* Header avec gradient */}
            <div className="relative bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <Share2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-display font-semibold text-white">
                      Inviter des collaborateurs
                    </h2>
                    <p className="text-white/70 text-sm">
                      Partagez un lien pour inviter
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/10 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Créer une invitation */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Niveau d'accès
                </label>
                
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {permissionOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setSelectedPermission(option.value)}
                      className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                        selectedPermission === option.value
                          ? "border-violet-500 bg-violet-50 shadow-lg shadow-violet-500/10"
                          : "border-slate-200 hover:border-violet-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${option.color} flex items-center justify-center`}>
                        <option.icon className="w-5 h-5 text-white" />
                      </div>
                      <span className={`text-sm font-semibold ${
                        selectedPermission === option.value ? "text-violet-700" : "text-slate-700"
                      }`}>
                        {option.label}
                      </span>
                      {selectedPermission === option.value && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center"
                        >
                          <Check className="w-3 h-3 text-white" />
                        </motion.div>
                      )}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleCreateInvite}
                  disabled={isCreating}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:from-slate-300 disabled:to-slate-300 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Création...</span>
                    </>
                  ) : (
                    <>
                      <LinkIcon className="w-5 h-5" />
                      <span>Générer un lien d'invitation</span>
                    </>
                  )}
                </button>
              </div>

              {/* Liste des invitations actives */}
              {activeInvites.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3">
                    Liens actifs ({activeInvites.length})
                  </h3>
                  
                  <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                    {activeInvites.map((invite) => {
                      const option = permissionOptions.find(o => o.value === invite.permission);
                      return (
                        <motion.div
                          key={invite.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/50"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 ${option?.bg || 'bg-slate-100'} ${option?.textColor || 'text-slate-700'} text-xs rounded-md font-semibold`}>
                                {option?.icon && <option.icon className="w-3 h-3" />}
                                {PERMISSION_LABELS[invite.permission]}
                              </span>
                              <span className="text-xs text-slate-400">
                                {invite.uses} utilisation{invite.uses !== 1 ? "s" : ""}
                              </span>
                            </div>
                            <p className="text-xs font-mono text-slate-500 truncate">
                              {generateInviteUrl(invite.token)}
                            </p>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleCopy(invite.token)}
                              className="p-2 hover:bg-white rounded-lg transition-colors"
                              title="Copier le lien"
                            >
                              {copiedToken === invite.token ? (
                                <Check className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Copy className="w-4 h-4 text-slate-400" />
                              )}
                            </button>

                            <button
                              onClick={() => handleRevoke(invite.id)}
                              className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg transition-colors font-medium"
                            >
                              Révoquer
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Info */}
              <p className="text-xs text-slate-500 text-center bg-slate-50 rounded-lg p-3">
                💡 Les personnes qui utilisent ce lien rejoindront automatiquement le projet avec le niveau d'accès choisi.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
