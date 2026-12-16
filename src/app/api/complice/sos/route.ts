import { NextResponse, type NextRequest } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email";

/**
 * E-mail « ton complice pense à toi » (préférence email_sos).
 *
 * Le signal lui-même est inséré par le navigateur dans duo_signals : le
 * trigger duo_signal_guard_and_notify applique la limite (3 par 24 h) et
 * envoie le push, comme sur le mobile. Cette route ne fait qu'ajouter l'e-mail
 * pour le dernier signal que je viens d'envoyer (moins de 2 minutes), une
 * seule fois par signal.
 *
 * L'app mobile l'appelle aussi, avec son jeton de session en
 * `Authorization: Bearer` (pas de cookie hors du navigateur).
 */

const emailedSignals = new Set<string>();
const MAX_AGE_MS = 2 * 60_000;

/** Client Supabase de l'appelant : jeton Bearer (mobile) ou cookies (web). */
async function callerClient(request: NextRequest) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  if (!token) return { supabase: await createClient(), token: undefined };
  const supabase = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    }
  );
  return { supabase, token };
}

export async function POST(request: NextRequest) {
  try {
    const { supabase, token } = await callerClient(request);
    const {
      data: { user },
    } = await supabase.auth.getUser(token);
    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { data: signal } = await supabase
      .from("duo_signals")
      .select("id, duo_id, created_at")
      .eq("sender_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!signal || Date.now() - new Date(signal.created_at).getTime() > MAX_AGE_MS) {
      return NextResponse.json({ success: true, emailed: false });
    }
    if (emailedSignals.has(signal.id)) {
      return NextResponse.json({ success: true, emailed: false });
    }
    emailedSignals.add(signal.id);

    const { data: partner } = await supabase
      .from("duo_members")
      .select("user_id")
      .eq("duo_id", signal.duo_id)
      .neq("user_id", user.id)
      .maybeSingle();
    if (!partner) return NextResponse.json({ success: true, emailed: false });

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!serviceKey || !process.env.RESEND_API_KEY) {
      return NextResponse.json({ success: true, emailed: false });
    }
    const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", serviceKey, {
      auth: { persistSession: false },
    });

    const [{ data: prefs }, { data: partnerUser }] = await Promise.all([
      admin
        .from("complice_notification_preferences")
        .select("email_sos")
        .eq("user_id", partner.user_id)
        .maybeSingle(),
      admin.auth.admin.getUserById(partner.user_id),
    ]);

    const email = partnerUser?.user?.email;
    if (!email || prefs?.email_sos === false) {
      return NextResponse.json({ success: true, emailed: false });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
    await sendEmail({
      to: email,
      subject: "💜 Un message de ton complice",
      html: `
        <div style="font-family: 'Outfit', sans-serif; max-width: 500px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, #c4a5de, #d4a5a5); margin: 0 auto 20px; line-height: 60px;">
              <span style="font-size: 28px;">💜</span>
            </div>
            <h1 style="color: #3d2e2e; font-size: 24px; margin: 0;">Ton complice pense à toi</h1>
          </div>
          <p style="color: #5a4a4a; font-size: 16px; line-height: 1.6; text-align: center; margin-bottom: 30px;">
            Ton complice aurait besoin d'une oreille bienveillante.
            <br><br>
            <em style="color: #8a7a7a;">Pas d'obligation, juste une pensée douce.</em>
          </p>
          <div style="text-align: center;">
            <a href="${appUrl}/complice"
               style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #c4889a, #9a6b8c); color: white; text-decoration: none; border-radius: 50px; font-weight: 500;">
              Ouvrir Complice
            </a>
          </div>
          <p style="color: #a09090; font-size: 12px; text-align: center; margin-top: 40px;">
            Cet email a été envoyé depuis l'espace Complice de Kaika.
            <br>
            Tu peux modifier tes préférences de notification dans les paramètres.
          </p>
        </div>
      `,
    });

    return NextResponse.json({ success: true, emailed: true });
  } catch (error) {
    console.error("Erreur e-mail SOS complice:", error);
    // L'e-mail est un plus : le signal et le push sont déjà partis.
    return NextResponse.json({ success: true, emailed: false });
  }
}
