import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { buildWeeklyEmail, weeklyEmailOrigin } from "@/lib/complice-weekly-email";
import { sendEmail } from "@/lib/email";

/**
 * Récap hebdomadaire Complice par e-mail (vercel.json : dimanche 21 h UTC).
 *
 * Lit le modèle commun web / mobile : duo_members (duos complets) et
 * duo_entries (jour `yyyy-MM-dd`, contenu en clair). L'ancienne version lisait
 * complice_duos / complice_entries (abandonnées) et tenait une table
 * complice_weekly_stats : les stats sont désormais recalculées à la volée,
 * dans le navigateur comme ici.
 */

let supabaseAdminInstance: SupabaseClient | null = null;
function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdminInstance) {
    supabaseAdminInstance = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "",
      process.env.SUPABASE_SERVICE_ROLE_KEY || "",
      { auth: { persistSession: false } }
    );
  }
  return supabaseAdminInstance;
}

const pad = (n: number) => String(n).padStart(2, "0");
const isoDay = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

interface Stats {
  daysWritten: number;
  totalWords: number;
}

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const origin = weeklyEmailOrigin();
    const supabaseAdmin = getSupabaseAdmin();

    // Semaine écoulée : du lundi au dimanche (le cron tourne le dimanche soir).
    const now = new Date();
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const start = new Date(end);
    start.setUTCDate(end.getUTCDate() - 6);
    const weekStartStr = isoDay(start);
    const weekEndStr = isoDay(end);

    const { data: members, error: membersError } = await supabaseAdmin
      .from("duo_members")
      .select("duo_id, user_id");
    if (membersError) {
      console.error("Erreur récupération des duos:", membersError);
      return NextResponse.json({ error: "Erreur récupération duos" }, { status: 500 });
    }

    // Seuls les duos complets reçoivent un récap.
    const duos = new Map<string, string[]>();
    for (const m of (members ?? []) as { duo_id: string; user_id: string }[]) {
      duos.set(m.duo_id, [...(duos.get(m.duo_id) ?? []), m.user_id]);
    }
    const activeDuos = [...duos.entries()].filter(([, users]) => users.length === 2);

    const results = { processed: 0, errors: 0, emailsSent: 0 };

    for (const [duoId, users] of activeDuos) {
      try {
        const { data: entries, error: entriesError } = await supabaseAdmin
          .from("duo_entries")
          .select("owner_id, day, content")
          .eq("duo_id", duoId)
          .gte("day", weekStartStr)
          .lte("day", weekEndStr);
        if (entriesError) {
          results.errors++;
          continue;
        }

        const stats = new Map<string, Stats>();
        for (const userId of users) {
          const own = ((entries ?? []) as { owner_id: string; day: string; content: string }[]).filter(
            (e) => e.owner_id === userId && e.content.trim().length > 0
          );
          stats.set(userId, {
            daysWritten: new Set(own.map((e) => e.day)).size,
            totalWords: own.reduce((sum, e) => sum + countWords(e.content), 0),
          });
        }
        results.processed++;

        for (const userId of users) {
          const partnerId = users.find((u) => u !== userId) as string;
          const { data: prefs, error: prefsError } = await supabaseAdmin
            .from("complice_notification_preferences")
            .select("email_weekly_recap")
            .eq("user_id", userId)
            .maybeSingle();
          if (prefsError) {
            results.errors++;
            continue;
          }
          if (prefs?.email_weekly_recap === false) continue;

          const { data: userData } = await supabaseAdmin.auth.admin.getUserById(userId);
          if (!userData?.user?.email) continue;

          const mine = stats.get(userId) as Stats;
          const partner = stats.get(partnerId) as Stats;
          const email = buildWeeklyEmail(
            {
              weekStart: weekStartStr,
              weekEnd: weekEndStr,
              myDaysWritten: mine.daysWritten,
              myTotalWords: mine.totalWords,
              partnerDaysWritten: partner.daysWritten,
            },
            origin
          );
          const result = await sendEmail({ to: userData.user.email, ...email });
          if (result.success) results.emailsSent++;
          else results.errors++;
        }
      } catch (duoError) {
        console.error(`Erreur traitement duo ${duoId}:`, duoError);
        results.errors++;
      }
    }

    console.log("[Complice Weekly] Terminé:", results);
    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error("[Complice Weekly] Erreur générale:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
