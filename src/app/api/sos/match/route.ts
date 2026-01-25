import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { getAnonymousDisplayName, SOS_MESSAGES } from "@/lib/sos/types";

// Accepter une demande SOS et créer la conversation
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
    const { requestId, displayName } = body;

    if (!requestId) {
      return NextResponse.json(
        { error: "requestId requis" },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur est un écoutant disponible
    const { data: listenerStatus } = await supabase
      .from("sos_listener_status")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (!listenerStatus?.is_available) {
      return NextResponse.json(
        { error: "Mode écoute non activé" },
        { status: 403 }
      );
    }

    // Vérifier le nombre de conversations actives
    const { data: activeConvs } = await supabase
      .from("sos_conversations")
      .select("id")
      .eq("listener_id", user.id)
      .eq("status", "active");

    if ((activeConvs?.length || 0) >= listenerStatus.max_concurrent_chats) {
      return NextResponse.json(
        { error: "Limite de conversations atteinte" },
        { status: 400 }
      );
    }

    // Récupérer la demande
    const { data: sosRequest, error: fetchError } = await supabase
      .from("sos_requests")
      .select("*")
      .eq("id", requestId)
      .eq("status", "waiting")
      .single();

    if (fetchError || !sosRequest) {
      return NextResponse.json(
        { error: "Demande non trouvée ou déjà prise" },
        { status: 404 }
      );
    }

    // Vérifier que l'écoutant n'est pas le demandeur
    if (sosRequest.user_id === user.id) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas accepter votre propre demande" },
        { status: 400 }
      );
    }

    // Vérifier les blocages
    const { data: blocks } = await supabase
      .from("sos_blocks")
      .select("id")
      .or(
        `and(blocker_id.eq.${user.id},blocked_id.eq.${sosRequest.user_id}),` +
        `and(blocker_id.eq.${sosRequest.user_id},blocked_id.eq.${user.id})`
      );

    if (blocks && blocks.length > 0) {
      return NextResponse.json(
        { error: "Impossible de créer cette conversation" },
        { status: 400 }
      );
    }

    // Récupérer les infos du demandeur pour le displayName
    const { data: requesterData } = await supabase.auth.admin.getUserById(
      sosRequest.user_id
    );

    const requesterDisplayName = getAnonymousDisplayName(
      requesterData?.user?.user_metadata?.full_name
    );
    const listenerDisplayName = displayName || getAnonymousDisplayName(
      user.user_metadata?.full_name
    );

    // Créer la conversation
    const { data: conversation, error: convError } = await supabase
      .from("sos_conversations")
      .insert({
        request_id: requestId,
        requester_id: sosRequest.user_id,
        listener_id: user.id,
        requester_display_name: requesterDisplayName,
        listener_display_name: listenerDisplayName,
      })
      .select()
      .single();

    if (convError) {
      console.error("Erreur création conversation:", convError);
      return NextResponse.json(
        { error: "Erreur lors de la création de la conversation" },
        { status: 500 }
      );
    }

    // Mettre à jour le statut de la demande
    const { error: updateError } = await supabase
      .from("sos_requests")
      .update({
        status: "matched",
        matched_at: new Date().toISOString(),
      })
      .eq("id", requestId);

    if (updateError) {
      console.error("Erreur mise à jour demande:", updateError);
    }

    // Ajouter un message système de connexion
    await supabase
      .from("sos_messages")
      .insert({
        conversation_id: conversation.id,
        sender_id: user.id, // Techniquement le système, mais on utilise l'écoutant
        content: SOS_MESSAGES.system.connectionEstablished,
        is_system_message: true,
      });

    return NextResponse.json({
      success: true,
      data: {
        conversation,
        partnerDisplayName: requesterDisplayName,
      },
    });

  } catch (error) {
    console.error("Erreur SOS match:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}




