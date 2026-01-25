"use client";

import { motion } from "framer-motion";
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
    <div className="flex items-center -space-x-2">
      {visibleUsers.map((presence, index) => {
        const displayName = getDisplayName(presence.user);
        const initials = getInitials(displayName);

        return (
          <motion.div
            key={presence.user_id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ delay: index * 0.05 }}
            className="relative group"
            style={{ zIndex: maxVisible - index }}
          >
            {presence.user.user_metadata?.avatar_url ? (
              <img
                src={presence.user.user_metadata.avatar_url}
                alt={displayName}
                className="w-8 h-8 rounded-full border-2 border-white object-cover"
              />
            ) : (
              <div
                className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-medium"
                style={{ backgroundColor: presence.color }}
              >
                {initials}
              </div>
            )}

            {/* Indicateur en ligne */}
            <span 
              className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white"
              style={{ backgroundColor: presence.color }}
            />

            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              {displayName}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
            </div>
          </motion.div>
        );
      })}

      {extraCount > 0 && (
        <div className="w-8 h-8 rounded-full bg-cream-200 border-2 border-white flex items-center justify-center text-text-muted text-xs font-medium">
          +{extraCount}
        </div>
      )}
    </div>
  );
}


