import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Client Supabase avec service role pour les opérations admin
function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SERVICE_ROLE_KEY || ""
  );
}

// Prompt pour Gemini
const GEMINI_PROMPT = `Tu es un poète et philosophe doux, spécialisé dans l'introspection créative.

Génère UNE question de la semaine pour une communauté de personnes qui écrivent des fables et des histoires personnelles.

La question doit être :
- Introspective et émotionnelle
- Poétique et inspirante
- Ouverte à l'interprétation créative
- Bienveillante et non-jugeante
- En français
- Entre 10 et 25 mots

Thèmes possibles (choisis-en un au hasard) :
- L'amour et les relations
- Le temps qui passe
- Les rêves et aspirations
- La nature et les saisons
- Les souvenirs d'enfance
- La créativité et l'imagination
- La résilience et la force intérieure
- La gratitude et les petits bonheurs
- Les chemins non empruntés
- L'acceptation de soi

Exemples de bonnes questions :
- "Si l'amour devait te parler aujourd'hui, que dirait-il ?"
- "Quelle couleur a ton silence intérieur ?"
- "Si tes rêves d'enfant te voyaient aujourd'hui, que penseraient-ils ?"
- "Quel objet garde le secret de ton cœur ?"

Réponds UNIQUEMENT avec la question, sans guillemets, sans explication.`;

// Générer une question avec Gemini
async function generateQuestionWithGemini(): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY non configurée");
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: GEMINI_PROMPT,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.9,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 100,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    console.error("Erreur Gemini:", error);
    throw new Error("Erreur lors de la génération de la question");
  }

  const data = await response.json();
  const question = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

  if (!question) {
    throw new Error("Aucune question générée");
  }

  // Nettoyer la question (enlever guillemets éventuels)
  return question.replace(/^["«]|["»]$/g, "").trim();
}

// Calculer les dates de la semaine prochaine
function getNextWeekDates(): { weekStart: string; weekEnd: string } {
  const now = new Date();
  
  // Trouver le prochain lundi
  const dayOfWeek = now.getDay();
  const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
  
  const nextMonday = new Date(now);
  nextMonday.setDate(now.getDate() + daysUntilMonday);
  nextMonday.setHours(0, 0, 0, 0);
  
  const nextSunday = new Date(nextMonday);
  nextSunday.setDate(nextMonday.getDate() + 6);
  
  return {
    weekStart: nextMonday.toISOString().split("T")[0],
    weekEnd: nextSunday.toISOString().split("T")[0],
  };
}

// Calculer les dates de la semaine courante
function getCurrentWeekDates(): { weekStart: string; weekEnd: string } {
  const now = new Date();
  
  // Trouver le lundi de cette semaine
  const dayOfWeek = now.getDay();
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  
  const monday = new Date(now);
  monday.setDate(now.getDate() - daysFromMonday);
  monday.setHours(0, 0, 0, 0);
  
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  
  return {
    weekStart: monday.toISOString().split("T")[0],
    weekEnd: sunday.toISOString().split("T")[0],
  };
}

// POST : Générer et créer une nouvelle question
export async function POST(request: Request) {
  try {
    // Vérifier le secret pour les appels automatisés (cron)
    const authHeader = request.headers.get("Authorization");
    const cronSecret = process.env.CRON_SECRET;
    
    // En production, vérifier le secret
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 401 }
      );
    }

    const supabase = getAdminClient();
    const body = await request.json().catch(() => ({}));
    
    // Option : forcer la semaine courante ou prochaine
    const forCurrentWeek = body.forCurrentWeek === true;
    const dates = forCurrentWeek ? getCurrentWeekDates() : getNextWeekDates();

    // Vérifier si une question existe déjà pour cette semaine
    const { data: existingQuestion } = await supabase
      .from("weekly_questions")
      .select("id")
      .eq("week_start", dates.weekStart)
      .single();

    if (existingQuestion) {
      return NextResponse.json(
        { error: "Une question existe déjà pour cette semaine", week: dates },
        { status: 409 }
      );
    }

    // Générer la question avec Gemini
    const question = await generateQuestionWithGemini();

    // Insérer dans la base de données
    const { data, error } = await supabase
      .from("weekly_questions")
      .insert({
        question,
        week_start: dates.weekStart,
        week_end: dates.weekEnd,
        is_active: forCurrentWeek, // Activer immédiatement si pour la semaine courante
      })
      .select()
      .single();

    if (error) {
      console.error("Erreur insertion:", error);
      return NextResponse.json(
        { error: "Erreur lors de la création de la question" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      question: data,
      message: forCurrentWeek 
        ? "Question créée et activée pour cette semaine"
        : "Question planifiée pour la semaine prochaine",
    });

  } catch (error) {
    console.error("Erreur:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}

// PUT : Activer la question de la semaine courante
export async function PUT(request: Request) {
  try {
    // Vérifier le secret
    const authHeader = request.headers.get("Authorization");
    const cronSecret = process.env.CRON_SECRET;
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 401 }
      );
    }

    const supabase = getAdminClient();
    const { weekStart } = getCurrentWeekDates();

    // Désactiver toutes les questions actives
    await supabase
      .from("weekly_questions")
      .update({ is_active: false })
      .eq("is_active", true);

    // Activer la question de cette semaine
    const { data, error } = await supabase
      .from("weekly_questions")
      .update({ is_active: true })
      .eq("week_start", weekStart)
      .select()
      .single();

    if (error) {
      // Si aucune question n'existe pour cette semaine, en créer une
      if (error.code === "PGRST116") {
        // Générer une nouvelle question
        const question = await generateQuestionWithGemini();
        const dates = getCurrentWeekDates();

        const { data: newQuestion, error: insertError } = await supabase
          .from("weekly_questions")
          .insert({
            question,
            week_start: dates.weekStart,
            week_end: dates.weekEnd,
            is_active: true,
          })
          .select()
          .single();

        if (insertError) {
          return NextResponse.json(
            { error: "Erreur création question" },
            { status: 500 }
          );
        }

        return NextResponse.json({
          success: true,
          question: newQuestion,
          message: "Nouvelle question générée et activée",
        });
      }

      return NextResponse.json(
        { error: "Erreur activation" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      question: data,
      message: "Question de la semaine activée",
    });

  } catch (error) {
    console.error("Erreur:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}

// GET : Récupérer la question active
export async function GET() {
  try {
    const supabase = getAdminClient();

    const { data, error } = await supabase
      .from("weekly_questions")
      .select("*")
      .eq("is_active", true)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json(
          { question: null, message: "Aucune question active" },
          { status: 200 }
        );
      }
      throw error;
    }

    return NextResponse.json({ question: data });

  } catch (error) {
    console.error("Erreur:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}



