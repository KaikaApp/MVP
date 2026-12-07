"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, MoreVertical, UserMinus, Check } from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { getDisplayName, getInitials, getUserColor } from "@/lib/coedition/utils";
import { spatialFast, effectsDefault } from "@/components/m3";
import { cn } from "@/lib/utils";
import { menuItemClass, menuSurfaceClass } from "./m3-ui";
import { ROLE_LABELS, type MemberRole, type CoeditionMemberWithUser } from "@/lib/coedition/types";

interface MemberListProps {
  members: CoeditionMemberWithUser[];
  isOwner: boolean;
  projectId: string;
}

const roleColors: Record<MemberRole, { bg: string; text: string; dot: string }> = {
  owner: { bg: "bg-m3-tertiary-container", text: "text-m3-tertiary", dot: "bg-m3-tertiary" },
  editor: { bg: "bg-m3-success-container", text: "text-m3-success", dot: "bg-m3-success" },
  commenter: { bg: "bg-m3-secondary-container", text: "text-m3-secondary", dot: "bg-m3-secondary" },
  viewer: { bg: "bg-m3-surface-container-highest", text: "text-m3-on-surface-variant", dot: "bg-m3-outline" },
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
    <div className="text-m3-on-surface">
      <ul className="flex flex-col gap-0.5" aria-label="Membres du projet">
        {members.map((member, index) => {
          const displayName = getDisplayName(member.user);
          const initials = getInitials(displayName);
          const color = getUserColor(member.user_id);
          const isCurrentMemberOwner = member.role === "owner";
          const roleStyle = roleColors[member.role];
          const menuOpen = selectedMember === member.id;

          return (
            <motion.li 
              key={member.id} 
              className={cn(
                "m3-segment relative bg-m3-surface-container-low p-4",
                menuOpen && "z-20"
              )}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ x: { ...spatialFast, delay: index * 0.05 }, opacity: { ...effectsDefault, delay: index * 0.05 } }}
            >
              <div className="flex items-center gap-3">
                {/* Avatar */}
                {member.user.user_metadata?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={member.user.user_metadata.avatar_url}
                    alt=""
                    className="h-11 w-11 rounded-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full type-label-l text-white"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  >
                    {initials}
                  </div>
                )}

                {/* Infos */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate type-title-s text-m3-on-surface">
                      {displayName}
                    </span>
                    {isCurrentMemberOwner && (
                      <Crown className="h-4 w-4 flex-shrink-0 text-m3-tertiary" aria-label="Propriétaire" />
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${roleStyle.dot}`} aria-hidden="true" />
                    <span className={`type-label-m ${roleStyle.text}`}>
                      {ROLE_LABELS[member.role]}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                {isOwner && !isCurrentMemberOwner && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setSelectedMember(
                        selectedMember === member.id ? null : member.id
                      )}
                      aria-label={`Options pour ${displayName}`}
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      className={cn(
                        "state-layer flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                        menuOpen
                          ? "bg-m3-secondary-container text-m3-on-secondary-container"
                          : "text-m3-on-surface-variant"
                      )}
                    >
                      <MoreVertical className="h-5 w-5" aria-hidden="true" />
                    </button>

                    <AnimatePresence>
                      {menuOpen && (
                        <motion.div
                          role="menu"
                          aria-label={`Rôle de ${displayName}`}
                          initial={{ opacity: 0, y: -8, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.95 }}
                          transition={spatialFast}
                          style={{ transformOrigin: "top right" }}
                          className={cn(menuSurfaceClass, "w-56")}
                        >
                          <div className="px-4 pb-1 pt-2 type-label-m uppercase tracking-wider text-m3-on-surface-variant">
                            Changer le rôle
                          </div>
                          {(["editor", "commenter", "viewer"] as MemberRole[]).map((role) => {
                            const isSelected = member.role === role;
                            const style = roleColors[role];
                            return (
                              <button
                                key={role}
                                type="button"
                                role="menuitemradio"
                                aria-checked={isSelected}
                                onClick={() => handleRoleChange(member.id, role)}
                                className={cn(
                                  menuItemClass,
                                  "justify-between",
                                  isSelected && "bg-m3-secondary-container text-m3-on-secondary-container"
                                )}
                              >
                                <span className="flex items-center gap-3">
                                  <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
                                  <span>{ROLE_LABELS[role]}</span>
                                </span>
                                {isSelected && (
                                  <Check className="h-4 w-4" aria-hidden="true" />
                                )}
                              </button>
                            );
                          })}
                          <div className="my-2 h-px bg-m3-outline-variant" role="separator" />
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleRemove(member.id)}
                            className={cn(menuItemClass, "text-m3-error")}
                          >
                            <UserMinus className="h-5 w-5" aria-hidden="true" />
                            Retirer du projet
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.li>
          );
        })}
      </ul>

      {members.length === 0 && (
        <div className="rounded-[24px] bg-m3-surface-container-low p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-m3-surface-container-highest">
            <UserMinus className="h-6 w-6 text-m3-on-surface-variant" aria-hidden="true" />
          </div>
          <p className="type-body-m text-m3-on-surface-variant">Aucun membre</p>
        </div>
      )}
    </div>
  );
}
