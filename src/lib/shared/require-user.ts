/**
 * Garde des routes API : exige une session Supabase valide (cookies).
 * Renvoie l'utilisateur, ou une réponse 401 prête à être retournée.
 */
import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function requireUser(): Promise<{ user: User; response?: never } | { user?: never; response: NextResponse }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      return { response: NextResponse.json({ error: "Authentification requise" }, { status: 401 }) };
    }
    return { user };
  } catch {
    return { response: NextResponse.json({ error: "Authentification requise" }, { status: 401 }) };
  }
}
