import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/coedition/comments
 * Liste les commentaires d'un document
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
    const documentId = searchParams.get("document_id");

    if (!documentId) {
      return NextResponse.json(
        { error: "L'ID du document est requis" },
        { status: 400 }
      );
    }

    // Récupérer le document pour vérifier l'accès
    const { data: document } = await supabase
      .from("coedition_documents")
      .select("project_id")
      .eq("id", documentId)
      .single();

    if (!document) {
      return NextResponse.json(
        { error: "Document non trouvé" },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est membre du projet
    const { data: member } = await supabase
      .from("coedition_members")
      .select("role")
      .eq("project_id", document.project_id)
      .eq("user_id", user.id)
      .single();

    if (!member) {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 }
      );
    }

    const { data: comments, error } = await supabase
      .from("coedition_comments")
      .select("*")
      .eq("document_id", documentId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching comments:", error);
      return NextResponse.json(
        { error: "Erreur lors de la récupération des commentaires" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: comments });
  } catch (error) {
    console.error("Error in GET /api/coedition/comments:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/coedition/comments
 * Crée un nouveau commentaire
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
    const { document_id, content, selection_json, parent_id } = body;

    if (!document_id) {
      return NextResponse.json(
        { error: "L'ID du document est requis" },
        { status: 400 }
      );
    }

    if (!content || typeof content !== "string" || content.trim().length === 0) {
      return NextResponse.json(
        { error: "Le contenu du commentaire est requis" },
        { status: 400 }
      );
    }

    // Récupérer le document
    const { data: document } = await supabase
      .from("coedition_documents")
      .select("project_id")
      .eq("id", document_id)
      .single();

    if (!document) {
      return NextResponse.json(
        { error: "Document non trouvé" },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur peut commenter (commenter ou plus)
    const { data: member } = await supabase
      .from("coedition_members")
      .select("role")
      .eq("project_id", document.project_id)
      .eq("user_id", user.id)
      .single();

    if (!member || !["owner", "editor", "commenter"].includes(member.role)) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    // Si c'est une réponse, vérifier que le commentaire parent existe
    if (parent_id) {
      const { data: parentComment } = await supabase
        .from("coedition_comments")
        .select("id")
        .eq("id", parent_id)
        .eq("document_id", document_id)
        .single();

      if (!parentComment) {
        return NextResponse.json(
          { error: "Commentaire parent non trouvé" },
          { status: 404 }
        );
      }
    }

    const { data: comment, error } = await supabase
      .from("coedition_comments")
      .insert({
        document_id,
        user_id: user.id,
        content: content.trim(),
        selection_json: selection_json || null,
        parent_id: parent_id || null,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating comment:", error);
      return NextResponse.json(
        { error: "Erreur lors de la création du commentaire" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: comment }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/coedition/comments:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/coedition/comments
 * Met à jour un commentaire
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
    const { comment_id, content, is_resolved } = body;

    if (!comment_id) {
      return NextResponse.json(
        { error: "L'ID du commentaire est requis" },
        { status: 400 }
      );
    }

    // Récupérer le commentaire
    const { data: comment } = await supabase
      .from("coedition_comments")
      .select("user_id, document_id")
      .eq("id", comment_id)
      .single();

    if (!comment) {
      return NextResponse.json(
        { error: "Commentaire non trouvé" },
        { status: 404 }
      );
    }

    // Récupérer le document pour vérifier les permissions
    const { data: document } = await supabase
      .from("coedition_documents")
      .select("project_id")
      .eq("id", comment.document_id)
      .single();

    if (!document) {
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

    // L'auteur peut modifier le contenu, les éditeurs peuvent résoudre
    const canModifyContent = comment.user_id === user.id;
    const canResolve = member && ["owner", "editor"].includes(member.role);

    const updateData: Record<string, unknown> = {};

    if (content !== undefined && canModifyContent) {
      updateData.content = content.trim();
    }

    if (is_resolved !== undefined && canResolve) {
      updateData.is_resolved = is_resolved;
      if (is_resolved) {
        updateData.resolved_by = user.id;
        updateData.resolved_at = new Date().toISOString();
      } else {
        updateData.resolved_by = null;
        updateData.resolved_at = null;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "Aucune modification autorisée" },
        { status: 403 }
      );
    }

    const { data: updatedComment, error } = await supabase
      .from("coedition_comments")
      .update(updateData)
      .eq("id", comment_id)
      .select()
      .single();

    if (error) {
      console.error("Error updating comment:", error);
      return NextResponse.json(
        { error: "Erreur lors de la mise à jour" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: updatedComment });
  } catch (error) {
    console.error("Error in PATCH /api/coedition/comments:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/coedition/comments
 * Supprime un commentaire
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
    const commentId = searchParams.get("comment_id");

    if (!commentId) {
      return NextResponse.json(
        { error: "L'ID du commentaire est requis" },
        { status: 400 }
      );
    }

    // Récupérer le commentaire
    const { data: comment } = await supabase
      .from("coedition_comments")
      .select("user_id, document_id")
      .eq("id", commentId)
      .single();

    if (!comment) {
      return NextResponse.json(
        { error: "Commentaire non trouvé" },
        { status: 404 }
      );
    }

    // Récupérer le document
    const { data: document } = await supabase
      .from("coedition_documents")
      .select("project_id")
      .eq("id", comment.document_id)
      .single();

    if (!document) {
      return NextResponse.json(
        { error: "Document non trouvé" },
        { status: 404 }
      );
    }

    // Vérifier les permissions (auteur ou éditeur)
    const { data: member } = await supabase
      .from("coedition_members")
      .select("role")
      .eq("project_id", document.project_id)
      .eq("user_id", user.id)
      .single();

    const isAuthor = comment.user_id === user.id;
    const isEditor = member && ["owner", "editor"].includes(member.role);

    if (!isAuthor && !isEditor) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    const { error } = await supabase
      .from("coedition_comments")
      .delete()
      .eq("id", commentId);

    if (error) {
      console.error("Error deleting comment:", error);
      return NextResponse.json(
        { error: "Erreur lors de la suppression" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in DELETE /api/coedition/comments:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}


