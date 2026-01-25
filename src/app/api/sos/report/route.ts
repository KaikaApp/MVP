import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import type { SOSReportReason } from "@/lib/sos/types";

// Créer un signalement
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
    const { conversationId, reportedUserId, reason, description } = body as {
      conversationId: string;
      reportedUserId: string;
      reason: SOSReportReason;
      description?: string;
    };

    if (!conversationId || !reportedUserId || !reason) {
      return NextResponse.json(
        { error: "Paramètres manquants" },
        { status: 400 }
      );
    }

    // Vérifier les raisons valides
    const validReasons: SOSReportReason[] = [
      'inappropriate', 'harassment', 'dangerous', 'spam', 'other'
    ];
    if (!validReasons.includes(reason)) {
      return NextResponse.json(
        { error: "Raison de signalement invalide" },
        { status: 400 }
      );
    }

    // Vérifier que la conversation existe et que l'utilisateur en fait partie
    const { data: conversation, error: fetchError } = await supabase
      .from("sos_conversations")
      .select("*")
      .eq("id", conversationId)
      .single();

    if (fetchError || !conversation) {
      return NextResponse.json(
        { error: "Conversation non trouvée" },
        { status: 404 }
      );
    }

    if (conversation.requester_id !== user.id && conversation.listener_id !== user.id) {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 }
      );
    }

    // Vérifier que l'utilisateur signalé fait partie de la conversation
    if (reportedUserId !== conversation.requester_id && reportedUserId !== conversation.listener_id) {
      return NextResponse.json(
        { error: "Utilisateur signalé invalide" },
        { status: 400 }
      );
    }

    // Empêcher de se signaler soi-même
    if (reportedUserId === user.id) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas vous signaler vous-même" },
        { status: 400 }
      );
    }

    // Créer le signalement
    const { data: report, error: createError } = await supabase
      .from("sos_reports")
      .insert({
        conversation_id: conversationId,
        reporter_id: user.id,
        reported_user_id: reportedUserId,
        reason,
        description: description || null,
      })
      .select()
      .single();

    if (createError) {
      console.error("Erreur création signalement:", createError);
      return NextResponse.json(
        { error: "Erreur lors du signalement" },
        { status: 500 }
      );
    }

    // Mettre à jour le statut de la conversation
    await supabase
      .from("sos_conversations")
      .update({
        status: "reported",
        ended_by: user.id,
      })
      .eq("id", conversationId);

    // Mettre à jour la demande
    await supabase
      .from("sos_requests")
      .update({
        status: "closed",
        closed_at: new Date().toISOString(),
      })
      .eq("id", conversation.request_id);

    // Log serveur pour modération (sans exposer le contenu)
    console.log(`[SOS REPORT] Conversation ${conversationId} signalée par ${user.id} - Raison: ${reason}`);

    return NextResponse.json({
      success: true,
      data: report,
    });

  } catch (error) {
    console.error("Erreur POST report:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}




