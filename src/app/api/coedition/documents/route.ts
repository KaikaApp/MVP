import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/coedition/documents
 * Liste les documents d'un projet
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
    const documentId = searchParams.get("document_id");

    // Récupérer un document spécifique
    if (documentId) {
      const { data: document, error } = await supabase
        .from("coedition_documents")
        .select("*")
        .eq("id", documentId)
        .single();

      if (error) {
        console.error("Error fetching document:", error);
        return NextResponse.json(
          { error: "Document non trouvé" },
          { status: 404 }
        );
      }

      return NextResponse.json({ data: document });
    }

    // Lister les documents d'un projet
    if (!projectId) {
      return NextResponse.json(
        { error: "L'ID du projet est requis" },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur a accès au projet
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

    const { data: documents, error } = await supabase
      .from("coedition_documents")
      .select("*")
      .eq("project_id", projectId)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Error fetching documents:", error);
      return NextResponse.json(
        { error: "Erreur lors de la récupération des documents" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: documents });
  } catch (error) {
    console.error("Error in GET /api/coedition/documents:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/coedition/documents
 * Crée un nouveau document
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
    const { project_id, title, content_json } = body;

    if (!project_id) {
      return NextResponse.json(
        { error: "L'ID du projet est requis" },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur peut créer des documents (éditeur ou propriétaire)
    const { data: member } = await supabase
      .from("coedition_members")
      .select("role")
      .eq("project_id", project_id)
      .eq("user_id", user.id)
      .single();

    if (!member || !["owner", "editor"].includes(member.role)) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    const { data: document, error } = await supabase
      .from("coedition_documents")
      .insert({
        project_id,
        title: title?.trim() || "Sans titre",
        content_json: content_json || { type: "doc", content: [{ type: "paragraph" }] },
        last_edited_by: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating document:", error);
      return NextResponse.json(
        { error: "Erreur lors de la création du document" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: document }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/coedition/documents:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/coedition/documents
 * Met à jour un document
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
    const { document_id, title, content_json, y_state, word_count } = body;

    if (!document_id) {
      return NextResponse.json(
        { error: "L'ID du document est requis" },
        { status: 400 }
      );
    }

    // Récupérer le document pour avoir le project_id
    const { data: document, error: fetchError } = await supabase
      .from("coedition_documents")
      .select("project_id")
      .eq("id", document_id)
      .single();

    if (fetchError || !document) {
      return NextResponse.json(
        { error: "Document non trouvé" },
        { status: 404 }
      );
    }

    // Vérifier les permissions
    const { data: member } = await supabase
      .from("coedition_members")
      .select("role")
      .eq("project_id", document.project_id)
      .eq("user_id", user.id)
      .single();

    if (!member || !["owner", "editor"].includes(member.role)) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    // Construire l'objet de mise à jour
    const updateData: Record<string, unknown> = {
      last_edited_by: user.id,
    };
    if (title !== undefined) updateData.title = title.trim();
    if (content_json !== undefined) updateData.content_json = content_json;
    if (y_state !== undefined) updateData.y_state = y_state;
    if (word_count !== undefined) updateData.word_count = word_count;

    const { data: updatedDocument, error: updateError } = await supabase
      .from("coedition_documents")
      .update(updateData)
      .eq("id", document_id)
      .select()
      .single();

    if (updateError) {
      console.error("Error updating document:", updateError);
      return NextResponse.json(
        { error: "Erreur lors de la mise à jour" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: updatedDocument });
  } catch (error) {
    console.error("Error in PATCH /api/coedition/documents:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/coedition/documents
 * Supprime un document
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
    const documentId = searchParams.get("document_id");

    if (!documentId) {
      return NextResponse.json(
        { error: "L'ID du document est requis" },
        { status: 400 }
      );
    }

    // Récupérer le document
    const { data: document, error: fetchError } = await supabase
      .from("coedition_documents")
      .select("project_id")
      .eq("id", documentId)
      .single();

    if (fetchError || !document) {
      return NextResponse.json(
        { error: "Document non trouvé" },
        { status: 404 }
      );
    }

    // Vérifier les permissions
    const { data: member } = await supabase
      .from("coedition_members")
      .select("role")
      .eq("project_id", document.project_id)
      .eq("user_id", user.id)
      .single();

    if (!member || !["owner", "editor"].includes(member.role)) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    // Supprimer le document
    const { error: deleteError } = await supabase
      .from("coedition_documents")
      .delete()
      .eq("id", documentId);

    if (deleteError) {
      console.error("Error deleting document:", deleteError);
      return NextResponse.json(
        { error: "Erreur lors de la suppression" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in DELETE /api/coedition/documents:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}


