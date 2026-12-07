import { NextResponse } from "next/server";
import { runWeeklyQuestionJob } from "@/lib/fables/weekly-question-server";

/**
 * Cron de la question de la semaine (vercel.json : lundi 00:00 UTC).
 *
 * Il ne fait que COMBLER UN TROU : les questions sont semées par la migration
 * mobile et le cron mobile (pg_cron kaika_weekly_question, lundi 9 h UTC)
 * n'envoie qu'une notification. Le web crée une question seulement si la
 * semaine courante ou suivante n'en a aucune ; il ne peut donc pas en créer
 * une seconde pour la même semaine.
 *
 * Vercel Cron appelle en GET avec Authorization: Bearer <CRON_SECRET> ; POST
 * reste accepté pour les services externes.
 */

async function handle(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return NextResponse.json({ error: "CRON_SECRET non configuré" }, { status: 500 });
  }
  if (request.headers.get("Authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  try {
    const result = await runWeeklyQuestionJob();
    return NextResponse.json({
      success: true,
      currentWeek: result.currentWeek,
      nextWeek: result.nextWeek,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Erreur cron:", error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
