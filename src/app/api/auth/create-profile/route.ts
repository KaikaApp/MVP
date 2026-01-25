import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Route API pour créer un profil utilisateur
 * Cette route est appelée après l'inscription si le trigger n'a pas créé le profil
 */
export async function POST() {
  try {
    const supabase = await createClient();
    
    // Vérifier que l'utilisateur est authentifié
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Vérifier si le profil existe déjà
    const { data: existingProfile, error: checkError } = await supabase
      .from("user_profiles")
      .select("id")
      .eq("user_id", user.id)
      .single();

    // Si le profil existe déjà, retourner succès
    if (existingProfile && !checkError) {
      return NextResponse.json(
        { success: true, message: "Profil déjà existant" },
        { status: 200 }
      );
    }

    // Créer le profil utilisateur
    const firstName = user.user_metadata?.first_name || "";
    const lastName = user.user_metadata?.last_name || "";
    const displayName = 
      user.user_metadata?.full_name || 
      user.user_metadata?.name || 
      (firstName && lastName ? `${firstName} ${lastName}`.trim() : null) ||
      user.email?.split("@")[0] || 
      "Utilisateur";

    const { data: profile, error: insertError } = await supabase
      .from("user_profiles")
      .insert({
        user_id: user.id,
        first_name: firstName || null,
        last_name: lastName || null,
        display_name: displayName,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Erreur lors de la création du profil:", insertError);
      
      // Si c'est une erreur de conflit (profil existe déjà), c'est OK
      if (insertError.code === "23505") {
        return NextResponse.json(
          { success: true, message: "Profil créé avec succès (conflit résolu)" },
          { status: 200 }
        );
      }

      return NextResponse.json(
        { error: "Erreur lors de la création du profil", details: insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, profile },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Erreur inattendue dans create-profile:", error);
    return NextResponse.json(
      { error: "Erreur serveur", details: error instanceof Error ? error.message : "Erreur inconnue" },
      { status: 500 }
    );
  }
}












