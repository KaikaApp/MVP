"use client";

/**
 * Échange SOS de 30 minutes, en temps réel (sos_messages, sos_rooms).
 * Anonyme : le site ne connaît que les rôles (my_role du salon, is_mine de
 * chaque message), jamais l'identifiant de l'autre personne.
 */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ban, Clock, Flag, MoreVertical, PhoneOff, Send } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { spatialFast, effectsDefault } from "@/components/m3";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";
import { useSOSStore } from "@/lib/stores/sos";
import {
  SOS_MESSAGE_MAX_LENGTH,
  formatCountdown,
  iAmRequester,
  intentEmoji,
  intentLabel,
  secondsLeft,
} from "@/lib/sos/types";
import { BlockAuthorDialog } from "@/components/fables/FableAnswers";
import { SOSReportDialog } from "./SOSReportDialog";
import { SOSBreathingButton } from "./SOSSupport";

export function SOSChat() {
  const {
    room,
    messages,
    busy,
    error,
    sendMessage,
    closeRoom,
    expireRoom,
    reportRoom,
    blockPartner,
    subscribeToRoom,
  } = useSOSStore();
  const [draft, setDraft] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [remaining, setRemaining] = useState(() => (room ? secondsLeft(room) : 0));
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  useEscapeKey(menuOpen, () => setMenuOpen(false));

  useEffect(() => subscribeToRoom(), [subscribeToRoom, room?.id]);

  // Compte à rebours ; l'échange se ferme seul au bout de 30 minutes.
  useEffect(() => {
    if (!room) return;
    const t = setInterval(() => {
      const left = secondsLeft(room);
      setRemaining(left);
      if (left === 0) {
        clearInterval(t);
        void expireRoom();
      }
    }, 1000);
    return () => clearInterval(t);
  }, [room, expireRoom]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  if (!room) return null;
  const isOwner = iAmRequester(room);

  const handleSend = async () => {
    if (!draft.trim()) return;
    if (await sendMessage(draft)) {
      setDraft("");
      inputRef.current?.focus();
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[28px] bg-m3-surface-container-low text-m3-on-surface">
      <div className="flex items-center justify-between gap-3 border-b border-m3-outline-variant bg-m3-surface-container px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-m3-secondary-container text-lg"
            aria-hidden="true"
          >
            {intentEmoji(room.intent)}
          </span>
          <div className="min-w-0">
            <p className="truncate type-title-m">
              {isOwner ? "Votre écoutant·e" : "La personne que vous écoutez"}
            </p>
            <p className="truncate type-body-s text-m3-on-surface-variant">{intentLabel(room.intent)}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <span
            className={cn(
              "inline-flex h-8 items-center gap-1 rounded-full px-3 type-label-m tabular-nums",
              remaining < 300 ? "bg-m3-error-container text-m3-on-error-container" : "bg-m3-surface-container-high"
            )}
            aria-label={`Temps restant : ${formatCountdown(remaining)}`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {formatCountdown(remaining)}
          </span>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Options de l'échange"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="state-layer flex h-12 w-12 items-center justify-center rounded-full text-m3-on-surface-variant"
            >
              <MoreVertical className="h-5 w-5" aria-hidden="true" />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, scale: 0.95, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -8 }}
                  transition={{ scale: spatialFast, y: spatialFast, opacity: effectsDefault }}
                  style={{ transformOrigin: "top right" }}
                  className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-[16px] bg-m3-surface-container py-2 elev-2"
                >
                  <MenuItem
                    icon={<PhoneOff className="h-5 w-5" aria-hidden="true" />}
                    onClick={() => {
                      setMenuOpen(false);
                      void closeRoom();
                    }}
                  >
                    Terminer l&apos;échange
                  </MenuItem>
                  <div className="my-1 border-t border-m3-outline-variant" role="separator" />
                  <MenuItem
                    icon={<Flag className="h-5 w-5 text-m3-tertiary" aria-hidden="true" />}
                    onClick={() => {
                      setMenuOpen(false);
                      setReporting(true);
                    }}
                  >
                    Signaler
                  </MenuItem>
                  <MenuItem
                    icon={<Ban className="h-5 w-5 text-m3-error" aria-hidden="true" />}
                    onClick={() => {
                      setMenuOpen(false);
                      setBlocking(true);
                    }}
                  >
                    Bloquer et terminer
                  </MenuItem>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        <p className="mx-auto max-w-sm rounded-[16px] bg-m3-surface-container px-4 py-3 text-center type-body-s text-m3-on-surface-variant">
          {isOwner
            ? "Quelqu'un est là pour vous écouter. Prenez votre temps."
            : "Écoutez sans juger. En cas de danger, orientez vers le 3114 ou le 15."}
        </p>
        {messages.map((m) => {
          const mine = m.is_mine;
          return (
            <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <p
                className={cn(
                  "max-w-[80%] whitespace-pre-wrap rounded-[20px] px-4 py-2.5 type-body-l",
                  mine
                    ? "rounded-br-[6px] bg-m3-primary text-m3-on-primary"
                    : "rounded-bl-[6px] bg-m3-surface-container-high text-m3-on-surface"
                )}
              >
                {m.content}
              </p>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <div className="border-t border-m3-outline-variant bg-m3-surface-container px-3 py-3">
        <div className="mb-2 flex justify-center">
          <SOSBreathingButton variant="ghost" />
        </div>
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            rows={1}
            maxLength={SOS_MESSAGE_MAX_LENGTH}
            placeholder="Écrivez votre message…"
            aria-label="Votre message"
            className="max-h-32 min-h-12 flex-1 resize-none rounded-[24px] bg-m3-surface-container-high px-4 py-3 type-body-l text-m3-on-surface placeholder:text-m3-on-surface-variant/70 focus:outline-none focus-visible:outline-2 focus-visible:outline-m3-primary"
          />
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={!draft.trim() || busy}
            aria-label="Envoyer"
            className="state-layer flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-m3-primary text-m3-on-primary disabled:opacity-40"
          >
            <Send className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {reporting && <SOSReportDialog onClose={() => setReporting(false)} onSubmit={reportRoom} />}
      </AnimatePresence>
      <AnimatePresence>
        {blocking && (
          <BlockAuthorDialog
            labelledBy="sos-block-title"
            onCancel={() => setBlocking(false)}
            onConfirm={async () => {
              await blockPartner();
              setBlocking(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuItem({
  icon,
  onClick,
  children,
}: {
  icon: React.ReactNode;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="state-layer flex h-12 w-full items-center gap-3 px-4 type-label-l text-m3-on-surface"
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}
