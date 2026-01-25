import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildEmmaPrompt, EMMA_FALLBACK_RESPONSES } from "@/lib/emma/prompts";
import type { 
  EmmaRequest, 
  EmmaGeminiResponse, 
  EmotionalAnalysis,
  EmmaExercise 
} from "@/lib/emma/types";

// Validation du body de la requête
function validateRequest(body: unknown): body is EmmaRequest {
  if (!body || typeof body !== "object") return false;
  const req = body as Record<string, unknown>;
  
  if (typeof req.user_text !== "string" || !req.user_text.trim()) return false;
  if (!req.context || typeof req.context !== "object") return false;
  
  const ctx = req.context as Record<string, unknown>;
  if (ctx.feature !== "Emma") return false;
  if (!["writing", "idle", "blocked"].includes(ctx.user_state as string)) return false;
  if (typeof ctx.history_summary !== "string") return false;
  
  return true;
}

// Extraction sécurisée du JSON depuis la réponse Gemini
function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(trimmed.slice(start, end + 1));
    } catch {
      return null;
    }
  }
  return null;
}

// Validation de l'analyse émotionnelle
function validateAnalysis(data: unknown): EmotionalAnalysis | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  
  const validEmotions = [
    "tristesse", "stress", "colère", "joie", "vide", 
    "confusion", "peur", "fatigue", "espoir", "gratitude"
  ];
  
  if (!validEmotions.includes(obj.emotion_primary as string)) return null;
  
  const intensity = Number(obj.emotion_intensity);
  if (isNaN(intensity) || intensity < 1 || intensity > 5) return null;
  
  if (!["low", "medium", "high"].includes(obj.risk_level as string)) return null;
  
  return {
    emotion_primary: obj.emotion_primary as EmotionalAnalysis["emotion_primary"],
    emotion_intensity: Math.round(intensity) as EmotionalAnalysis["emotion_intensity"],
    keywords: Array.isArray(obj.keywords) 
      ? obj.keywords.filter((k): k is string => typeof k === "string").slice(0, 5)
      : [],
    risk_level: obj.risk_level as EmotionalAnalysis["risk_level"],
    suggest_exercise: Boolean(obj.suggest_exercise),
    suggest_sos: Boolean(obj.suggest_sos),
  };
}

// Validation de l'exercice
function validateExercise(data: unknown): EmmaExercise | undefined {
  if (!data || typeof data !== "object") return undefined;
  const obj = data as Record<string, unknown>;
  
  const validTypes = ["breathing", "grounding", "reframing"];
  if (!validTypes.includes(obj.exercise_type as string)) return undefined;
  if (typeof obj.instruction !== "string" || !obj.instruction.trim()) return undefined;
  
  return {
    exercise_type: obj.exercise_type as EmmaExercise["exercise_type"],
    instruction: obj.instruction.slice(0, 500),
    duration_seconds: typeof obj.duration_seconds === "number" ? obj.duration_seconds : undefined,
  };
}

// Validation des prompts d'écriture
function validateWritingPrompts(data: unknown): string[] | undefined {
  if (!Array.isArray(data)) return undefined;
  const prompts = data
    .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
    .slice(0, 3)
    .map(p => p.slice(0, 200));
  
  return prompts.length > 0 ? prompts : undefined;
}

export async function POST(request: NextRequest) {
  try {
    // Vérifier l'authentification
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    // Vérifier la clé API Gemini
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("[Emma API] Clé API Gemini manquante");
      return NextResponse.json({ error: "Configuration manquante" }, { status: 500 });
    }

    // Parser et valider la requête
    const body = await request.json();
    if (!validateRequest(body)) {
      return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
    }

    const { user_text, declared_mood, context } = body;

    // Construire le prompt
    const prompt = buildEmmaPrompt(user_text, context, declared_mood);

    // Appeler Gemini
    const model = "gemini-2.0-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: "application/json",
          maxOutputTokens: 1024,
        },
      }),
    });

    if (!geminiRes.ok) {
      const err = await geminiRes.text();
      console.error("[Emma API] Erreur Gemini:", geminiRes.status, err);
      return NextResponse.json({
        response: EMMA_FALLBACK_RESPONSES.error,
        analysis: null,
      }, { status: 200 }); // On retourne 200 avec fallback pour ne pas casser l'UX
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return NextResponse.json({
        response: EMMA_FALLBACK_RESPONSES.empty,
        analysis: null,
      }, { status: 200 });
    }

    // Parser la réponse JSON
    const parsed = extractJson(rawText) as Record<string, unknown> | null;

    if (!parsed) {
      console.error("[Emma API] Impossible de parser la réponse Gemini:", rawText);
      return NextResponse.json({
        response: EMMA_FALLBACK_RESPONSES.error,
        analysis: null,
      }, { status: 200 });
    }

    // Valider et construire la réponse
    const response = typeof parsed.response === "string" 
      ? parsed.response.slice(0, 1000) 
      : EMMA_FALLBACK_RESPONSES.empty;
    
    const analysis = validateAnalysis(parsed.analysis);
    const exercise = validateExercise(parsed.exercise);
    const writing_prompts = validateWritingPrompts(parsed.writing_prompts);

    const result: EmmaGeminiResponse = {
      response,
      analysis: analysis || {
        emotion_primary: "confusion",
        emotion_intensity: 2,
        keywords: [],
        risk_level: "low",
        suggest_exercise: false,
        suggest_sos: false,
      },
      ...(exercise && { exercise }),
      ...(writing_prompts && { writing_prompts }),
    };

    // Sauvegarder le résumé émotionnel en base (async, non-bloquant)
    if (analysis) {
      const sessionId = request.headers.get("x-emma-session") || `session_${Date.now()}`;
      
      supabase
        .from("emma_emotional_summaries")
        .insert({
          user_id: user.id,
          session_id: sessionId,
          emotion_primary: analysis.emotion_primary,
          emotion_intensity: analysis.emotion_intensity,
          keywords: analysis.keywords,
          risk_level: analysis.risk_level,
          exercises_suggested: exercise ? 1 : 0,
          writing_prompts_generated: writing_prompts?.length || 0,
          sos_suggested: analysis.suggest_sos,
        })
        .then(({ error }) => {
          if (error) {
            console.error("[Emma API] Erreur sauvegarde résumé:", error);
          }
        });
    }

    return NextResponse.json(result);

  } catch (error) {
    console.error("[Emma API] Erreur inattendue:", error);
    return NextResponse.json({
      response: EMMA_FALLBACK_RESPONSES.error,
      analysis: null,
    }, { status: 200 });
  }
}


