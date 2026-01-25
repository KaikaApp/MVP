import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    
    // Vérifier l'authentification
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { duo_id } = body;

    if (!duo_id) {
      return NextResponse.json(
        { error: "duo_id requis" },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur fait partie du duo
    const { data: duo, error: duoError } = await supabase
      .from("complice_duos")
      .select("*")
      .eq("id", duo_id)
      .single();

    if (duoError || !duo) {
      return NextResponse.json(
        { error: "Duo non trouvé" },
        { status: 404 }
      );
    }

    if (duo.user1_id !== user.id && duo.user2_id !== user.id) {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 }
      );
    }

    if (duo.status !== "active") {
      return NextResponse.json(
        { error: "Duo non actif" },
        { status: 400 }
      );
    }

    // Vérifier le cooldown (7 jours)
    const { data: canSend } = await supabase.rpc("can_send_complice_sos", {
      p_duo_id: duo_id,
    });

    if (!canSend) {
      return NextResponse.json(
        { error: "Cooldown actif" },
        { status: 429 }
      );
    }

    // Créer la demande SOS
    const { data: sosRequest, error: sosError } = await supabase
      .from("complice_sos_requests")
      .insert({
        duo_id,
        sender_id: user.id,
      })
      .select()
      .single();

    if (sosError) {
      console.error("Erreur création SOS:", sosError);
      return NextResponse.json(
        { error: "Erreur lors de l'envoi" },
        { status: 500 }
      );
    }

    // Trouver le partenaire
    const partnerId = duo.user1_id === user.id ? duo.user2_id : duo.user1_id;

    if (partnerId) {
      // Récupérer les préférences de notification du partenaire
      const { data: prefs } = await supabase
        .from("complice_notification_preferences")
        .select("email_sos")
        .eq("user_id", partnerId)
        .single();

      // Récupérer l'email du partenaire
      const { data: partnerData } = await supabase.auth.admin.getUserById(partnerId);

      if (partnerData?.user?.email && (prefs?.email_sos !== false)) {
        // Envoyer l'email
        try {
          await sendEmail({
            to: partnerData.user.email,
            subject: "💜 Un message de ton complice",
            html: `
              <div style="font-family: 'Outfit', sans-serif; max-width: 500px; margin: 0 auto; padding: 40px 20px;">
                <div style="text-align: center; margin-bottom: 30px;">
                  <div style="width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, #c4a5de, #d4a5a5); margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                    <span style="font-size: 28px;">💜</span>
                  </div>
                  <h1 style="color: #3d2e2e; font-size: 24px; margin: 0;">
                    Ton complice pense à toi
                  </h1>
                </div>
                
                <p style="color: #5a4a4a; font-size: 16px; line-height: 1.6; text-align: center; margin-bottom: 30px;">
                  Ton complice aurait besoin d'une oreille bienveillante.
                  <br><br>
                  <em style="color: #8a7a7a;">Pas d'obligation, juste une pensée douce.</em>
                </p>
                
                <div style="text-align: center;">
                  <a href="${process.env.NEXT_PUBLIC_APP_URL}/complice" 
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
        } catch (emailError) {
          console.error("Erreur envoi email SOS:", emailError);
          // On ne fait pas échouer la requête si l'email échoue
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: sosRequest,
    });

  } catch (error) {
    console.error("Erreur SOS:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// Marquer un SOS comme lu
export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { sos_id } = body;

    if (!sos_id) {
      return NextResponse.json(
        { error: "sos_id requis" },
        { status: 400 }
      );
    }

    // Marquer comme lu
    const { data, error } = await supabase
      .from("complice_sos_requests")
      .update({ acknowledged_at: new Date().toISOString() })
      .eq("id", sos_id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Erreur lors de la mise à jour" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });

  } catch (error) {
    console.error("Erreur PATCH SOS:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}




