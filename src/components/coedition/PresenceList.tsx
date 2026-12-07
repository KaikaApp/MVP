"use client";

import { motion } from "framer-motion";
import { effectsDefault, spatialFast } from "@/components/m3";
import { getDisplayName, getInitials } from "@/lib/coedition/utils";
import type { CoeditionPresenceWithUser } from "@/lib/coedition/types";

interface PresenceListProps {
  users: CoeditionPresenceWithUser[];
  maxVisible?: number;
}

export function PresenceList({ users, maxVisible = 5 }: PresenceListProps) {
  const visibleUsers = users.slice(0, maxVisible);
  const extraCount = users.length - maxVisible;

  if (users.length === 0) return null;

  return (
    <div className="flex items-center -space-x-2" role="group" aria-label="Personnes présentes sur le document">
      {visibleUsers.map((presence, index) => {
        const displayName = getDisplayName(presence.user);
        const initials = getInitials(displayName);

        return (
          <motion.div
            key={presence.user_id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ scale: { ...spatialFast, delay: index * 0.05 }, opacity: { ...effectsDefault, delay: index * 0.05 } }}
            className="group relative"
            style={{ zIndex: maxVisible - index }}
          >
            {presence.user.user_metadata?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={presence.user.user_metadata.avatar_url}
                alt={displayName}
                className="h-8 w-8 rounded-full border-2 border-m3-surface object-cover"
              />
            ) : (
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-m3-surface type-label-m text-white"
                style={{ backgroundColor: presence.color }}
                role="img"
                aria-label={displayName}
              >
                <span aria-hidden="true">{initials}</span>
              </div>
            )}

            {/* Indicateur en ligne (couleur du curseur du collaborateur) */}
            <span 
              className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-m3-surface"
              style={{ backgroundColor: presence.color }}
              aria-hidden="true"
            />

            {/* Infobulle */}
            <div
              className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-[8px] bg-m3-inverse-surface px-2 py-1 type-body-s text-m3-inverse-on-surface opacity-0 transition-opacity group-hover:opacity-100"
              aria-hidden="true"
            >
              {displayName}
            </div>
          </motion.div>
        );
      })}

      {extraCount > 0 && (
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-m3-surface bg-m3-secondary-container type-label-m text-m3-on-secondary-container"
          aria-label={`et ${extraCount} autre${extraCount > 1 ? "s" : ""}`}
          role="img"
        >
          <span aria-hidden="true">+{extraCount}</span>
        </div>
      )}
    </div>
  );
}
