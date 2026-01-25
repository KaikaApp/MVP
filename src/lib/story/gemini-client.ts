"use client";

import type { StoryPeriod, StoryState } from "@/lib/story/types";

export type GeminiNextQuestionResult = {
  question: string;
  tagsPatch?: { location?: string; time?: string; emotion?: string };
};

function lastMessagesForPeriod(state: StoryState, period: StoryPeriod) {
  return state.periods[period].messages
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content }));
}

export async function requestGeminiNextQuestion(opts: {
  state: StoryState;
  period: StoryPeriod;
  slotId?: string;
  missingIntents?: string[];
}): Promise<GeminiNextQuestionResult> {
  const { state, period, slotId, missingIntents } = opts;

  const res = await fetch("/api/story/gemini", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      period,
      slotId,
      missingIntents,
      metadata: state.periods[period].metadata,
      history: lastMessagesForPeriod(state, period),
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    const msg = typeof err?.error === "string" ? err.error : "Gemini indisponible";
    throw new Error(msg);
  }

  return (await res.json()) as GeminiNextQuestionResult;
}






