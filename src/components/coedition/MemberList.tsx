"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, MoreVertical, UserMinus, Check } from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { getDisplayName, getInitials, getUserColor } from "@/lib/coedition/utils";
import { ROLE_LABELS, type MemberRole, type CoeditionMemberWithUser } from "@/lib/coedition/types";

interface MemberListProps {
  members: CoeditionMemberWithUser[];
  isOwner: boolean;
  projectId: string;
}

const roleColors: Record<MemberRole, { bg: string; text: string; dot: string }> = {
  owner: { bg: "bg-amber-100", text: "text-amber-700", dot: "bg-amber-500" },
  editor: { bg: "bg-emerald-100", text: "text-emerald-700", dot: "bg-emerald-500" },
  commenter: { bg: "bg-sky-100", text: "text-sky-700", dot: "bg-sky-500" },
  viewer: { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" },
};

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
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-slate-200/50 shadow-xl shadow-slate-200/30 overflow-hidden">
      <div className="divide-y divide-slate-100">
        {members.map((member, index) => {
          const displayName = getDisplayName(member.user);
          const initials = getInitials(displayName);
          const color = getUserColor(member.user_id);
          const isCurrentMemberOwner = member.role === "owner";
          const roleStyle = roleColors[member.role];

          return (
            <motion.div 
              key={member.id} 
              className="p-4 hover:bg-slate-50/50 transition-colors"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="flex items-center gap-3">
                {/* Avatar */}
                {member.user.user_metadata?.avatar_url ? (
                  <img
                    src={member.user.user_metadata.avatar_url}
                    alt={displayName}
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-white shadow-md"
                  />
                ) : (
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-white font-semibold text-sm ring-2 ring-white shadow-md"
                    style={{ backgroundColor: color }}
                  >
                    {initials}
                  </div>
                )}

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800 truncate">
                      {displayName}
                    </span>
                    {isCurrentMemberOwner && (
                      <Crown className="w-4 h-4 text-amber-500 flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${roleStyle.dot}`} />
                    <span className={`text-xs font-medium ${roleStyle.text}`}>
                      {ROLE_LABELS[member.role]}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                {isOwner && !isCurrentMemberOwner && (
                  <div className="relative">
                    <button
                      onClick={() => setSelectedMember(
                        selectedMember === member.id ? null : member.id
                      )}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <MoreVertical className="w-4 h-4 text-slate-400" />
                    </button>

                    <AnimatePresence>
                      {selectedMember === member.id && (
                        <motion.div
                          initial={{ opacity: 0, y: 5, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 5, scale: 0.95 }}
                          className="absolute right-0 mt-1 w-52 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-20"
                        >
                          <div className="px-4 py-2 text-xs text-slate-500 font-medium uppercase tracking-wider">
                            Changer le rôle
                          </div>
                          {(["editor", "commenter", "viewer"] as MemberRole[]).map((role) => {
                            const isSelected = member.role === role;
                            const style = roleColors[role];
                            return (
                              <button
                                key={role}
                                onClick={() => handleRoleChange(member.id, role)}
                                className={`w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 transition-colors flex items-center justify-between ${
                                  isSelected ? "bg-violet-50" : ""
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                                  <span className={isSelected ? "text-violet-700 font-medium" : "text-slate-700"}>
                                    {ROLE_LABELS[role]}
                                  </span>
                                </div>
                                {isSelected && (
                                  <Check className="w-4 h-4 text-violet-600" />
                                )}
                              </button>
                            );
                          })}
                          <div className="h-px bg-slate-100 my-2" />
                          <button
                            onClick={() => handleRemove(member.id)}
                            className="w-full px-4 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-2"
                          >
                            <UserMinus className="w-4 h-4" />
                            Retirer du projet
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {members.length === 0 && (
        <div className="p-10 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
            <UserMinus className="w-6 h-6 text-slate-400" />
          </div>
          <p className="text-slate-500">Aucun membre</p>
        </div>
      )}
    </div>
  );
}
