import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getRedirectOrigin } from "@/lib/supabase/redirect-origin";
import { createClient } from "@/lib/supabase/server";

/**
 * Lien des mails d'authentification (confirmation d'adresse, et plus tard
 * les autres modèles) : {{ .SiteURL }}/auth/confirm?token_hash=…&type=email
 *
 * Contrairement à /auth/callback (échange de code PKCE), la vérification ne
 * dépend pas du navigateur où la personne s'est inscrite : le lien marche
 * aussi ouvert sur un autre appareil, ou depuis l'app mobile.
 */

const TYPES: EmailOtpType[] = ["signup", "email", "invite", "magiclink", "recovery", "email_change"];

/** Seulement un chemin interne : jamais de redirection vers un autre site. */
function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/dashboard";
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(url.searchParams.get("next"));
  const origin = getRedirectOrigin(request, url);

  if (tokenHash && type && TYPES.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, origin), { status: 303 });
    console.warn("[auth/confirm] Vérification refusée:", error.code ?? error.message);
  }

  return NextResponse.redirect(new URL("/auth/login?error=confirm_link_invalid", origin), { status: 303 });
}

export const dynamic = "force-dynamic";
