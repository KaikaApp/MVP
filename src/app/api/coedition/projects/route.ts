import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/coedition/projects
 * Liste les projets de l'utilisateur connecté
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Récupérer les projets où l'utilisateur est membre
    const { data: memberProjects, error: memberError } = await supabase
      .from("coedition_members")
      .select("project_id, role")
      .eq("user_id", user.id);

    if (memberError) {
      console.error("Error fetching member projects:", memberError);
      return NextResponse.json(
        { error: "Erreur lors de la récupération des projets" },
        { status: 500 }
      );
    }

    if (!memberProjects || memberProjects.length === 0) {
      return NextResponse.json({ data: [] });
    }

    const projectIds = memberProjects.map((m) => m.project_id);

    // Récupérer les détails des projets
    const { data: projects, error: projectsError } = await supabase
      .from("coedition_projects")
      .select("*")
      .in("id", projectIds)
      .order("updated_at", { ascending: false });

    if (projectsError) {
      console.error("Error fetching projects:", projectsError);
      return NextResponse.json(
        { error: "Erreur lors de la récupération des projets" },
        { status: 500 }
      );
    }

    // Ajouter les rôles aux projets
    const projectsWithRoles = projects?.map((project) => ({
      ...project,
      user_role: memberProjects.find((m) => m.project_id === project.id)?.role,
    }));

    return NextResponse.json({ data: projectsWithRoles });
  } catch (error) {
    console.error("Error in GET /api/coedition/projects:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/coedition/projects
 * Crée un nouveau projet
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
    const { title, description, status, default_permission, cover_color } = body;

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return NextResponse.json(
        { error: "Le titre est requis" },
        { status: 400 }
      );
    }

    // Créer le projet (le trigger ajoutera automatiquement le propriétaire comme membre)
    const { data: project, error } = await supabase
      .from("coedition_projects")
      .insert({
        owner_id: user.id,
        title: title.trim(),
        description: description?.trim() || null,
        status: status || "draft",
        default_permission: default_permission || "view",
        cover_color: cover_color || "#6366F1",
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating project:", error);
      return NextResponse.json(
        { error: "Erreur lors de la création du projet" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: project }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/coedition/projects:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/coedition/projects
 * Met à jour un projet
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
    const { project_id, title, description, status, default_permission, cover_color } = body;

    if (!project_id) {
      return NextResponse.json(
        { error: "L'ID du projet est requis" },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire
    const { data: project, error: fetchError } = await supabase
      .from("coedition_projects")
      .select("owner_id")
      .eq("id", project_id)
      .single();

    if (fetchError || !project) {
      return NextResponse.json(
        { error: "Projet non trouvé" },
        { status: 404 }
      );
    }

    if (project.owner_id !== user.id) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    // Construire l'objet de mise à jour
    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description?.trim() || null;
    if (status !== undefined) updateData.status = status;
    if (default_permission !== undefined) updateData.default_permission = default_permission;
    if (cover_color !== undefined) updateData.cover_color = cover_color;

    const { data: updatedProject, error: updateError } = await supabase
      .from("coedition_projects")
      .update(updateData)
      .eq("id", project_id)
      .select()
      .single();

    if (updateError) {
      console.error("Error updating project:", updateError);
      return NextResponse.json(
        { error: "Erreur lors de la mise à jour" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: updatedProject });
  } catch (error) {
    console.error("Error in PATCH /api/coedition/projects:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/coedition/projects
 * Supprime un projet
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
    const projectId = searchParams.get("project_id");

    if (!projectId) {
      return NextResponse.json(
        { error: "L'ID du projet est requis" },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire
    const { data: project, error: fetchError } = await supabase
      .from("coedition_projects")
      .select("owner_id")
      .eq("id", projectId)
      .single();

    if (fetchError || !project) {
      return NextResponse.json(
        { error: "Projet non trouvé" },
        { status: 404 }
      );
    }

    if (project.owner_id !== user.id) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    // Supprimer le projet (cascade supprimera les documents, membres, etc.)
    const { error: deleteError } = await supabase
      .from("coedition_projects")
      .delete()
      .eq("id", projectId);

    if (deleteError) {
      console.error("Error deleting project:", deleteError);
      return NextResponse.json(
        { error: "Erreur lors de la suppression" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in DELETE /api/coedition/projects:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}


