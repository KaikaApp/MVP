import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { getAnonymousDisplayName, SOS_MESSAGES } from "@/lib/sos/types";

// Créer une demande SOS avec matching automatique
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
    const { displayName } = body;
    const requesterDisplayName = displayName || getAnonymousDisplayName(user.user_metadata?.full_name);

    // Vérifier qu'il n'y a pas déjà une demande en attente
    const { data: existingRequest } = await supabase
      .from("sos_requests")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "waiting")
      .single();

    if (existingRequest) {
      return NextResponse.json(
        { error: "Une demande est déjà en cours" },
        { status: 400 }
      );
    }

    // Vérifier qu'il n'y a pas de conversation active
    const { data: activeConv } = await supabase
      .from("sos_conversations")
      .select("id")
      .or(`requester_id.eq.${user.id},listener_id.eq.${user.id}`)
      .eq("status", "active")
      .single();

    if (activeConv) {
      return NextResponse.json(
        { error: "Une conversation est déjà en cours" },
        { status: 400 }
      );
    }

    // Créer la demande
    const { data: sosRequest, error: createError } = await supabase
      .from("sos_requests")
      .insert({
        user_id: user.id,
        charter_accepted_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (createError) {
      console.error("Erreur création demande SOS:", createError);
      
      // Si la table n'existe pas
      if (createError.code === 'PGRST205' || createError.message?.includes('schema cache')) {
        return NextResponse.json(
          { error: "La fonctionnalité SOS n'est pas encore configurée. Veuillez exécuter la migration SQL." },
          { status: 503 }
        );
      }
      
      return NextResponse.json(
        { error: "Erreur lors de la création de la demande" },
        { status: 500 }
      );
    }

    // === MATCHING AUTOMATIQUE ===
    // Chercher un écoutant disponible
    
    // D'abord, récupérer les blocages
    const { data: blocks } = await supabase
      .from("sos_blocks")
      .select("blocked_id, blocker_id")
      .or(`blocker_id.eq.${user.id},blocked_id.eq.${user.id}`);

    const blockedIds = new Set<string>();
    blocks?.forEach(block => {
      blockedIds.add(block.blocked_id);
      blockedIds.add(block.blocker_id);
    });
    blockedIds.delete(user.id); // Retirer son propre ID

    // Chercher un écoutant disponible
    const { data: availableListeners } = await supabase
      .from("sos_listener_status")
      .select("user_id, max_concurrent_chats")
      .eq("is_available", true)
      .neq("user_id", user.id)
      .order("available_since", { ascending: true }); // Le plus ancien disponible en premier

    let matchedListener = null;

    if (availableListeners && availableListeners.length > 0) {
      // Filtrer les écoutants bloqués et vérifier leur nombre de conversations actives
      for (const listener of availableListeners) {
        if (blockedIds.has(listener.user_id)) continue;

        // Compter les conversations actives de cet écoutant
        const { count } = await supabase
          .from("sos_conversations")
          .select("id", { count: "exact", head: true })
          .eq("listener_id", listener.user_id)
          .eq("status", "active");

        if ((count || 0) < listener.max_concurrent_chats) {
          matchedListener = listener;
          break;
        }
      }
    }

    // Si un écoutant est trouvé, créer la conversation immédiatement
    if (matchedListener) {
      // Récupérer les infos de l'écoutant pour le displayName
      const { data: listenerUserData } = await supabase.auth.admin.getUserById(
        matchedListener.user_id
      );
      const listenerDisplayName = getAnonymousDisplayName(
        listenerUserData?.user?.user_metadata?.full_name
      );

      // Créer la conversation
      const { data: conversation, error: convError } = await supabase
        .from("sos_conversations")
        .insert({
          request_id: sosRequest.id,
          requester_id: user.id,
          listener_id: matchedListener.user_id,
          requester_display_name: requesterDisplayName,
          listener_display_name: listenerDisplayName,
        })
        .select()
        .single();

      if (!convError && conversation) {
        // Mettre à jour le statut de la demande
        await supabase
          .from("sos_requests")
          .update({
            status: "matched",
            matched_at: new Date().toISOString(),
          })
          .eq("id", sosRequest.id);

        // Ajouter un message système de connexion
        await supabase
          .from("sos_messages")
          .insert({
            conversation_id: conversation.id,
            sender_id: matchedListener.user_id,
            content: SOS_MESSAGES.system.connectionEstablished,
            is_system_message: true,
          });

        console.log(`[SOS] Match automatique: ${user.id} <-> ${matchedListener.user_id}`);

        return NextResponse.json({
          success: true,
          data: { ...sosRequest, status: "matched" },
          matched: true,
          conversation,
          partnerDisplayName: listenerDisplayName,
        });
      }
    }

    // Pas d'écoutant disponible - la demande reste en attente
    console.log(`[SOS] Demande ${sosRequest.id} en attente - aucun écoutant disponible`);

    return NextResponse.json({
      success: true,
      data: sosRequest,
      matched: false,
      displayName: requesterDisplayName,
    });

  } catch (error) {
    console.error("Erreur SOS request:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// Annuler une demande SOS
export async function DELETE(request: Request) {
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
    const requestId = searchParams.get("id");

    if (!requestId) {
      return NextResponse.json(
        { error: "ID de demande requis" },
        { status: 400 }
      );
    }

    // Vérifier que la demande appartient à l'utilisateur
    const { data: sosRequest, error: fetchError } = await supabase
      .from("sos_requests")
      .select("*")
      .eq("id", requestId)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !sosRequest) {
      return NextResponse.json(
        { error: "Demande non trouvée" },
        { status: 404 }
      );
    }

    if (sosRequest.status !== "waiting") {
      return NextResponse.json(
        { error: "Cette demande ne peut plus être annulée" },
        { status: 400 }
      );
    }

    // Annuler la demande
    const { error: updateError } = await supabase
      .from("sos_requests")
      .update({
        status: "cancelled",
        closed_at: new Date().toISOString(),
      })
      .eq("id", requestId);

    if (updateError) {
      return NextResponse.json(
        { error: "Erreur lors de l'annulation" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
    });

  } catch (error) {
    console.error("Erreur DELETE SOS request:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// Récupérer les demandes en attente (pour les écoutants)
export async function GET() {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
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

    // Récupérer les demandes en attente (excluant les utilisateurs bloqués)
    const { data: requests, error: fetchError } = await supabase
      .from("sos_requests")
      .select("*")
      .eq("status", "waiting")
      .neq("user_id", user.id)
      .order("created_at", { ascending: true });

    if (fetchError) {
      return NextResponse.json(
        { error: "Erreur lors de la récupération" },
        { status: 500 }
      );
    }

    // Filtrer les utilisateurs bloqués
    const { data: blocks } = await supabase
      .from("sos_blocks")
      .select("blocked_id, blocker_id")
      .or(`blocker_id.eq.${user.id},blocked_id.eq.${user.id}`);

    const blockedIds = new Set<string>();
    blocks?.forEach(block => {
      if (block.blocker_id === user.id) {
        blockedIds.add(block.blocked_id);
      } else {
        blockedIds.add(block.blocker_id);
      }
    });

    const filteredRequests = requests?.filter(
      req => !blockedIds.has(req.user_id)
    ) || [];

    return NextResponse.json({
      success: true,
      data: filteredRequests,
      count: filteredRequests.length,
    });

  } catch (error) {
    console.error("Erreur GET SOS requests:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

