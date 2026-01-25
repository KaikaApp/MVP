import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { SOS_MESSAGES } from "@/lib/sos/types";

// Mettre à jour une conversation (terminer, etc.)
export async function PATCH(request: Request) {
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
    const { conversationId, action } = body;

    if (!conversationId || !action) {
      return NextResponse.json(
        { error: "conversationId et action requis" },
        { status: 400 }
      );
    }

    // Récupérer la conversation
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

    // Vérifier que l'utilisateur fait partie de la conversation
    if (conversation.requester_id !== user.id && conversation.listener_id !== user.id) {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 }
      );
    }

    if (action === "end") {
      if (conversation.status !== "active") {
        return NextResponse.json(
          { error: "Cette conversation est déjà terminée" },
          { status: 400 }
        );
      }

      // Terminer la conversation
      const { data: updated, error: updateError } = await supabase
        .from("sos_conversations")
        .update({
          status: "ended",
          ended_by: user.id,
        })
        .eq("id", conversationId)
        .select()
        .single();

      if (updateError) {
        return NextResponse.json(
          { error: "Erreur lors de la fermeture" },
          { status: 500 }
        );
      }

      // Mettre à jour la demande
      await supabase
        .from("sos_requests")
        .update({
          status: "closed",
          closed_at: new Date().toISOString(),
        })
        .eq("id", conversation.request_id);

      // Ajouter un message système
      await supabase
        .from("sos_messages")
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          content: SOS_MESSAGES.system.conversationEnded,
          is_system_message: true,
        });

      return NextResponse.json({
        success: true,
        data: updated,
      });
    }

    if (action === "toggle_audio") {
      // Activer/désactiver l'audio (pour une future implémentation)
      const { data: updated, error: updateError } = await supabase
        .from("sos_conversations")
        .update({
          audio_enabled: !conversation.audio_enabled,
        })
        .eq("id", conversationId)
        .select()
        .single();

      if (updateError) {
        return NextResponse.json(
          { error: "Erreur lors de la mise à jour" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        data: updated,
      });
    }

    return NextResponse.json(
      { error: "Action non reconnue" },
      { status: 400 }
    );

  } catch (error) {
    console.error("Erreur PATCH conversation:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// Récupérer une conversation avec ses messages
export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get("id");

    if (!conversationId) {
      return NextResponse.json(
        { error: "ID de conversation requis" },
        { status: 400 }
      );
    }

    // Récupérer la conversation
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

    // Vérifier l'accès
    if (conversation.requester_id !== user.id && conversation.listener_id !== user.id) {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 }
      );
    }

    // Récupérer les messages
    const { data: messages } = await supabase
      .from("sos_messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    return NextResponse.json({
      success: true,
      data: {
        conversation,
        messages: messages || [],
      },
    });

  } catch (error) {
    console.error("Erreur GET conversation:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}




