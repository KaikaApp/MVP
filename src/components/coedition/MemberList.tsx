"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, MoreVertical, UserMinus, ChevronDown } from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { getDisplayName, getInitials, getUserColor } from "@/lib/coedition/utils";
import { ROLE_LABELS, type MemberRole, type CoeditionMemberWithUser } from "@/lib/coedition/types";

interface MemberListProps {
  members: CoeditionMemberWithUser[];
  isOwner: boolean;
  projectId: string;
}

export function MemberList({ members, isOwner, projectId }: MemberListProps) {
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const { updateMemberRole, removeMember } = useCoeditionStore();

  const handleRoleChange = async (memberId: string, role: MemberRole) => {
    await updateMemberRole(memberId, role);
    setSelectedMember(null);
  };

  const handleRemove = async (memberId: string) => {
    if (!confirm("Retirer ce membre du projet ?")) return;
    await removeMember(memberId);
    setSelectedMember(null);
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-cream-200/50 overflow-hidden">
      <div className="divide-y divide-cream-100">
        {members.map((member) => {
          const displayName = getDisplayName(member.user);
          const initials = getInitials(displayName);
          const color = getUserColor(member.user_id);
          const isCurrentMemberOwner = member.role === "owner";

          return (
            <div key={member.id} className="p-4">
              <div className="flex items-center gap-3">
                {/* Avatar */}
                {member.user.user_metadata?.avatar_url ? (
                  <img
                    src={member.user.user_metadata.avatar_url}
                    alt={displayName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium text-sm"
                    style={{ backgroundColor: color }}
                  >
                    {initials}
                  </div>
                )}

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-text-primary truncate">
                      {displayName}
                    </span>
                    {isCurrentMemberOwner && (
                      <Crown className="w-4 h-4 text-amber-500 flex-shrink-0" />
                    )}
                  </div>
                  <span className="text-xs text-text-muted">
                    {ROLE_LABELS[member.role]}
                  </span>
                </div>

                {/* Actions */}
                {isOwner && !isCurrentMemberOwner && (
                  <div className="relative">
                    <button
                      onClick={() => setSelectedMember(
                        selectedMember === member.id ? null : member.id
                      )}
                      className="p-1.5 hover:bg-cream-100 rounded-lg transition-colors"
                    >
                      <MoreVertical className="w-4 h-4 text-text-muted" />
                    </button>

                    <AnimatePresence>
                      {selectedMember === member.id && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 5 }}
                          className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-cream-200 py-1 z-20"
                        >
                          <div className="px-3 py-2 text-xs text-text-muted border-b border-cream-100">
                            Changer le rôle
                          </div>
                          {(["editor", "commenter", "viewer"] as MemberRole[]).map((role) => (
                            <button
                              key={role}
                              onClick={() => handleRoleChange(member.id, role)}
                              className={`w-full px-3 py-2 text-left text-sm hover:bg-cream-50 transition-colors ${
                                member.role === role ? "text-indigo-600 bg-indigo-50" : "text-text-primary"
                              }`}
                            >
                              {ROLE_LABELS[role]}
                            </button>
                          ))}
                          <div className="border-t border-cream-100 mt-1 pt-1">
                            <button
                              onClick={() => handleRemove(member.id)}
                              className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                            >
                              <UserMinus className="w-4 h-4" />
                              Retirer du projet
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {members.length === 0 && (
        <div className="p-8 text-center text-text-muted">
          Aucun membre
        </div>
      )}
    </div>
  );
}

