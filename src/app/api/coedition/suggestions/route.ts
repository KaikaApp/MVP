import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/coedition/suggestions
 * Liste les suggestions d'un document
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

    const { data: suggestions, error } = await supabase
      .from("coedition_suggestions")
      .select("*")
      .eq("document_id", documentId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching suggestions:", error);
      return NextResponse.json(
        { error: "Erreur lors de la récupération des suggestions" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: suggestions });
  } catch (error) {
    console.error("Error in GET /api/coedition/suggestions:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/coedition/suggestions
 * Crée une nouvelle suggestion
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
    const { document_id, original_content, suggested_content, selection_json } = body;

    if (!document_id) {
      return NextResponse.json(
        { error: "L'ID du document est requis" },
        { status: 400 }
      );
    }

    if (!suggested_content || typeof suggested_content !== "string") {
      return NextResponse.json(
        { error: "Le contenu suggéré est requis" },
        { status: 400 }
      );
    }

    if (!selection_json || typeof selection_json !== "object") {
      return NextResponse.json(
        { error: "La sélection est requise" },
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

    // Vérifier que l'utilisateur peut suggérer (commenter ou plus)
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

    const { data: suggestion, error } = await supabase
      .from("coedition_suggestions")
      .insert({
        document_id,
        user_id: user.id,
        original_content: original_content || null,
        suggested_content,
        selection_json,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating suggestion:", error);
      return NextResponse.json(
        { error: "Erreur lors de la création de la suggestion" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: suggestion }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/coedition/suggestions:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/coedition/suggestions
 * Accepte ou rejette une suggestion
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
    const { suggestion_id, status } = body;

    if (!suggestion_id) {
      return NextResponse.json(
        { error: "L'ID de la suggestion est requis" },
        { status: 400 }
      );
    }

    if (!status || !["accepted", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "Le statut doit être 'accepted' ou 'rejected'" },
        { status: 400 }
      );
    }

    // Récupérer la suggestion
    const { data: suggestion } = await supabase
      .from("coedition_suggestions")
      .select("document_id, status")
      .eq("id", suggestion_id)
      .single();

    if (!suggestion) {
      return NextResponse.json(
        { error: "Suggestion non trouvée" },
        { status: 404 }
      );
    }

    if (suggestion.status !== "pending") {
      return NextResponse.json(
        { error: "Cette suggestion a déjà été traitée" },
        { status: 400 }
      );
    }

    // Récupérer le document
    const { data: document } = await supabase
      .from("coedition_documents")
      .select("project_id")
      .eq("id", suggestion.document_id)
      .single();

    if (!document) {
      return NextResponse.json(
        { error: "Document non trouvé" },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est éditeur ou propriétaire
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

    const { data: updatedSuggestion, error } = await supabase
      .from("coedition_suggestions")
      .update({
        status,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", suggestion_id)
      .select()
      .single();

    if (error) {
      console.error("Error updating suggestion:", error);
      return NextResponse.json(
        { error: "Erreur lors de la mise à jour" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: updatedSuggestion });
  } catch (error) {
    console.error("Error in PATCH /api/coedition/suggestions:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/coedition/suggestions
 * Supprime une suggestion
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
    const suggestionId = searchParams.get("suggestion_id");

    if (!suggestionId) {
      return NextResponse.json(
        { error: "L'ID de la suggestion est requis" },
        { status: 400 }
      );
    }

    // Récupérer la suggestion
    const { data: suggestion } = await supabase
      .from("coedition_suggestions")
      .select("user_id, document_id")
      .eq("id", suggestionId)
      .single();

    if (!suggestion) {
      return NextResponse.json(
        { error: "Suggestion non trouvée" },
        { status: 404 }
      );
    }

    // Récupérer le document
    const { data: document } = await supabase
      .from("coedition_documents")
      .select("project_id")
      .eq("id", suggestion.document_id)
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

    const isAuthor = suggestion.user_id === user.id;
    const isEditor = member && ["owner", "editor"].includes(member.role);

    if (!isAuthor && !isEditor) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    const { error } = await supabase
      .from("coedition_suggestions")
      .delete()
      .eq("id", suggestionId);

    if (error) {
      console.error("Error deleting suggestion:", error);
      return NextResponse.json(
        { error: "Erreur lors de la suppression" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in DELETE /api/coedition/suggestions:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}


