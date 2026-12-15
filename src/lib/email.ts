import { Resend } from "resend";

// Initialisation lazy du client Resend (évite l'erreur au build time)
let resendInstance: Resend | null = null;

function getResend(): Resend {
  if (!resendInstance) {
    resendInstance = new Resend(process.env.RESEND_API_KEY || "");
  }
  return resendInstance;
}

// Email de l'expéditeur (doit être vérifié dans Resend)
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || "contact@kaika.fr";

export interface ContactEmailData {
  name: string;
  email: string;
  subject: string;
  message: string;
  reason?: string;
}

/**
 * Envoie un email de contact depuis le formulaire
 */
export async function sendContactEmail(data: ContactEmailData) {
  try {
    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY n'est pas configurée");
    }

    const reasonLabels: Record<string, string> = {
      question: "Question générale",
      bug: "Signaler un bug",
      suggestion: "Suggestion",
      partnership: "Partenariat",
    };

    const reasonLabel = data.reason ? reasonLabels[data.reason] || data.reason : "Non spécifié";

    // Email pour l'équipe Kaika
    const { data: emailData, error } = await getResend().emails.send({
      from: FROM_EMAIL,
      to: CONTACT_EMAIL,
      replyTo: data.email,
      subject: `[Contact Kaika] ${data.subject}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Nouveau message de contact</title>
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
            <div style="background: linear-gradient(135deg, #a78bfa 0%, #f9a8d4 50%, #86efac 100%); border-radius: 16px; padding: 2px; margin-bottom: 24px;">
              <div style="background: white; border-radius: 14px; padding: 24px;">
                <h1 style="color: #1e293b; margin: 0 0 8px 0; font-size: 24px; font-weight: 700;">
                  ✨ Nouveau message de contact
                </h1>
                <p style="color: #64748b; margin: 0; font-size: 14px;">Kaika - Journal d'Écriture Émotionnelle</p>
              </div>
            </div>

            <div style="background: white; border-radius: 16px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <div style="margin-bottom: 24px;">
                <h2 style="color: #1e293b; font-size: 18px; font-weight: 600; margin: 0 0 16px 0;">Informations du contact</h2>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 120px;">Nom :</td>
                    <td style="padding: 8px 0; color: #1e293b;">${escapeHtml(data.name)}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Email :</td>
                    <td style="padding: 8px 0; color: #1e293b;">
                      <a href="mailto:${escapeHtml(data.email)}" style="color: #8b5cf6; text-decoration: none;">
                        ${escapeHtml(data.email)}
                      </a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Raison :</td>
                    <td style="padding: 8px 0; color: #1e293b;">${escapeHtml(reasonLabel)}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Sujet :</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${escapeHtml(data.subject)}</td>
                  </tr>
                </table>
              </div>

              <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #e2e8f0;">
                <h2 style="color: #1e293b; font-size: 18px; font-weight: 600; margin: 0 0 16px 0;">Message</h2>
                <div style="background: #f8fafc; border-radius: 12px; padding: 16px; color: #334155; white-space: pre-wrap; line-height: 1.6;">
                  ${escapeHtml(data.message).replace(/\n/g, '<br>')}
                </div>
              </div>
            </div>

            <div style="margin-top: 24px; text-align: center; color: #94a3b8; font-size: 12px;">
              <p style="margin: 0;">Ce message a été envoyé depuis le formulaire de contact de Kaika</p>
            </div>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error("Erreur Resend:", error);
      throw error;
    }

    return { success: true, data: emailData };
  } catch (error) {
    console.error("Erreur lors de l'envoi de l'email:", error);
    throw error;
  }
}

/**
 * Envoie un email de confirmation à l'utilisateur
 */
export async function sendContactConfirmationEmail(email: string, name: string) {
  try {
    if (!process.env.RESEND_API_KEY) {
      return; // Ne pas échouer si l'API key n'est pas configurée
    }

    await getResend().emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "Merci de nous avoir contactés - Kaika",
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Confirmation de réception</title>
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
            <div style="background: linear-gradient(135deg, #a78bfa 0%, #f9a8d4 50%, #86efac 100%); border-radius: 16px; padding: 2px; margin-bottom: 24px;">
              <div style="background: white; border-radius: 14px; padding: 32px; text-align: center;">
                <div style="width: 64px; height: 64px; margin: 0 auto 16px; background: linear-gradient(135deg, #a78bfa 0%, #f9a8d4 50%, #86efac 100%); border-radius: 16px; display: flex; align-items: center; justify-content: center;">
                  <span style="font-size: 32px;">✨</span>
                </div>
                <h1 style="color: #1e293b; margin: 0 0 8px 0; font-size: 28px; font-weight: 700;">
                  Message reçu !
                </h1>
                <p style="color: #64748b; margin: 0; font-size: 16px;">Merci de nous avoir contactés</p>
              </div>
            </div>

            <div style="background: white; border-radius: 16px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <p style="color: #334155; margin: 0 0 16px 0; font-size: 16px;">
                Bonjour ${escapeHtml(name)},
              </p>
              <p style="color: #334155; margin: 0 0 16px 0; font-size: 16px;">
                Nous avons bien reçu votre message et nous vous remercions de nous avoir contactés.
              </p>
              <p style="color: #334155; margin: 0 0 16px 0; font-size: 16px;">
                Notre équipe va examiner votre demande et vous répondra dans les <strong>24 à 48 heures</strong> (jours ouvrés).
              </p>
              <p style="color: #334155; margin: 0; font-size: 16px;">
                En attendant, n'hésitez pas à continuer à explorer Kaika et à exprimer vos émotions dans votre journal.
              </p>
            </div>

            <div style="margin-top: 24px; text-align: center; color: #94a3b8; font-size: 12px;">
              <p style="margin: 0;">Kaika - Journal d'Écriture Émotionnelle</p>
              <p style="margin: 8px 0 0 0;">
                <a href="https://www.kaika.fr" style="color: #8b5cf6; text-decoration: none;">Visiter Kaika</a>
              </p>
            </div>
          </body>
        </html>
      `,
    });
  } catch (error) {
    // Ne pas échouer si l'email de confirmation ne peut pas être envoyé
    console.error("Erreur lors de l'envoi de l'email de confirmation:", error);
  }
}

/**
 * Envoie un email de notification de connexion à l'utilisateur
 */
export async function sendLoginNotificationEmail(email: string, name?: string) {
  try {
    if (!process.env.RESEND_API_KEY) {
      return; // Ne pas échouer si l'API key n'est pas configurée
    }

    const displayName = name || email.split("@")[0];
    const loginTime = new Date().toLocaleString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Paris",
    });

    await getResend().emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "🔐 Connexion détectée sur votre compte Kaika",
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Notification de connexion</title>
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
            <div style="background: linear-gradient(135deg, #a78bfa 0%, #f9a8d4 50%, #86efac 100%); border-radius: 16px; padding: 2px; margin-bottom: 24px;">
              <div style="background: white; border-radius: 14px; padding: 32px; text-align: center;">
                <div style="width: 64px; height: 64px; margin: 0 auto 16px; background: linear-gradient(135deg, #a78bfa 0%, #f9a8d4 50%, #86efac 100%); border-radius: 16px; display: flex; align-items: center; justify-content: center;">
                  <span style="font-size: 32px;">🔐</span>
                </div>
                <h1 style="color: #1e293b; margin: 0 0 8px 0; font-size: 28px; font-weight: 700;">
                  Connexion détectée
                </h1>
                <p style="color: #64748b; margin: 0; font-size: 16px;">Notification de sécurité</p>
              </div>
            </div>

            <div style="background: white; border-radius: 16px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <p style="color: #334155; margin: 0 0 16px 0; font-size: 16px;">
                Bonjour ${escapeHtml(displayName)},
              </p>
              <p style="color: #334155; margin: 0 0 16px 0; font-size: 16px;">
                Nous vous informons qu'une connexion à votre compte Kaika a été détectée.
              </p>

              <div style="background: #f8fafc; border-radius: 12px; padding: 16px; margin: 24px 0; border-left: 4px solid #8b5cf6;">
                <p style="color: #64748b; margin: 0 0 8px 0; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
                  Détails de la connexion
                </p>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 500; width: 120px;">Date et heure :</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${escapeHtml(loginTime)}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Compte :</td>
                    <td style="padding: 8px 0; color: #1e293b;">${escapeHtml(email)}</td>
                  </tr>
                </table>
              </div>

              <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 12px; padding: 16px; margin: 24px 0;">
                <p style="color: #92400e; margin: 0; font-size: 14px; line-height: 1.6;">
                  <strong>⚠️ Ce n'était pas vous ?</strong><br>
                  Si vous n'êtes pas à l'origine de cette connexion, veuillez immédiatement changer votre mot de passe et nous contacter.
                </p>
              </div>

              <p style="color: #334155; margin: 24px 0 0 0; font-size: 16px;">
                Continuez à explorer Kaika et à exprimer vos émotions dans votre journal. 💜
              </p>
            </div>

            <div style="margin-top: 24px; text-align: center; color: #94a3b8; font-size: 12px;">
              <p style="margin: 0;">Kaika - Journal d'Écriture Émotionnelle</p>
              <p style="margin: 8px 0 0 0;">
                <a href="https://www.kaika.fr" style="color: #8b5cf6; text-decoration: none;">Visiter Kaika</a>
              </p>
            </div>
          </body>
        </html>
      `,
    });
  } catch (error) {
    // Ne pas échouer si l'email de notification ne peut pas être envoyé
    console.error("Erreur lors de l'envoi de l'email de notification de connexion:", error);
  }
}

/**
 * Envoie un email de bienvenue à un nouvel utilisateur
 */
export async function sendWelcomeEmail(email: string, name?: string) {
  try {
    if (!process.env.RESEND_API_KEY) {
      return; // Ne pas échouer si l'API key n'est pas configurée
    }

    const displayName = name || email.split("@")[0];

    await getResend().emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "✨ Bienvenue sur Kaika !",
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Bienvenue sur Kaika</title>
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
            <div style="background: linear-gradient(135deg, #a78bfa 0%, #f9a8d4 50%, #86efac 100%); border-radius: 16px; padding: 2px; margin-bottom: 24px;">
              <div style="background: white; border-radius: 14px; padding: 32px; text-align: center;">
                <div style="width: 64px; height: 64px; margin: 0 auto 16px; background: linear-gradient(135deg, #a78bfa 0%, #f9a8d4 50%, #86efac 100%); border-radius: 16px; display: flex; align-items: center; justify-content: center;">
                  <span style="font-size: 32px;">✨</span>
                </div>
                <h1 style="color: #1e293b; margin: 0 0 8px 0; font-size: 28px; font-weight: 700;">
                  Bienvenue sur Kaika !
                </h1>
                <p style="color: #64748b; margin: 0; font-size: 16px;">Votre journal d'écriture émotionnelle vous attend</p>
              </div>
            </div>

            <div style="background: white; border-radius: 16px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <p style="color: #334155; margin: 0 0 16px 0; font-size: 16px;">
                Bonjour ${escapeHtml(displayName)},
              </p>
              <p style="color: #334155; margin: 0 0 16px 0; font-size: 16px;">
                Nous sommes ravis de vous accueillir sur <strong>Kaika</strong>, votre espace personnel pour exprimer vos pensées, vos émotions et vos réflexions.
              </p>

              <div style="background: linear-gradient(135deg, #f3e8ff 0%, #fce7f3 50%, #ecfdf5 100%); border-radius: 12px; padding: 20px; margin: 24px 0;">
                <h2 style="color: #1e293b; font-size: 20px; font-weight: 600; margin: 0 0 16px 0; text-align: center;">
                  🎯 Commencez votre voyage
                </h2>
                <div style="color: #334155; font-size: 15px;">
                  <p style="margin: 0 0 12px 0;">
                    <strong>📝 Créez votre première entrée</strong><br>
                    Exprimez-vous librement dans votre journal personnel
                  </p>
                  <p style="margin: 0 0 12px 0;">
                    <strong>🎭 Suivez vos émotions</strong><br>
                    Choisissez parmi 10 émotions pour enrichir vos écrits
                  </p>
                  <p style="margin: 0;">
                    <strong>💜 Explorez votre tableau de bord</strong><br>
                    Découvrez vos statistiques et vos entrées passées
                  </p>
                </div>
              </div>

              <div style="text-align: center; margin: 32px 0;">
                <a href="https://www.kaika.fr/dashboard" style="display: inline-block; background: linear-gradient(135deg, #a78bfa 0%, #f9a8d4 50%, #86efac 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(139, 92, 246, 0.3);">
                  Accéder à mon journal
                </a>
              </div>

              <div style="background: #f8fafc; border-radius: 12px; padding: 16px; margin: 24px 0;">
                <h3 style="color: #1e293b; font-size: 16px; font-weight: 600; margin: 0 0 12px 0;">
                  💡 Conseils pour bien commencer
                </h3>
                <ul style="color: #334155; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8;">
                  <li>Écrivez régulièrement, même quelques lignes suffisent</li>
                  <li>N'hésitez pas à explorer différentes émotions</li>
                  <li>Votre journal est privé et sécurisé</li>
                  <li>Revenez quand vous en ressentez le besoin</li>
                </ul>
              </div>

              <p style="color: #64748b; margin: 24px 0 0 0; font-size: 14px; text-align: center; line-height: 1.6;">
                Si vous avez des questions ou besoin d'aide, n'hésitez pas à nous contacter. Nous sommes là pour vous accompagner dans votre parcours d'écriture émotionnelle.
              </p>
            </div>

            <div style="margin-top: 24px; text-align: center; color: #94a3b8; font-size: 12px;">
              <p style="margin: 0;">Kaika - Journal d'Écriture Émotionnelle</p>
              <p style="margin: 8px 0 0 0;">
                <a href="https://www.kaika.fr" style="color: #8b5cf6; text-decoration: none;">Visiter Kaika</a>
              </p>
            </div>
          </body>
        </html>
      `,
    });
  } catch (error) {
    // Ne pas échouer si l'email de bienvenue ne peut pas être envoyé
    console.error("Erreur lors de l'envoi de l'email de bienvenue:", error);
  }
}

/**
 * Envoie un email générique
 */
export interface SendEmailData {
  to: string;
  subject: string;
  html: string;
  /** Version texte, conseillée pour la délivrabilité. */
  text?: string;
  replyTo?: string;
  /** En-têtes supplémentaires (List-Unsubscribe…). */
  headers?: Record<string, string>;
}

export async function sendEmail(data: SendEmailData) {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn("RESEND_API_KEY n'est pas configurée, email non envoyé");
      return { success: false, error: "RESEND_API_KEY non configurée" };
    }

    const { data: emailData, error } = await getResend().emails.send({
      from: FROM_EMAIL,
      to: data.to,
      subject: data.subject,
      html: data.html,
      text: data.text,
      replyTo: data.replyTo,
      headers: data.headers,
    });

    if (error) {
      console.error("Erreur Resend:", error);
      return { success: false, error: error.message };
    }

    return { success: true, data: emailData };
  } catch (error) {
    console.error("Erreur lors de l'envoi de l'email:", error);
    return { success: false, error: error instanceof Error ? error.message : "Erreur inconnue" };
  }
}

/**
 * Échappe les caractères HTML pour éviter les injections XSS
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}











