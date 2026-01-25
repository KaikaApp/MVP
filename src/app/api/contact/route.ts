import { NextRequest, NextResponse } from "next/server";
import { sendContactEmail, sendContactConfirmationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, subject, message, reason } = body;

    // Validation des champs requis
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Tous les champs sont requis" },
        { status: 400 }
      );
    }

    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Format d'email invalide" },
        { status: 400 }
      );
    }

    // Protection contre le spam (vérification basique)
    if (message.length < 10) {
      return NextResponse.json(
        { error: "Le message doit contenir au moins 10 caractères" },
        { status: 400 }
      );
    }

    // Envoi de l'email à l'équipe
    await sendContactEmail({
      name,
      email,
      subject,
      message,
      reason,
    });

    // Envoi de l'email de confirmation à l'utilisateur (non bloquant)
    sendContactConfirmationEmail(email, name).catch((error) => {
      console.error("Erreur lors de l'envoi de l'email de confirmation:", error);
    });

    return NextResponse.json(
      { success: true, message: "Message envoyé avec succès" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erreur API contact:", error);
    return NextResponse.json(
      { error: "Une erreur est survenue lors de l'envoi du message" },
      { status: 500 }
    );
  }
}












