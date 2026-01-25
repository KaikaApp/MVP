import { NextResponse } from "next/server";

/**
 * Cron Job pour la question de la semaine
 * 
 * À appeler chaque lundi à 00:00 (UTC) via un service externe :
 * - Vercel Cron (si déployé sur Vercel)
 * - cron-job.org (gratuit)
 * - GitHub Actions
 * - Supabase Edge Functions
 * 
 * Configuration :
 * URL: https://votre-domaine.com/api/cron/weekly-question
 * Method: POST
 * Header: Authorization: Bearer <CRON_SECRET>
 */

export async function POST(request: Request) {
  try {
    // Vérifier le secret
    const authHeader = request.headers.get("Authorization");
    const cronSecret = process.env.CRON_SECRET;
    
    if (!cronSecret) {
      return NextResponse.json(
        { error: "CRON_SECRET non configuré" },
        { status: 500 }
      );
    }
    
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 401 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // Étape 1: Activer la question de cette semaine (ou en créer une si elle n'existe pas)
    const activateResponse = await fetch(`${baseUrl}/api/fables/weekly-question`, {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${cronSecret}`,
        "Content-Type": "application/json",
      },
    });

    const activateResult = await activateResponse.json();

    if (!activateResponse.ok) {
      console.error("Erreur activation:", activateResult);
      return NextResponse.json(
        { error: "Erreur lors de l'activation", details: activateResult },
        { status: 500 }
      );
    }

    // Étape 2: Générer la question pour la semaine prochaine
    const generateResponse = await fetch(`${baseUrl}/api/fables/weekly-question`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${cronSecret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ forCurrentWeek: false }),
    });

    const generateResult = await generateResponse.json();

    // OK si 409 (question déjà existante) ou 200
    const generateSuccess = generateResponse.ok || generateResponse.status === 409;

    return NextResponse.json({
      success: true,
      currentWeek: activateResult,
      nextWeek: generateSuccess 
        ? generateResult 
        : { error: "Erreur génération", details: generateResult },
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error("Erreur cron:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}

// Vercel Cron configuration
export const runtime = "nodejs";
export const dynamic = "force-dynamic";




