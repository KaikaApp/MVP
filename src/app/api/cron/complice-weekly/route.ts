import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { buildWeeklyEmail, weeklyEmailOrigin } from "@/lib/complice-weekly-email";
import {
  addDays,
  countDays,
  countWords,
  inactiveWeeks,
  isoDay,
  shouldSendRecap,
  streakWeeks,
  weekGrid,
} from "@/lib/complice/weekly-recap";
import { sendEmail } from "@/lib/email";
import { emailLinkSecret, unsubscribeUrl } from "@/lib/email/unsubscribe";

/**
 * Récap hebdomadaire Complice par e-mail (vercel.json : dimanche 17 h UTC,
 * soit 18 h à Paris en hiver et 19 h en été).
 *
 * Lit le modèle commun web / mobile : duo_members (duos complets) et
 * duo_entries (jour `yyyy-MM-dd`, contenu en clair). Les stats sont
 * recalculées à la volée, dans le navigateur comme ici.
 *
 * Cadence (shouldSendRecap) : un récap chaque semaine écrite ; sans écriture,
 * un mail la 1re semaine puis toutes les 4 semaines, 3 fois au plus. La date
 * de dernière écriture se lit dans duo_entries : aucun état à tenir.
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

/**
 * Historique lu pour la série et les semaines sans écriture. Un an tient
 * sous la limite de 1 000 lignes de PostgREST (2 personnes × 371 jours).
 */
const HISTORY_WEEKS = 52;

type Member = { duo_id: string; user_id: string; joined_at: string };
type Entry = { owner_id: string; day: string; content: string };

function firstNameFrom(profile: { first_name: string | null } | undefined, meta: Record<string, unknown> | undefined) {
  const candidates = [profile?.first_name, meta?.first_name, meta?.name, meta?.full_name];
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) return c.trim().split(/\s+/)[0];
  }
  return null;
}

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const origin = weeklyEmailOrigin();
    const linkSecret = emailLinkSecret();
    const supabaseAdmin = getSupabaseAdmin();

    // Semaine écoulée : du lundi au dimanche (le cron tourne le dimanche).
    const weekEnd = isoDay(new Date());
    const weekStart = addDays(weekEnd, -6);
    const historyStart = addDays(weekStart, -7 * HISTORY_WEEKS);

    const { data: members, error: membersError } = await supabaseAdmin
      .from("duo_members")
      .select("duo_id, user_id, joined_at");
    if (membersError) {
      console.error("Erreur récupération des duos:", membersError);
      return NextResponse.json({ error: "Erreur récupération duos" }, { status: 500 });
    }

    // Seuls les duos complets reçoivent un récap.
    const duos = new Map<string, Member[]>();
    for (const m of (members ?? []) as Member[]) {
      duos.set(m.duo_id, [...(duos.get(m.duo_id) ?? []), m]);
    }
    const activeDuos = [...duos.entries()].filter(([, users]) => users.length === 2);

    // Prénoms, en une requête.
    const userIds = activeDuos.flatMap(([, users]) => users.map((u) => u.user_id));
    const profiles = new Map<string, { first_name: string | null }>();
    if (userIds.length > 0) {
      const { data: rows } = await supabaseAdmin.from("profiles").select("id, first_name").in("id", userIds);
      for (const p of (rows ?? []) as { id: string; first_name: string | null }[]) profiles.set(p.id, p);
    }

    const results = { processed: 0, errors: 0, emailsSent: 0, skippedIdle: 0, skippedOptOut: 0 };

    for (const [duoId, users] of activeDuos) {
      try {
        const { data: entries, error: entriesError } = await supabaseAdmin
          .from("duo_entries")
          .select("owner_id, day, content")
          .eq("duo_id", duoId)
          .gte("day", historyStart)
          .lte("day", weekEnd);
        if (entriesError) {
          results.errors++;
          continue;
        }
        results.processed++;

        // Par personne : jours écrits (contenu non vide) et mots de la semaine.
        const written = new Map<string, Set<string>>();
        const words = new Map<string, number>();
        for (const e of (entries ?? []) as Entry[]) {
          if (!e.content.trim()) continue;
          const set = written.get(e.owner_id) ?? new Set<string>();
          set.add(e.day);
          written.set(e.owner_id, set);
          if (e.day >= weekStart) words.set(e.owner_id, (words.get(e.owner_id) ?? 0) + countWords(e.content));
        }

        for (const member of users) {
          const userId = member.user_id;
          const partner = users.find((u) => u.user_id !== userId) as Member;
          const mine = written.get(userId) ?? new Set<string>();
          const theirs = written.get(partner.user_id) ?? new Set<string>();

          const lastWritten = [...mine].sort().at(-1) ?? null;
          const idle = inactiveWeeks(lastWritten, weekStart, member.joined_at.slice(0, 10));
          if (!shouldSendRecap(idle)) {
            results.skippedIdle++;
            continue;
          }

          const { data: prefs, error: prefsError } = await supabaseAdmin
            .from("complice_notification_preferences")
            .select("email_weekly_recap")
            .eq("user_id", userId)
            .maybeSingle();
          if (prefsError) {
            results.errors++;
            continue;
          }
          if (prefs?.email_weekly_recap === false) {
            results.skippedOptOut++;
            continue;
          }

          const { data: userData } = await supabaseAdmin.auth.admin.getUserById(userId);
          if (!userData?.user?.email) continue;
          const { data: partnerData } = await supabaseAdmin.auth.admin.getUserById(partner.user_id);

          const unsubscribe = unsubscribeUrl(origin, "complice-weekly", userId, linkSecret);
          const email = buildWeeklyEmail(
            {
              weekStart,
              weekEnd,
              firstName: firstNameFrom(profiles.get(userId), userData.user.user_metadata),
              partnerName: firstNameFrom(profiles.get(partner.user_id), partnerData?.user?.user_metadata),
              myDays: weekGrid(mine, weekStart),
              myWords: words.get(userId) ?? 0,
              myPrevDays: countDays(weekGrid(mine, addDays(weekStart, -7))),
              myStreak: streakWeeks(mine, weekStart, HISTORY_WEEKS),
              idleWeeks: idle,
              hasEverWritten: lastWritten !== null,
              partnerDays: weekGrid(theirs, weekStart),
            },
            { origin, unsubscribeUrl: unsubscribe }
          );

          const result = await sendEmail({
            to: userData.user.email,
            subject: email.subject,
            html: email.html,
            text: email.text,
            headers: {
              // Désabonnement en un clic (RFC 8058), demandé par Gmail et Yahoo.
              "List-Unsubscribe": `<${unsubscribe}>`,
              "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
            },
          });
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
