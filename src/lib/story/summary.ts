import { STORY_PERIODS } from "@/lib/story/types";
import type { StoryPeriod, StoryState } from "@/lib/story/types";

function safeLine(s?: string) {
  return (s ?? "").trim();
}

function periodTitle(period: StoryPeriod): string {
  return STORY_PERIODS.find((p) => p.id === period)?.label ?? period;
}

export function buildStorySummaryText(state: StoryState): string {
  const parts: string[] = [];

  parts.push("Kaika — Synthèse narrative");
  parts.push("");
  parts.push("Un fil de vie, en trois branches : enfance → adolescence → aujourd’hui.");
  parts.push("");

  const ordered: StoryPeriod[] = ["childhood", "teenage", "today"];

  for (const period of ordered) {
    const p = state.periods[period];
    const meta = p.metadata;
    const facts = p.facts;

    parts.push(`— ${periodTitle(period)} —`);
    parts.push("");

    if (safeLine(meta.location)) parts.push(`Lieu : ${safeLine(meta.location)}`);
    if (safeLine(meta.time)) parts.push(`Temps / époque : ${safeLine(meta.time)}`);
    if (safeLine(meta.emotion)) parts.push(`Émotion : ${safeLine(meta.emotion)}`);
    if (safeLine(meta.location) || safeLine(meta.time) || safeLine(meta.emotion)) parts.push("");

    if (safeLine(facts.anchor)) {
      parts.push("Scène / image :");
      parts.push(safeLine(facts.anchor));
      parts.push("");
    }

    if (safeLine(facts.familyContext)) {
      parts.push("Contexte :");
      parts.push(safeLine(facts.familyContext));
      parts.push("");
    }

    if (safeLine(facts.atmosphere)) {
      parts.push("Atmosphère :");
      parts.push(safeLine(facts.atmosphere));
      parts.push("");
    }

    if (safeLine(facts.meaning)) {
      parts.push("Ce que ça laisse :");
      parts.push(safeLine(facts.meaning));
      parts.push("");
    }

    // Si l’utilisateur n’a pas encore rempli les “facts”, on reste doux
    if (!safeLine(facts.anchor) && !safeLine(facts.familyContext) && !safeLine(facts.atmosphere) && !safeLine(facts.meaning)) {
      parts.push("—");
      parts.push("");
    }
  }

  parts.push("Fin.");
  return parts.join("\n");
}

export function buildStorySummaryHtml(state: StoryState): string {
  const ordered: StoryPeriod[] = ["childhood", "teenage", "today"];
  
  let html = `<div style="padding: 20px;">`;
  
  for (const period of ordered) {
    const p = state.periods[period];
    const meta = p.metadata;
    const facts = p.facts;

    html += `
      <section style="margin-bottom: 30px; border-left: 2px solid #e5e7eb; padding-left: 20px;">
        <h2 style="color: #4b2e83; margin-bottom: 10px;">${periodTitle(period)}</h2>
        
        <div style="font-size: 0.9em; color: #6b7280; margin-bottom: 15px;">
          ${meta.location ? `<span>📍 ${meta.location}</span> &nbsp; ` : ""}
          ${meta.time ? `<span>⏳ ${meta.time}</span> &nbsp; ` : ""}
          ${meta.emotion ? `<span>💭 ${meta.emotion}</span>` : ""}
        </div>

        ${facts.anchor ? `<div style="margin-bottom: 10px;"><strong>Scène :</strong> <br/> ${facts.anchor}</div>` : ""}
        ${facts.familyContext ? `<div style="margin-bottom: 10px;"><strong>Contexte :</strong> <br/> ${facts.familyContext}</div>` : ""}
        ${facts.atmosphere ? `<div style="margin-bottom: 10px;"><strong>Atmosphère :</strong> <br/> ${facts.atmosphere}</div>` : ""}
        ${facts.meaning ? `<div style="margin-bottom: 10px;"><strong>Sens :</strong> <br/> ${facts.meaning}</div>` : ""}
      </section>
    `;
  }
  
  html += `</div>`;
  return html;
}



