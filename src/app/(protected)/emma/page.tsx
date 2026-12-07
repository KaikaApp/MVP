"use client";

/**
 * Emma en plein écran : historique des conversations (nouvelle, reprendre,
 * supprimer) et chat. Les exercices et idées d'écriture s'ouvrent en modale.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { History, MessageCircle, Plus, SlidersHorizontal, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { IconButton } from "@/components/m3";
import { Button } from "@/components/m3/ui/button";
import { FableModal } from "@/components/fables/fable-ui";
import {
  DeleteConversationDialog,
  EmmaAvatar,
  EmmaChat,
  EmmaChatMenu,
  EmmaExercise,
  EmmaWritingPrompts,
} from "@/components/emma";
import { useEmmaStore } from "@/lib/stores/emma";
import type { EmmaConversation } from "@/lib/emma/types";
import { cn } from "@/lib/utils";

function formatConversationDate(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export default function EmmaPage() {
  const [historyOpen, setHistoryOpen] = useState(false);
  const conversations = useEmmaStore((s) => s.conversations);
  const currentConversationId = useEmmaStore((s) => s.currentConversationId);
  const uiState = useEmmaStore((s) => s.uiState);
  const exercise = useEmmaStore((s) => s.exercise);
  const writingPrompts = useEmmaStore((s) => s.writingPrompts);
  const initialize = useEmmaStore((s) => s.initialize);
  const selectConversation = useEmmaStore((s) => s.selectConversation);
  const startNewSession = useEmmaStore((s) => s.startNewSession);
  const dismissExercise = useEmmaStore((s) => s.dismissExercise);
  const dismissWritingPrompts = useEmmaStore((s) => s.dismissWritingPrompts);

  useEffect(() => {
    void initialize();
    // En quittant la page, le widget repart réduit (pas d'exercice resté ouvert).
    return () => {
      const { uiState: state, minimize } = useEmmaStore.getState();
      if (state !== "closed") minimize();
    };
  }, [initialize]);

  const current = conversations.find((c) => c.id === currentConversationId) ?? null;

  const history = (
    <ConversationList
      conversations={conversations}
      currentId={currentConversationId}
      onSelect={(id) => {
        setHistoryOpen(false);
        void selectConversation(id);
      }}
      onNew={() => {
        setHistoryOpen(false);
        startNewSession();
      }}
    />
  );

  return (
    <div className="mx-auto flex h-[calc(100dvh-7rem)] min-h-[32rem] max-w-6xl gap-4 lg:h-[calc(100dvh-4rem)]">
      {/* Historique, en colonne sur grand écran */}
      <aside className="hidden w-80 shrink-0 flex-col overflow-hidden rounded-[28px] bg-m3-surface-container-low elev-1 lg:flex">
        {history}
      </aside>

      <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[28px] bg-m3-surface-container-low elev-1">
        <header className="flex items-center justify-between gap-2 bg-m3-surface-container px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <IconButton label="Historique des conversations" className="lg:hidden" onClick={() => setHistoryOpen(true)}>
              <History className="h-5 w-5" aria-hidden="true" />
            </IconButton>
            <EmmaAvatar size="sm" />
            <div className="min-w-0">
              <h1 className="type-title-m text-m3-on-surface">Emma</h1>
              <p className="truncate type-body-s text-m3-on-surface-variant">
                {current ? current.title : "Nouvelle conversation"}
              </p>
            </div>
          </div>
          <div className="flex items-center">
            <IconButton label="Nouvelle conversation" onClick={startNewSession}>
              <Plus className="h-5 w-5" aria-hidden="true" />
            </IconButton>
            <Link
              href="/emma/reglages"
              aria-label="Comment Emma me parle"
              title="Comment Emma me parle"
              className="state-layer inline-flex h-10 w-10 items-center justify-center rounded-full text-m3-on-surface-variant"
            >
              <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            </Link>
            <EmmaChatMenu />
          </div>
        </header>
        <div className="min-h-0 flex-1">
          <EmmaChat variant="page" />
        </div>
      </section>

      {/* Historique en panneau sur mobile */}
      <AnimatePresence>
        {historyOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 lg:hidden"
              aria-hidden="true"
              onClick={() => setHistoryOpen(false)}
            />
            <motion.aside
              role="dialog"
              aria-label="Historique des conversations"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[86vw] max-w-sm flex-col bg-m3-surface-container-low elev-3 lg:hidden"
            >
              <div className="flex justify-end px-2 pt-2">
                <IconButton label="Fermer l'historique" onClick={() => setHistoryOpen(false)}>
                  <X className="h-5 w-5" aria-hidden="true" />
                </IconButton>
              </div>
              {history}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Exercices et idées d'écriture */}
      <AnimatePresence>
        {uiState === "exercise" && exercise && (
          <FableModal onClose={dismissExercise} labelledBy="emma-exercise-title" className="h-[34rem] overflow-hidden p-0">
            <EmmaExercise />
          </FableModal>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {uiState === "writing_prompts" && writingPrompts.length > 0 && (
          <FableModal onClose={dismissWritingPrompts} labelledBy="emma-prompts-title" className="h-[34rem] overflow-hidden p-0">
            <EmmaWritingPrompts />
          </FableModal>
        )}
      </AnimatePresence>
    </div>
  );
}

function ConversationList({
  conversations,
  currentId,
  onSelect,
  onNew,
}: {
  conversations: EmmaConversation[];
  currentId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  const deleteConversation = useEmmaStore((s) => s.deleteConversation);
  const [toDelete, setToDelete] = useState<EmmaConversation | null>(null);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-5 pb-2 pt-5">
        <h2 className="type-headline-s text-m3-on-surface">Conversations</h2>
        <p className="type-body-s text-m3-on-surface-variant">Historique avec Emma</p>
      </div>
      <div className="px-4 pb-3">
        <Button className="w-full" onClick={onNew}>
          <Plus aria-hidden="true" />
          Nouvelle conversation
        </Button>
      </div>
      {conversations.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <MessageCircle className="mb-2 h-6 w-6 text-m3-on-surface-variant" aria-hidden="true" />
          <p className="type-body-m text-m3-on-surface-variant">Aucune conversation pour l&apos;instant.</p>
        </div>
      ) : (
        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-4">
          {conversations.map((conversation) => {
            const active = conversation.id === currentId;
            return (
              <li key={conversation.id} className="group relative">
                <button
                  type="button"
                  onClick={() => onSelect(conversation.id)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "state-layer flex w-full flex-col rounded-[20px] px-4 py-3 pr-12 text-left",
                    active ? "bg-m3-secondary-container text-m3-on-secondary-container" : "text-m3-on-surface"
                  )}
                >
                  <span className="flex w-full items-baseline justify-between gap-2">
                    <span className="truncate type-title-s">{conversation.title}</span>
                    <span className="shrink-0 type-label-s opacity-70">
                      {formatConversationDate(conversation.updatedAt)}
                    </span>
                  </span>
                  {conversation.lastMessagePreview && (
                    <span className="mt-0.5 line-clamp-1 type-body-s opacity-80">{conversation.lastMessagePreview}</span>
                  )}
                </button>
                <IconButton
                  label="Supprimer"
                  className="absolute right-1 top-1/2 -translate-y-1/2 opacity-100 lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100"
                  onClick={() => setToDelete(conversation)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </IconButton>
              </li>
            );
          })}
        </ul>
      )}

      <AnimatePresence>
        {toDelete && (
          <DeleteConversationDialog
            onCancel={() => setToDelete(null)}
            onConfirm={async () => {
              const ok = await deleteConversation(toDelete.id);
              setToDelete(null);
              if (!ok) toast.error("Impossible de supprimer la conversation.");
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
