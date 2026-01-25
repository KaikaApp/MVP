import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildAnalysisOnlyPrompt } from "@/lib/emma/prompts";
import type { EmotionalAnalysis } from "@/lib/emma/types";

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
      console.error("[Emma Analyze] Clé API Gemini manquante");
      return NextResponse.json({ error: "Configuration manquante" }, { status: 500 });
    }

    // Parser la requête
    const body = await request.json();
    const text = body?.text;

    if (typeof text !== "string" || !text.trim()) {
      return NextResponse.json({ error: "Texte requis" }, { status: 400 });
    }

    // Construire le prompt d'analyse
    const prompt = buildAnalysisOnlyPrompt(text.slice(0, 2000));

    // Appeler Gemini
    const model = "gemini-2.0-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3, // Plus déterministe pour l'analyse
          responseMimeType: "application/json",
          maxOutputTokens: 256,
        },
      }),
    });

    if (!geminiRes.ok) {
      const err = await geminiRes.text();
      console.error("[Emma Analyze] Erreur Gemini:", geminiRes.status, err);
      return NextResponse.json({ error: "Analyse indisponible" }, { status: 502 });
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return NextResponse.json({ error: "Réponse vide" }, { status: 502 });
    }

    // Parser et valider l'analyse
    const parsed = extractJson(rawText);
    const analysis = validateAnalysis(parsed);

    if (!analysis) {
      console.error("[Emma Analyze] Analyse invalide:", rawText);
      return NextResponse.json({ error: "Analyse invalide" }, { status: 502 });
    }

    return NextResponse.json({ analysis });

  } catch (error) {
    console.error("[Emma Analyze] Erreur inattendue:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}


