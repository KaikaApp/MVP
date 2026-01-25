import { NextRequest, NextResponse } from "next/server";
import { sendLoginNotificationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name } = body;

    // Validation de l'email
    if (!email) {
      return NextResponse.json(
        { error: "L'email est requis" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Format d'email invalide" },
        { status: 400 }
      );
    }

    // Envoi de l'email de notification (non bloquant)
    sendLoginNotificationEmail(email, name).catch((error) => {
      console.error("Erreur lors de l'envoi de l'email de notification de connexion:", error);
    });

    return NextResponse.json(
      { success: true },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erreur API login notification:", error);
    // Ne pas échouer la requête même si l'email ne peut pas être envoyé
    return NextResponse.json(
      { success: false, error: "Erreur lors de l'envoi de la notification" },
      { status: 500 }
    );
  }
}












