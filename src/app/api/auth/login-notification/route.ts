import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/shared/require-user";
import { sendLoginNotificationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    // Réservé à la personne connectée, et seulement pour sa propre adresse :
    // sans cela, la route permettait d'envoyer des e-mails à n'importe qui.
    const auth = await requireUser();
    if (auth.response) return auth.response;
    const sessionEmail = auth.user.email;
    if (!sessionEmail) {
      return NextResponse.json({ error: "Aucune adresse e-mail sur ce compte" }, { status: 400 });
    }

    const body = (await request.json().catch(() => ({}))) as { email?: unknown };
    if (typeof body.email === "string" && body.email.trim().toLowerCase() !== sessionEmail.toLowerCase()) {
      return NextResponse.json({ error: "Adresse e-mail non autorisée" }, { status: 403 });
    }
    const email = sessionEmail;
    const meta = auth.user.user_metadata ?? {};
    const name: string | undefined =
      typeof meta.name === "string" ? meta.name : typeof meta.full_name === "string" ? meta.full_name : undefined;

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
