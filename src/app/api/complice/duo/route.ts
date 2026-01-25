import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// Créer un duo
export async function POST() {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Vérifier si l'utilisateur n'a pas déjà un duo actif
    const { data: existingDuo } = await supabase
      .from("complice_duos")
      .select("id")
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .in("status", ["pending", "active"])
      .limit(1);

    if (existingDuo && existingDuo.length > 0) {
      return NextResponse.json(
        { error: "Tu as déjà un duo actif" },
        { status: 400 }
      );
    }

    // Générer un code unique
    const generateCode = () => {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let code = "";
      for (let i = 0; i < 6; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
      return code;
    };

    let code = generateCode();
    let attempts = 0;
    const maxAttempts = 10;

    // Vérifier l'unicité du code
    while (attempts < maxAttempts) {
      const { data: existing } = await supabase
        .from("complice_duos")
        .select("id")
        .eq("code", code)
        .single();

      if (!existing) break;
      code = generateCode();
      attempts++;
    }

    if (attempts >= maxAttempts) {
      return NextResponse.json(
        { error: "Impossible de générer un code unique" },
        { status: 500 }
      );
    }

    // Créer le duo
    const { data: duo, error } = await supabase
      .from("complice_duos")
      .insert({
        code,
        user1_id: user.id,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("Erreur création duo:", error);
      return NextResponse.json(
        { error: "Erreur lors de la création" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: duo,
    });

  } catch (error) {
    console.error("Erreur création duo:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// Rejoindre un duo
export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { code } = body;

    if (!code) {
      return NextResponse.json(
        { error: "Code requis" },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur n'a pas déjà un duo actif
    const { data: existingDuo } = await supabase
      .from("complice_duos")
      .select("id")
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .in("status", ["pending", "active"])
      .limit(1);

    if (existingDuo && existingDuo.length > 0) {
      return NextResponse.json(
        { error: "Tu as déjà un duo actif" },
        { status: 400 }
      );
    }

    // Rechercher le duo par code
    const { data: searchResult } = await supabase.rpc("get_complice_duo_by_code", {
      p_code: code.toUpperCase(),
    });

    if (!searchResult || searchResult.length === 0) {
      return NextResponse.json(
        { error: "Code invalide ou expiré" },
        { status: 404 }
      );
    }

    const duoToJoin = searchResult[0];

    // Vérifier que ce n'est pas son propre duo
    if (duoToJoin.user1_id === user.id) {
      return NextResponse.json(
        { error: "Tu ne peux pas rejoindre ton propre duo" },
        { status: 400 }
      );
    }

    // Rejoindre le duo
    const { data: duo, error } = await supabase
      .from("complice_duos")
      .update({
        user2_id: user.id,
        status: "active",
        activated_at: new Date().toISOString(),
      })
      .eq("id", duoToJoin.id)
      .select()
      .single();

    if (error) {
      console.error("Erreur rejoindre duo:", error);
      return NextResponse.json(
        { error: "Erreur lors de la connexion" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: duo,
    });

  } catch (error) {
    console.error("Erreur rejoindre duo:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// Quitter un duo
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
    const duoId = searchParams.get("duo_id");

    if (!duoId) {
      return NextResponse.json(
        { error: "duo_id requis" },
        { status: 400 }
      );
    }

    // Vérifier l'appartenance au duo
    const { data: duo } = await supabase
      .from("complice_duos")
      .select("*")
      .eq("id", duoId)
      .single();

    if (!duo) {
      return NextResponse.json(
        { error: "Duo non trouvé" },
        { status: 404 }
      );
    }

    if (duo.user1_id !== user.id && duo.user2_id !== user.id) {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 }
      );
    }

    // Dissoudre le duo
    const { error } = await supabase
      .from("complice_duos")
      .update({
        status: "dissolved",
        dissolved_at: new Date().toISOString(),
      })
      .eq("id", duoId);

    if (error) {
      return NextResponse.json(
        { error: "Erreur lors de la dissolution" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
    });

  } catch (error) {
    console.error("Erreur quitter duo:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}




