import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST /api/kaidex/check-discoveries
// Vérifie si l'utilisateur a débloqué de nouveaux animaux
export async function POST(request: NextRequest) {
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

    // Appeler la fonction RPC pour vérifier les découvertes
    const { data: discoveries, error } = await supabase.rpc(
      "check_kaidex_discoveries",
      { p_user_id: user.id }
    );

    if (error) {
      console.error("Erreur check_kaidex_discoveries:", error);
      return NextResponse.json(
        { error: "Erreur lors de la vérification des découvertes" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      discoveries: discoveries || [],
      count: discoveries?.length || 0,
    });
  } catch (error) {
    console.error("Erreur API check-discoveries:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// GET /api/kaidex/check-discoveries
// Récupère les stats de l'utilisateur pour le Kaidex
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Récupérer les stats
    const { data: stats, error: statsError } = await supabase
      .from("user_kaidex_stats")
      .select("*")
      .eq("user_id", user.id)
      .single();

    // Récupérer le nombre d'animaux découverts
    const { count: discoveredCount } = await supabase
      .from("user_kaidex")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id);

    // Récupérer le nombre total d'animaux actifs
    const { count: totalCount } = await supabase
      .from("kaidex_animals")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true);

    return NextResponse.json({
      success: true,
      stats: stats || null,
      discovered: discoveredCount || 0,
      total: totalCount || 0,
      percentage: totalCount ? Math.round(((discoveredCount || 0) / totalCount) * 100) : 0,
    });
  } catch (error) {
    console.error("Erreur API get stats:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}




