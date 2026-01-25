import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Génère un token d'invitation aléatoire
 */
function generateToken(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let result = "";
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * GET /api/coedition/invites
 * Liste les invitations d'un projet
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("project_id");
    const token = searchParams.get("token");

    // Récupérer une invitation par token (pour rejoindre)
    if (token) {
      const { data: invite, error } = await supabase
        .from("coedition_invites")
        .select(`
          *,
          project:coedition_projects (
            id,
            title,
            description,
            owner_id
          )
        `)
        .eq("token", token)
        .eq("is_active", true)
        .single();

      if (error || !invite) {
        return NextResponse.json(
          { error: "Invitation non trouvée ou expirée" },
          { status: 404 }
        );
      }

      // Vérifier l'expiration
      if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
        return NextResponse.json(
          { error: "Cette invitation a expiré" },
          { status: 410 }
        );
      }

      // Vérifier le nombre d'utilisations
      if (invite.max_uses !== null && invite.uses >= invite.max_uses) {
        return NextResponse.json(
          { error: "Cette invitation a atteint son nombre maximum d'utilisations" },
          { status: 410 }
        );
      }

      return NextResponse.json({ data: invite });
    }

    // Lister les invitations d'un projet
    if (!projectId) {
      return NextResponse.json(
        { error: "L'ID du projet est requis" },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur est membre du projet
    const { data: member } = await supabase
      .from("coedition_members")
      .select("role")
      .eq("project_id", projectId)
      .eq("user_id", user.id)
      .single();

    if (!member) {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 }
      );
    }

    const { data: invites, error } = await supabase
      .from("coedition_invites")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching invites:", error);
      return NextResponse.json(
        { error: "Erreur lors de la récupération des invitations" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: invites });
  } catch (error) {
    console.error("Error in GET /api/coedition/invites:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/coedition/invites
 * Crée une nouvelle invitation
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { project_id, permission, expires_at, max_uses } = body;

    if (!project_id) {
      return NextResponse.json(
        { error: "L'ID du projet est requis" },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire du projet
    const { data: project } = await supabase
      .from("coedition_projects")
      .select("owner_id")
      .eq("id", project_id)
      .single();

    if (!project || project.owner_id !== user.id) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    // Générer un token unique
    let token = generateToken();
    let attempts = 0;
    while (attempts < 5) {
      const { data: existing } = await supabase
        .from("coedition_invites")
        .select("id")
        .eq("token", token)
        .single();

      if (!existing) break;
      token = generateToken();
      attempts++;
    }

    // Calculer la date d'expiration si nécessaire
    let expiresAtDate = null;
    if (expires_at) {
      expiresAtDate = new Date(expires_at).toISOString();
    }

    const { data: invite, error } = await supabase
      .from("coedition_invites")
      .insert({
        project_id,
        token,
        permission: permission || "view",
        expires_at: expiresAtDate,
        max_uses: max_uses || null,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating invite:", error);
      return NextResponse.json(
        { error: "Erreur lors de la création de l'invitation" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: invite }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/coedition/invites:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/coedition/invites
 * Révoque une invitation
 */
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { invite_id, is_active } = body;

    if (!invite_id) {
      return NextResponse.json(
        { error: "L'ID de l'invitation est requis" },
        { status: 400 }
      );
    }

    // Récupérer l'invitation pour vérifier les permissions
    const { data: invite } = await supabase
      .from("coedition_invites")
      .select("project_id")
      .eq("id", invite_id)
      .single();

    if (!invite) {
      return NextResponse.json(
        { error: "Invitation non trouvée" },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire du projet
    const { data: project } = await supabase
      .from("coedition_projects")
      .select("owner_id")
      .eq("id", invite.project_id)
      .single();

    if (!project || project.owner_id !== user.id) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    const { data: updatedInvite, error } = await supabase
      .from("coedition_invites")
      .update({ is_active: is_active ?? false })
      .eq("id", invite_id)
      .select()
      .single();

    if (error) {
      console.error("Error updating invite:", error);
      return NextResponse.json(
        { error: "Erreur lors de la mise à jour" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: updatedInvite });
  } catch (error) {
    console.error("Error in PATCH /api/coedition/invites:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/coedition/invites
 * Supprime une invitation
 */
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const inviteId = searchParams.get("invite_id");

    if (!inviteId) {
      return NextResponse.json(
        { error: "L'ID de l'invitation est requis" },
        { status: 400 }
      );
    }

    // Récupérer l'invitation
    const { data: invite } = await supabase
      .from("coedition_invites")
      .select("project_id")
      .eq("id", inviteId)
      .single();

    if (!invite) {
      return NextResponse.json(
        { error: "Invitation non trouvée" },
        { status: 404 }
      );
    }

    // Vérifier les permissions
    const { data: project } = await supabase
      .from("coedition_projects")
      .select("owner_id")
      .eq("id", invite.project_id)
      .single();

    if (!project || project.owner_id !== user.id) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    const { error } = await supabase
      .from("coedition_invites")
      .delete()
      .eq("id", inviteId);

    if (error) {
      console.error("Error deleting invite:", error);
      return NextResponse.json(
        { error: "Erreur lors de la suppression" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in DELETE /api/coedition/invites:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}


