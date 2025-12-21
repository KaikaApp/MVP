"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useShouldReduceAnimations } from "@/lib/hooks/use-reduced-motion";
import type { StoryPeriod, StoryState } from "@/lib/story/types";
import { STORY_PERIODS } from "@/lib/story/types";
import {
  addBotMessage,
  addUserMessage,
  computeProgress,
  createInitialStoryState,
  getQuestionText,
  isPeriodValidated,
  maybeAutoAdvancePeriod,
  pickNextQuestionId,
  updatePeriodMetadata,
  getMissingKeyIntents,
} from "@/lib/story/engine";
import { requestGeminiNextQuestion } from "@/lib/story/gemini-client";
import { StoryProgressBar } from "@/components/story/story-progress";
import { StoryPeriodTabs } from "@/components/story/story-tabs";
import { StoryMetadataBar } from "@/components/story/story-metadata";
import { StoryTree } from "@/components/story/story-tree";
import { StoryChat } from "@/components/story/story-chat";
import { StoryExportDialog } from "@/components/story/story-export-dialog";

function periodLabel(period: StoryPeriod) {
  return STORY_PERIODS.find((p) => p.id === period)?.label ?? period;
}

export default function StoryMode() {
  const reduceAnimations = useShouldReduceAnimations();
  const [state, setState] = useState<StoryState>(() => createInitialStoryState());
  const [botTyping, setBotTyping] = useState(false);
  const [aiStatus, setAiStatus] = useState<"gemini" | "local" | "idle">("idle");
  const seedRef = useRef(false);
  const requestIdRef = useRef(0);

  const progress = useMemo(() => computeProgress(state), [state]);

  const validated = useMemo(() => {
    return {
      childhood: isPeriodValidated(state, "childhood"),
      teenage: isPeriodValidated(state, "teenage"),
      today: isPeriodValidated(state, "today"),
    };
  }, [state]);

  const askGemini = useCallback(async (base: StoryState, period: StoryPeriod) => {
    const slotId = pickNextQuestionId(base, period) ?? undefined;
    const missingIntents = getMissingKeyIntents(base, period);

    const reqId = ++requestIdRef.current;
    setBotTyping(true);

    try {
      const result = await requestGeminiNextQuestion({
        state: base,
        period,
        slotId,
        missingIntents,
      });

      // Si une nouvelle requête a été lancée entre temps, on ignore celle-ci.
      if (reqId !== requestIdRef.current) return;

      setState((prev) => {
        let next = prev;
        if (result.tagsPatch) {
          next = updatePeriodMetadata(next, period, result.tagsPatch);
        }
        return addBotMessage(next, period, result.question, slotId);
      });
      setAiStatus("gemini");
    } catch (_e) {
      // Fallback local : on ne bloque jamais l’expérience
      setAiStatus("local");
      const fallbackSlot = slotId ?? pickNextQuestionId(base, period) ?? undefined;
      const fallbackText = fallbackSlot
        ? getQuestionText(period, fallbackSlot)
        : "Je suis là. On peut continuer doucement, ou s’arrêter un instant.";

      setState((prev) => addBotMessage(prev, period, fallbackText, fallbackSlot));
    } finally {
      if (reqId === requestIdRef.current) setBotTyping(false);
    }
  }, []);

  // Seed initial question (via Gemini)
  useEffect(() => {
    if (seedRef.current) return;
    seedRef.current = true;

    const base = createInitialStoryState();
    setState(base);
    void askGemini(base, "childhood");
  }, [askGemini]);

  const ensureSeedForPeriod = (period: StoryPeriod) => {
    const next = { ...state, activePeriod: period };
    setState(next);
    if (next.periods[period].messages.length === 0) {
      void askGemini(next, period);
    }
  };

  const handleSend = (text: string) => {
    if (botTyping) return;
    const periodAtSend = state.activePeriod;

    // On calcule le nouvel état localement (évite les soucis de “stale state”)
    let next = addUserMessage(state, periodAtSend, text);
    setState(next);

    // Auto-advance doux : si la période est validée et que la suivante n’a pas commencé,
    // on propose de basculer sur la branche suivante (question générée par Gemini).
    const suggested = maybeAutoAdvancePeriod(next, periodAtSend);
    if (suggested && next.periods[suggested].messages.length === 0) {
      next = addBotMessage(
        next,
        periodAtSend,
        `Quand tu te sens prêt(e), on peut ouvrir la branche « ${periodLabel(suggested)} ».`
      );
      next.activePeriod = suggested;
      setState(next);
      void askGemini(next, suggested);
      return;
    }

    void askGemini(next, periodAtSend);
  };

  const active = state.activePeriod;
  const activePeriodState = state.periods[active];

  return (
    <div className="relative">
      <div
        className={cn(
          "relative overflow-hidden rounded-3xl border border-white/10",
          "bg-gradient-to-b from-kaika-slate-900 via-kaika-slate-900 to-black",
          "shadow-premium"
        )}
      >
        {/* Texture / lueur très discrète */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-24 w-[520px] h-[520px] rounded-full bg-gradient-radial from-lilas-400/18 to-transparent blur-3xl" />
          <div className="absolute -bottom-40 -left-28 w-[520px] h-[520px] rounded-full bg-gradient-radial from-peach-300/12 to-transparent blur-3xl" />
          <div className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
            style={{
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
            }}
          />
        </div>

        {/* Top bar */}
        <div className="relative px-5 sm:px-7 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-white">
                <div className="w-9 h-9 rounded-2xl bg-white/8 border border-white/10 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-gold-200" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl text-white leading-tight">
                    Mode Story
                  </h1>
                  <p className="text-sm text-white/60">
                    Un dialogue guidé, bienveillant — pour revisiter ton histoire.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <div className="min-w-[220px] sm:min-w-[260px]">
                <StoryProgressBar
                  percent={progress.percent}
                  label={`${progress.completed}/${progress.total}`}
                />
              </div>
              <StoryExportDialog state={state} />
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <StoryPeriodTabs
              active={active}
              validated={validated}
              onChange={(p) => ensureSeedForPeriod(p)}
            />

            <div className="flex items-center gap-2 text-xs text-white/55">
              <span>Période active :</span>
              <span className="text-white/80 font-medium">{periodLabel(active)}</span>
              
              {aiStatus !== "idle" && (
                <div className="flex items-center gap-1.5 ml-2">
                  <span className="w-1 h-1 rounded-full bg-white/20" />
                  {aiStatus === "gemini" ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-lilas-500/20 to-peach-400/20 border border-lilas-400/30 text-lilas-200 text-[10px] font-medium animate-pulse-soft">
                      <Sparkles className="w-2.5 h-2.5" />
                      Gemini AI
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/40 text-[10px] font-medium">
                      Mode Local
                    </span>
                  )}
                </div>
              )}

              {botTyping ? <span className="ml-2 text-white/45">• le bot écrit…</span> : null}
            </div>
          </div>

          <div className="mt-4">
            <StoryMetadataBar
              value={activePeriodState.metadata}
              onChange={(patch) =>
                setState((prev) => updatePeriodMetadata(prev, active, patch))
              }
            />
          </div>
        </div>

        {/* Body */}
        <div className="relative px-5 sm:px-7 pb-7 pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
            {/* Chat */}
            <motion.div
              initial={false}
              animate={{ opacity: 1 }}
              className="min-w-0"
            >
              <StoryChat
                messages={activePeriodState.messages}
                onSend={handleSend}
                disabled={botTyping}
              />
            </motion.div>

            {/* Arbre (accompagnement discret) */}
            <div className="hidden lg:block">
              <StoryTree activePeriod={active} reduceAnimations={reduceAnimations} />
              <div className="mt-3 text-sm text-white/60 leading-relaxed">
                <p>
                  Chaque branche correspond à une période. Tu peux naviguer librement — rien ne se perd.
                </p>
              </div>
            </div>
          </div>

          {/* Mobile: arbre sous le chat, très discret */}
          <div className="lg:hidden mt-6">
            <StoryTree activePeriod={active} reduceAnimations={reduceAnimations} />
          </div>
        </div>
      </div>
    </div>
  );
}


