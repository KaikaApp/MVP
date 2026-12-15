import { createClient } from "@supabase/supabase-js";
import { escapeHtml } from "@/lib/email/layout";
import { emailLinkSecret, verifyUnsubscribe } from "@/lib/email/unsubscribe";

/**
 * Désabonnement sans connexion, par lien signé (voir lib/email/unsubscribe).
 *
 * - GET : page de confirmation avec un bouton. Rien n'est coupé, car les
 *   antivirus de messagerie ouvrent les liens des mails tout seuls.
 * - POST : coupe l'envoi. C'est aussi ce qu'appellent Gmail et Yahoo pour
 *   le désabonnement en un clic (List-Unsubscribe-Post, RFC 8058).
 */

const LISTS: Record<string, { label: string; column: string }> = {
  "complice-weekly": { label: "le récap Complice du dimanche", column: "email_weekly_recap" },
};

function page(title: string, body: string, status = 200) {
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${escapeHtml(title)} · Kaika</title>
<style>
body{margin:0;background:#fcfaf6;color:#3d3028;font:17px/1.6 Arial,Helvetica,sans-serif}
main{max-width:520px;margin:12vh auto 0;padding:32px 24px;background:#fffefb;border:1px solid #efe7da;border-radius:16px}
h1{font:normal 32px/1.15 Georgia,serif;margin:0 0 14px}
button,a.b{display:block;width:100%;margin-top:20px;padding:15px;border:0;border-radius:10px;background:#553c43;color:#fff;font:bold 16px Arial,sans-serif;text-align:center;text-decoration:none;cursor:pointer}
a{color:#553c43}
@media(max-width:560px){main{margin:16px;border-radius:12px}}
</style></head><body><main>${body}</main></body></html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function readParams(url: URL) {
  return {
    list: url.searchParams.get("l") ?? "",
    userId: url.searchParams.get("u") ?? "",
    signature: url.searchParams.get("s") ?? "",
  };
}

function invalidLink() {
  return page(
    "Lien invalide",
    `<h1>Ce lien ne fonctionne pas.</h1>
<p>Il est peut-être incomplet. Tu peux gérer tes e-mails depuis les réglages de Complice.</p>
<a class="b" href="/complice/settings">Ouvrir mes réglages</a>`,
    400
  );
}

function isValid(list: string, userId: string, signature: string) {
  try {
    return Boolean(LISTS[list]) && verifyUnsubscribe(list, userId, signature, emailLinkSecret());
  } catch (error) {
    console.error("[Unsubscribe] Secret manquant:", error);
    return false;
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const { list, userId, signature } = readParams(url);
  if (!isValid(list, userId, signature)) return invalidLink();

  const action = `${url.pathname}${url.search}`;
  return page(
    "Se désabonner",
    `<h1>Ne plus recevoir ${escapeHtml(LISTS[list].label)} ?</h1>
<p>Tu pourras le réactiver à tout moment dans les réglages de Complice.</p>
<form method="post" action="${escapeHtml(action)}"><button type="submit">Me désabonner</button></form>`
  );
}

export async function POST(request: Request) {
  const { list, userId, signature } = readParams(new URL(request.url));
  if (!isValid(list, userId, signature)) return invalidLink();

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SERVICE_ROLE_KEY || "",
    { auth: { persistSession: false } }
  );
  const { error } = await supabaseAdmin
    .from("complice_notification_preferences")
    .upsert(
      { user_id: userId, [LISTS[list].column]: false, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
  if (error) {
    console.error("[Unsubscribe] Échec:", error);
    return page(
      "Erreur",
      `<h1>Ça n’a pas marché.</h1><p>Réessaie dans un instant, ou coupe ce mail depuis les réglages de Complice.</p>
<a class="b" href="/complice/settings">Ouvrir mes réglages</a>`,
      500
    );
  }

  return page(
    "Désabonnement confirmé",
    `<h1>C’est fait.</h1>
<p>Tu ne recevras plus ${escapeHtml(LISTS[list].label)}. Tu peux le réactiver dans les réglages de Complice.</p>
<a class="b" href="/complice">Retour à Kaika</a>`
  );
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
