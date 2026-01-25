import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { KAIDEX_ANIMALS_SEED } from "@/lib/kaidex/animals-data";

// POST /api/kaidex/seed
// Seed la base de données avec les animaux du Kaidex
// Cette route est protégée et ne devrait être utilisée qu'en développement
export async function POST(request: NextRequest) {
  try {
    // Vérifier si on est en environnement de développement
    // ou si une clé admin est fournie
    const { searchParams } = new URL(request.url);
    const adminKey = searchParams.get("key");
    
    if (process.env.NODE_ENV === "production" && adminKey !== process.env.ADMIN_SEED_KEY) {
      return NextResponse.json(
        { error: "Non autorisé" },
        { status: 403 }
      );
    }

    const supabase = await createClient();
    
    // Vérifier l'authentification
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Vérifier si des animaux existent déjà
    const { count: existingCount } = await supabase
      .from("kaidex_animals")
      .select("*", { count: "exact", head: true });

    if (existingCount && existingCount > 0) {
      return NextResponse.json({
        success: false,
        message: `${existingCount} animaux existent déjà. Utilisez force=true pour remplacer.`,
        existingCount,
      });
    }

    // Préparer les données avec les slugs
    const animalsToInsert = KAIDEX_ANIMALS_SEED.map((animal, index) => ({
      name: animal.name,
      slug: animal.slug,
      rarity: animal.rarity,
      symbolism: animal.symbolism,
      story: animal.story,
      emotion_affinity: animal.emotion_affinity,
      discovery_rules: JSON.stringify(animal.discovery_rules),
      order: index,
      is_active: true,
    }));

    // Insérer les animaux
    const { data, error } = await supabase
      .from("kaidex_animals")
      .insert(animalsToInsert)
      .select();

    if (error) {
      console.error("Erreur insertion animaux:", error);
      return NextResponse.json(
        { error: "Erreur lors de l'insertion", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `${data.length} animaux insérés avec succès`,
      count: data.length,
    });
  } catch (error) {
    console.error("Erreur API seed:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// DELETE /api/kaidex/seed
// Supprime tous les animaux (dev only)
export async function DELETE(request: NextRequest) {
  try {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Non autorisé en production" },
        { status: 403 }
      );
    }

    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Supprimer tous les animaux
    const { error } = await supabase
      .from("kaidex_animals")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000"); // Trick to delete all

    if (error) {
      console.error("Erreur suppression:", error);
      return NextResponse.json(
        { error: "Erreur lors de la suppression" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Tous les animaux ont été supprimés",
    });
  } catch (error) {
    console.error("Erreur API delete:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}




