"use client";

/**
 * Chat avec Emma, commun au widget flottant et à la page /emma : bannière de
 * détresse, réponses rapides, menu (exercices, SOS, réglages, effacer,
 * supprimer) et saisie.
 */
import { memo, useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Eraser,
  Expand,
  HeartHandshake,
  Leaf,
  Minus,
  MoreVertical,
  PenLine,
  Phone,
  Plus,
  Send,
  SlidersHorizontal,
  Smile,
  Frown,
  Trash2,
  Wind,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { IconButton } from "@/components/m3";
import { Button } from "@/components/m3/ui/button";
import { FableModal } from "@/components/fables/fable-ui";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";
import { useEmmaStore } from "@/lib/stores/emma";
import { EMMA_LIMITS, EMMA_QUICK_MESSAGES, type EmmaMessage } from "@/lib/emma/types";
import { cn } from "@/lib/utils";

interface EmmaChatProps {
  /** « widget » : panneau flottant avec son en-tête ; « page » : écran /emma. */
  variant?: "widget" | "page";
  onClose?: () => void;
  onMinimize?: () => void;
}

export const EmmaChat = memo(function EmmaChat({ variant = "widget", onClose, onMinimize }: EmmaChatProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const messages = useEmmaStore((s) => s.messages);
  const isLoading = useEmmaStore((s) => s.isLoading);
  const isLoadingMessages = useEmmaStore((s) => s.isLoadingMessages);
  const error = useEmmaStore((s) => s.error);
  const showCrisisBanner = useEmmaStore((s) => s.showCrisisBanner);
  const sendMessage = useEmmaStore((s) => s.sendMessage);
  const startNewSession = useEmmaStore((s) => s.startNewSession);
  const showExercise = useEmmaStore((s) => s.showExercise);
  const showWritingPrompts = useEmmaStore((s) => s.showWritingPrompts);
  const dismissCrisisBanner = useEmmaStore((s) => s.dismissCrisisBanner);
  const initialize = useEmmaStore((s) => s.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = useCallback(
    async (value?: string) => {
      const text = (value ?? input).trim();
      if (!text || isLoading) return;
      if (value === undefined) setInput("");
      await sendMessage(text);
    },
    [input, isLoading, sendMessage]
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const isEmpty = messages.length === 0 && !isLoadingMessages;

  return (
    <div className="flex h-full min-h-0 flex-col bg-m3-surface-container-low">
      {variant === "widget" && (
        <div className="flex items-center justify-between gap-2 bg-m3-surface-container px-3 py-2">
          <div className="flex min-w-0 items-center gap-2 pl-1">
            <EmmaAvatar size="sm" />
            <span className="truncate type-title-m text-m3-on-surface">Emma</span>
          </div>
          <div className="flex items-center">
            <IconButton label="Nouvelle conversation" onClick={startNewSession}>
              <Plus className="h-5 w-5" aria-hidden="true" />
            </IconButton>
            <Link
              href="/emma"
              onClick={onMinimize}
              aria-label="Ouvrir en plein écran"
              title="Ouvrir en plein écran"
              className="state-layer inline-flex h-10 w-10 items-center justify-center rounded-full text-m3-on-surface-variant"
            >
              <Expand className="h-5 w-5" aria-hidden="true" />
            </Link>
            <EmmaChatMenu />
            {onMinimize && (
              <IconButton label="Réduire" onClick={onMinimize}>
                <Minus className="h-5 w-5" aria-hidden="true" />
              </IconButton>
            )}
            {onClose && (
              <IconButton label="Fermer" onClick={onClose}>
                <X className="h-5 w-5" aria-hidden="true" />
              </IconButton>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>{showCrisisBanner && <EmmaCrisisBanner onDismiss={dismissCrisisBanner} />}</AnimatePresence>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
        {isLoadingMessages ? (
          <p className="py-8 text-center type-body-m text-m3-on-surface-variant">Chargement de la conversation…</p>
        ) : isEmpty ? (
          <div className="flex h-full flex-col items-center justify-center py-6 text-center">
            <EmmaAvatar size="lg" />
            <p className="mt-4 type-headline-s text-m3-on-surface">Emma</p>
            <p className="mt-1 max-w-xs type-body-m text-m3-on-surface-variant">
              Comment puis-je t&apos;aider aujourd&apos;hui ?
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {EMMA_QUICK_MESSAGES.map((q, i) => (
                <QuickReply
                  key={q.label}
                  icon={i === 0 ? <Smile className="h-4 w-4" aria-hidden="true" /> : <Frown className="h-4 w-4" aria-hidden="true" />}
                  label={q.label}
                  onClick={() => void handleSend(q.message)}
                  disabled={isLoading}
                />
              ))}
              <QuickReply
                icon={<Wind className="h-4 w-4" aria-hidden="true" />}
                label="Respiration"
                onClick={() => showExercise("breathing")}
              />
              <QuickReply
                icon={<PenLine className="h-4 w-4" aria-hidden="true" />}
                label="Écrire"
                onClick={showWritingPrompts}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            <AnimatePresence>
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-start"
                >
                  <div
                    className="flex gap-1 rounded-[20px] rounded-bl-[6px] bg-m3-surface-container-high px-4 py-3"
                    aria-label="Emma écrit…"
                    role="status"
                  >
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-2 w-2 rounded-full bg-m3-on-surface-variant/60 motion-safe:animate-pulse"
                        style={{ animationDelay: `${i * 0.2}s` }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <p role="alert" className="mx-4 mb-2 rounded-[16px] bg-m3-error-container px-3 py-2 type-body-s text-m3-on-error-container">
          {error}
        </p>
      )}

      <div className="bg-m3-surface-container px-3 py-3">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Écris à Emma…"
            aria-label="Message pour Emma"
            rows={1}
            maxLength={EMMA_LIMITS.MESSAGE_MAX_CHARS}
            className="max-h-32 min-h-[48px] flex-1 resize-none rounded-[24px] bg-m3-surface-container-highest px-4 py-3 type-body-m text-m3-on-surface placeholder:text-m3-on-surface-variant outline-none focus-visible:outline-2 focus-visible:outline-m3-primary"
          />
          <Button
            size="icon"
            className="h-12 w-12 shrink-0 rounded-full"
            onClick={() => void handleSend()}
            disabled={!input.trim() || isLoading}
            aria-label="Envoyer"
          >
            <Send aria-hidden="true" />
          </Button>
        </div>
        {variant === "page" && (
          <p className="mt-2 px-2 type-label-s text-m3-on-surface-variant">
            Emma n&apos;est pas un·e professionnel·le de santé. En cas d&apos;urgence, appelle le 15 ou le 3114.
          </p>
        )}
      </div>
    </div>
  );
});

/** Avatar d'Emma (papillon dans une forme M3). */
export function EmmaAvatar({ size = "sm" }: { size?: "sm" | "lg" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-m3-tertiary-container text-m3-on-tertiary-container",
        size === "lg" ? "h-16 w-16 text-3xl" : "h-9 w-9 text-lg"
      )}
    >
      🦋
    </span>
  );
}

function QuickReply({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="state-layer inline-flex h-10 items-center gap-2 rounded-full border border-m3-outline-variant bg-m3-surface-container-low px-4 type-label-l text-m3-on-surface disabled:opacity-50"
    >
      {icon}
      {label}
    </button>
  );
}

const MessageBubble = memo(function MessageBubble({ message }: { message: EmmaMessage }) {
  const isEmma = message.role === "emma";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex", isEmma ? "justify-start" : "justify-end")}
    >
      <div
        className={cn(
          "max-w-[85%] rounded-[20px] px-4 py-3",
          isEmma
            ? "rounded-bl-[6px] bg-m3-surface-container-high text-m3-on-surface"
            : "rounded-br-[6px] bg-m3-primary text-m3-on-primary",
          message.ephemeral && "border border-dashed border-m3-outline-variant bg-transparent"
        )}
      >
        <p className="whitespace-pre-wrap type-body-m">{message.content}</p>
        {message.ephemeral && (
          <p className="mt-1 type-label-s text-m3-on-surface-variant">Message non enregistré</p>
        )}
      </div>
    </motion.div>
  );
});

/** Bannière de détresse : aide humaine 24 h/24 (emma_crisis_banner.dart). */
export function EmmaCrisisBanner({ onDismiss }: { onDismiss?: () => void }) {
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      <div className="m-3 rounded-[20px] bg-m3-error-container p-4 text-m3-on-error-container">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-3">
            <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="type-title-s">Tu n&apos;es pas seul·e</p>
              <p className="mt-1 type-body-s">Si tu es en détresse, une aide humaine est disponible 24h/24.</p>
            </div>
          </div>
          {onDismiss && (
            <IconButton label="Masquer" onClick={onDismiss} className="h-8 w-8 text-m3-on-error-container">
              <X className="h-4 w-4" aria-hidden="true" />
            </IconButton>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button asChild size="sm" variant="destructive">
            <a href="tel:3114">
              <Phone aria-hidden="true" />
              Appeler le 3114
            </a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/sos">Ouvrir SOS</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

/** Menu des options du chat (emma_page.dart, _showOptions). */
export function EmmaChatMenu({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const currentConversationId = useEmmaStore((s) => s.currentConversationId);
  const showExercise = useEmmaStore((s) => s.showExercise);
  const showWritingPrompts = useEmmaStore((s) => s.showWritingPrompts);
  const clearMessages = useEmmaStore((s) => s.clearMessages);
  const deleteConversation = useEmmaStore((s) => s.deleteConversation);
  const minimize = useEmmaStore((s) => s.minimize);

  useEscapeKey(open, () => setOpen(false));

  const go = (href: string) => {
    setOpen(false);
    minimize();
    onNavigate?.();
    router.push(href);
  };

  const items: { label: string; icon: ReactNode; onClick: () => void; destructive?: boolean; hidden?: boolean }[] = [
    { label: "Respiration", icon: <Wind className="h-5 w-5" />, onClick: () => showExercise("breathing") },
    { label: "Ancrage 5-4-3-2-1", icon: <Leaf className="h-5 w-5" />, onClick: () => showExercise("grounding") },
    { label: "Idées d'écriture", icon: <PenLine className="h-5 w-5" />, onClick: showWritingPrompts },
    { label: "Contacter SOS", icon: <HeartHandshake className="h-5 w-5" />, onClick: () => go("/sos") },
    { label: "Comment Emma me parle", icon: <SlidersHorizontal className="h-5 w-5" />, onClick: () => go("/emma/reglages") },
    {
      label: "Effacer la conversation",
      icon: <Eraser className="h-5 w-5" />,
      onClick: () => void clearMessages(),
      destructive: true,
      hidden: !currentConversationId,
    },
    {
      label: "Supprimer la conversation",
      icon: <Trash2 className="h-5 w-5" />,
      onClick: () => setConfirmDelete(true),
      destructive: true,
      hidden: !currentConversationId,
    },
  ];

  return (
    <div className="relative">
      <IconButton label="Options" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <MoreVertical className="h-5 w-5" aria-hidden="true" />
      </IconButton>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-[60]" aria-hidden="true" onClick={() => setOpen(false)} />
            <motion.ul
              role="menu"
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              className="absolute right-0 top-11 z-[61] w-64 origin-top-right overflow-hidden rounded-[16px] bg-m3-surface-container py-2 elev-2"
            >
              {items
                .filter((i) => !i.hidden)
                .map((item) => (
                  <li key={item.label} role="none">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpen(false);
                        item.onClick();
                      }}
                      className={cn(
                        "state-layer flex w-full items-center gap-3 px-4 py-3 text-left type-body-m",
                        item.destructive ? "text-m3-error" : "text-m3-on-surface"
                      )}
                    >
                      <span aria-hidden="true">{item.icon}</span>
                      {item.label}
                    </button>
                  </li>
                ))}
            </motion.ul>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmDelete && currentConversationId && (
          <DeleteConversationDialog
            onCancel={() => setConfirmDelete(false)}
            onConfirm={async () => {
              const ok = await deleteConversation(currentConversationId);
              setConfirmDelete(false);
              if (!ok) toast.error("Impossible de supprimer la conversation.");
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/** Confirmation de suppression définitive, à placer dans un AnimatePresence. */
export function DeleteConversationDialog({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  // Portail : le panneau du widget est transformé, il piégerait la modale.
  return createPortal(
    <FableModal onClose={onCancel} labelledBy="emma-delete-title">
      <h2 id="emma-delete-title" className="mb-2 type-headline-s text-m3-on-surface">
        Supprimer cette conversation ?
      </h2>
      <p className="type-body-m text-m3-on-surface-variant">
        Tous les messages seront effacés définitivement, sur cet appareil comme sur les autres.
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          Annuler
        </Button>
        <Button
          variant="destructive"
          loading={busy}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onConfirm();
            } finally {
              setBusy(false);
            }
          }}
        >
          <Trash2 aria-hidden="true" />
          Supprimer
        </Button>
      </div>
    </FableModal>,
    document.body
  );
}

export default EmmaChat;
