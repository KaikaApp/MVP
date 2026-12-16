import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/shared/require-user";
import { DEFAULT_STORY_HOURLY_LIMIT, intFromEnv, quotaRefusal } from "@/lib/ai/quota";
import { consumeAiQuota } from "@/lib/ai/quota-server";

/**
 * Périodes acceptées : celles du catalogue commun web / mobile
 * (`enfance`, `adolescence`, `jeune-adulte`, `aujourdhui`) et, pour
 * compatibilité, celles de l'ancien mode conversationnel.
 */
type StoryRoutePeriod =
  | "enfance"
  | "adolescence"
  | "jeune-adulte"
  | "aujourdhui"
  | "childhood"
  | "teenage"
  | "today";

type GeminiStoryRequest = {
  period: StoryRoutePeriod;
  slotId?: string;
  missingIntents?: string[];
  metadata?: { location?: string; time?: string; emotion?: string };
  history?: { role: "bot" | "user"; content: string }[];
};

type GeminiStoryResponse = {
  question: string;
  tagsPatch?: { location?: string; time?: string; emotion?: string };
};

const PERIOD_LABEL: Record<StoryRoutePeriod, string> = {
  enfance: "Enfance",
  adolescence: "Adolescence",
  "jeune-adulte": "Jeune adulte",
  aujourdhui: "Aujourd’hui",
  childhood: "Enfance",
  teenage: "Adolescence",
  today: "Aujourd’hui",
};

function isStoryPeriod(x: unknown): x is StoryRoutePeriod {
  return typeof x === "string" && Object.prototype.hasOwnProperty.call(PERIOD_LABEL, x);
}

function safeString(x: unknown, max = 2200): string | undefined {
  if (typeof x !== "string") return undefined;
  const s = x.trim();
  if (!s) return undefined;
  return s.slice(0, max);
}

function clampHistory(history: GeminiStoryRequest["history"]) {
  const safe = Array.isArray(history) ? history : [];
  return safe
    .filter((m) => m && (m.role === "bot" || m.role === "user") && typeof m.content === "string")
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 800) }));
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(trimmed.slice(start, end + 1));
    } catch {
      // Fallback si le JSON est mal formé
      return { question: trimmed };
    }
  }
  return { question: text };
}

export async function POST(request: NextRequest) {
  try {
    // Les écrits envoyés sont privés et l'appel coûte : réservé aux personnes connectées.
    const auth = await requireUser();
    if (auth.response) return auth.response;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "Clé API manquante" }, { status: 500 });

    const body = (await request.json()) as GeminiStoryRequest;
    if (!isStoryPeriod(body?.period)) {
      return NextResponse.json({ error: "Période invalide" }, { status: 400 });
    }

    // Plafond compté par le serveur, partagé avec les fonctions Emma de l'app
    // (consume_ai_quota) : sans lui, chaque appel coûtait sans limite.
    const quota = await consumeAiQuota(
      auth.user.id,
      "story-gemini",
      intFromEnv(process.env.STORY_RATE_LIMIT, DEFAULT_STORY_HOURLY_LIMIT)
    );
    const refusal = quotaRefusal(quota);
    if (refusal) return NextResponse.json({ error: refusal.error }, { status: refusal.status });

    const history = clampHistory(body.history);
    const model = "gemini-2.0-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const prompt = `
Tu es un bot narratif bienveillant et poétique pour une application d’introspection nommée Kaika.
Tu accompagnes l'écriture d'un récit de vie, en 4 périodes : Enfance → Adolescence → Jeune adulte → Aujourd’hui.

Ta mission :
1. Analyse la DERNIÈRE réponse de l'utilisateur dans l'historique ci-dessous.
2. Rebondis avec empathie et douceur sur ce qu'il vient de dire.
3. Pose UNE seule question pour approfondir (lieu, émotion, contexte, détails sensoriels).
4. Si l'utilisateur semble vouloir changer de sujet ou a fini de répondre, respecte son rythme.

Contexte :
- Période actuelle : ${PERIOD_LABEL[body.period]}
- Tags déjà connus : lieu="${body.metadata?.location ?? ""}", temps="${body.metadata?.time ?? ""}", émotion="${body.metadata?.emotion ?? ""}"

Historique du dialogue :
${history.length ? history.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join("\n") : "(Début de la conversation)"}

Consignes techniques :
- Ton : doux, poétique, introspectif.
- Format de réponse : Un objet JSON STRICT avec "question" et optionnellement "tagsPatch" si tu détectes un nouveau lieu, temps ou émotion.
- NE PAS ajouter de texte avant ou après le JSON.

Exemple de format :
{
  "question": "C'est touchant... et dans cette maison dont tu parles, y avait-il une odeur particulière qui te revient ?",
  "tagsPatch": { "location": "La maison d'été", "emotion": "Nostalgie douce" }
}
`.trim();

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          responseMimeType: "application/json"
        }
      })
    });

    if (!geminiRes.ok) {
      const err = await geminiRes.text();
      console.error("[Gemini API] Erreur Google:", geminiRes.status, err);
      return NextResponse.json({ error: "Erreur Google" }, { status: 502 });
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!rawText) throw new Error("Réponse vide de Gemini");

    const parsed = extractJson(rawText) as Partial<GeminiStoryResponse>;

    return NextResponse.json({
      question: typeof parsed.question === "string" && parsed.question.trim() ? parsed.question : "Je t'écoute...",
      tagsPatch: parsed.tagsPatch,
    });
  } catch (error: unknown) {
    console.error("[Gemini Story] Erreur route:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Erreur interne" }, { status: 500 });
  }
}
