import { NextResponse } from "next/server";
import {
  fetchCurrentQuestion,
  getAdminClient,
  runWeeklyQuestionJob,
} from "@/lib/fables/weekly-question-server";

/**
 * Question de la semaine.
 *
 * GET  : question courante (même règle que le mobile : dernière question dont
 *        week_start <= aujourd'hui).
 * POST / PUT : comble les semaines courante et suivante si aucune question
 *        n'y est semée (réservé au cron, Authorization: Bearer CRON_SECRET).
 *        PUT est conservé pour les anciens appels : il fait la même chose.
 */

function isAuthorized(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  // Sans secret configuré, la génération est refusée (elle utilise la clé
  // service role) : l'ancienne route l'acceptait, ce qui était une faille.
  return Boolean(cronSecret) && request.headers.get("Authorization") === `Bearer ${cronSecret}`;
}

async function runJob(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  try {
    const result = await runWeeklyQuestionJob();
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Erreur question de la semaine:", error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return runJob(request);
}

export async function PUT(request: Request) {
  return runJob(request);
}

export async function GET() {
  try {
    const question = await fetchCurrentQuestion(getAdminClient());
    return NextResponse.json(
      question ? { question } : { question: null, message: "Aucune question pour cette semaine" }
    );
  } catch (error) {
    console.error("Erreur:", error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
