import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

// Client Supabase avec clé service pour accès admin (lazy init)
let supabaseAdminInstance: SupabaseClient | null = null;

function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdminInstance) {
    supabaseAdminInstance = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "",
      process.env.SUPABASE_SERVICE_ROLE_KEY || ""
    );
  }
  return supabaseAdminInstance;
}

export async function GET(request: Request) {
  const supabaseAdmin = getSupabaseAdmin();
  try {
    // Vérifier le token d'autorisation (Vercel Cron)
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 401 }
      );
    }

    // Calculer les dates de la semaine écoulée
    const now = new Date();
    const weekEnd = new Date(now);
    weekEnd.setHours(23, 59, 59, 999);
    
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const weekStartStr = weekStart.toISOString().split("T")[0];
    const weekEndStr = weekEnd.toISOString().split("T")[0];

    console.log(`[Complice Weekly] Génération des récaps pour ${weekStartStr} - ${weekEndStr}`);

    // Récupérer tous les duos actifs
    const { data: activeDuos, error: duosError } = await supabaseAdmin
      .from("complice_duos")
      .select("*")
      .eq("status", "active");

    if (duosError) {
      console.error("Erreur récupération duos:", duosError);
      return NextResponse.json(
        { error: "Erreur récupération duos" },
        { status: 500 }
      );
    }

    console.log(`[Complice Weekly] ${activeDuos?.length || 0} duos actifs trouvés`);

    const results = {
      processed: 0,
      errors: 0,
      emailsSent: 0,
    };

    for (const duo of activeDuos || []) {
      try {
        // Récupérer les entrées de la semaine pour ce duo
        const { data: entries, error: entriesError } = await supabaseAdmin
          .from("complice_entries")
          .select("user_id, date, word_count, writing_duration_seconds")
          .eq("duo_id", duo.id)
          .gte("date", weekStartStr)
          .lte("date", weekEndStr);

        if (entriesError) {
          console.error(`Erreur récupération entrées duo ${duo.id}:`, entriesError);
          results.errors++;
          continue;
        }

        // Calculer les stats par utilisateur
        const user1Entries = entries?.filter((e) => e.user_id === duo.user1_id) || [];
        const user2Entries = entries?.filter((e) => e.user_id === duo.user2_id) || [];

        const user1Stats = {
          daysWritten: new Set(user1Entries.map((e) => e.date)).size,
          totalWords: user1Entries.reduce((sum, e) => sum + (e.word_count || 0), 0),
          totalDuration: user1Entries.reduce(
            (sum, e) => sum + (e.writing_duration_seconds || 0),
            0
          ),
        };

        const user2Stats = {
          daysWritten: new Set(user2Entries.map((e) => e.date)).size,
          totalWords: user2Entries.reduce((sum, e) => sum + (e.word_count || 0), 0),
          totalDuration: user2Entries.reduce(
            (sum, e) => sum + (e.writing_duration_seconds || 0),
            0
          ),
        };

        // Insérer les stats hebdomadaires
        const { error: statsError } = await supabaseAdmin
          .from("complice_weekly_stats")
          .upsert(
            {
              duo_id: duo.id,
              week_start: weekStartStr,
              week_end: weekEndStr,
              user1_days_written: user1Stats.daysWritten,
              user1_total_words: user1Stats.totalWords,
              user1_total_duration: user1Stats.totalDuration,
              user2_days_written: user2Stats.daysWritten,
              user2_total_words: user2Stats.totalWords,
              user2_total_duration: user2Stats.totalDuration,
            },
            { onConflict: "duo_id,week_start" }
          );

        if (statsError) {
          console.error(`Erreur insertion stats duo ${duo.id}:`, statsError);
          results.errors++;
          continue;
        }

        results.processed++;

        // Envoyer les emails de récap
        for (const userId of [duo.user1_id, duo.user2_id]) {
          if (!userId) continue;

          // Vérifier les préférences
          const { data: prefs } = await supabaseAdmin
            .from("complice_notification_preferences")
            .select("email_weekly_recap")
            .eq("user_id", userId)
            .single();

          if (prefs?.email_weekly_recap === false) continue;

          // Récupérer l'email
          const { data: userData } = await supabaseAdmin.auth.admin.getUserById(userId);
          if (!userData?.user?.email) continue;

          const isUser1 = userId === duo.user1_id;
          const myStats = isUser1 ? user1Stats : user2Stats;
          const partnerStats = isUser1 ? user2Stats : user1Stats;
          const myRegularity = Math.round((myStats.daysWritten / 7) * 100);
          const partnerRegularity = Math.round((partnerStats.daysWritten / 7) * 100);

          try {
            await sendEmail({
              to: userData.user.email,
              subject: "✨ Votre récap Complice de la semaine",
              html: generateWeeklyEmailHtml({
                weekStart: weekStartStr,
                weekEnd: weekEndStr,
                myDaysWritten: myStats.daysWritten,
                myTotalWords: myStats.totalWords,
                myRegularity,
                partnerDaysWritten: partnerStats.daysWritten,
                partnerRegularity,
              }),
            });
            results.emailsSent++;
          } catch (emailError) {
            console.error(`Erreur envoi email à ${userData.user.email}:`, emailError);
          }
        }
      } catch (duoError) {
        console.error(`Erreur traitement duo ${duo.id}:`, duoError);
        results.errors++;
      }
    }

    // Nettoyer les codes expirés
    const { data: cleanupResult } = await supabaseAdmin.rpc(
      "cleanup_expired_complice_codes"
    );
    console.log(`[Complice Weekly] ${cleanupResult || 0} codes expirés nettoyés`);

    console.log(`[Complice Weekly] Terminé:`, results);

    return NextResponse.json({
      success: true,
      results,
      cleanedCodes: cleanupResult,
    });
  } catch (error) {
    console.error("[Complice Weekly] Erreur générale:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

function generateWeeklyEmailHtml(data: {
  weekStart: string;
  weekEnd: string;
  myDaysWritten: number;
  myTotalWords: number;
  myRegularity: number;
  partnerDaysWritten: number;
  partnerRegularity: number;
}): string {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
    });
  };

  const getRegularityColor = (percent: number) => {
    if (percent >= 80) return "#10b981";
    if (percent >= 50) return "#f59e0b";
    return "#f472b6";
  };

  return `
    <div style="font-family: 'Outfit', system-ui, sans-serif; max-width: 500px; margin: 0 auto; padding: 40px 20px; background: linear-gradient(135deg, #fdfcfb 0%, #fdf6f4 50%, #f8f4fa 100%);">
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 30px;">
        <div style="width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, #d4a5a5, #c4a5de); margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
          <span style="font-size: 28px;">✨</span>
        </div>
        <h1 style="color: #3d2e2e; font-size: 24px; margin: 0 0 8px 0; font-weight: 600;">
          Votre semaine Complice
        </h1>
        <p style="color: #8a7a7a; font-size: 14px; margin: 0;">
          ${formatDate(data.weekStart)} — ${formatDate(data.weekEnd)}
        </p>
      </div>

      <!-- Mes stats -->
      <div style="background: white; border-radius: 16px; padding: 24px; margin-bottom: 16px; box-shadow: 0 4px 24px -8px rgba(180, 140, 150, 0.1);">
        <h2 style="color: #5a4a4a; font-size: 14px; font-weight: 500; margin: 0 0 20px 0; text-transform: uppercase; letter-spacing: 0.5px;">
          Tes écrits
        </h2>
        
        <div style="display: flex; justify-content: space-between; margin-bottom: 16px;">
          <div>
            <p style="color: #8a7a7a; font-size: 12px; margin: 0 0 4px 0;">Jours écrits</p>
            <p style="color: #3d2e2e; font-size: 28px; font-weight: 700; margin: 0;">${data.myDaysWritten}<span style="font-size: 14px; font-weight: 400; color: #8a7a7a;">/7</span></p>
          </div>
          <div style="text-align: right;">
            <p style="color: #8a7a7a; font-size: 12px; margin: 0 0 4px 0;">Mots</p>
            <p style="color: #3d2e2e; font-size: 28px; font-weight: 700; margin: 0;">${data.myTotalWords.toLocaleString()}</p>
          </div>
        </div>
        
        <div style="background: #f5f0f0; border-radius: 8px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center;">
          <span style="color: #5a4a4a; font-size: 14px;">Régularité</span>
          <span style="color: ${getRegularityColor(data.myRegularity)}; font-size: 16px; font-weight: 600;">${data.myRegularity}%</span>
        </div>
      </div>

      <!-- Stats partenaire -->
      <div style="background: white; border-radius: 16px; padding: 24px; margin-bottom: 30px; box-shadow: 0 4px 24px -8px rgba(180, 140, 150, 0.1);">
        <h2 style="color: #5a4a4a; font-size: 14px; font-weight: 500; margin: 0 0 16px 0; text-transform: uppercase; letter-spacing: 0.5px;">
          Ton complice
        </h2>
        
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <p style="color: #3d2e2e; font-size: 20px; font-weight: 600; margin: 0;">${data.partnerDaysWritten} jours</p>
            <p style="color: #8a7a7a; font-size: 12px; margin: 4px 0 0 0;">cette semaine</p>
          </div>
          <div style="background: ${getRegularityColor(data.partnerRegularity)}15; color: ${getRegularityColor(data.partnerRegularity)}; padding: 6px 12px; border-radius: 20px; font-size: 14px; font-weight: 500;">
            ${data.partnerRegularity}%
          </div>
        </div>
      </div>

      <!-- CTA -->
      <div style="text-align: center;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/complice" 
           style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #c4889a, #9a6b8c); color: white; text-decoration: none; border-radius: 50px; font-weight: 500; font-size: 14px;">
          Continuer à écrire
        </a>
      </div>

      <!-- Footer -->
      <p style="color: #a09090; font-size: 11px; text-align: center; margin-top: 40px; line-height: 1.5;">
        Cet email est envoyé chaque dimanche depuis l'espace Complice de Kaika.
        <br>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/complice/settings" style="color: #a09090;">Modifier mes préférences</a>
      </p>
    </div>
  `;
}



