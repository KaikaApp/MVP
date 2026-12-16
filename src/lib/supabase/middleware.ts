import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { KAIKA_PLUS_OFFERED } from "@/lib/shared/premium-status";

// La correspondance se fait par segment (`/u` protège `/u/…`, pas `/updates`).
const protectedRoutes = [
  "/dashboard", "/notes", "/journal", "/daily", "/binders", "/story",
  "/ideas", "/fables", "/complice", "/coedition", "/sos", "/emma",
  "/kaidex", "/atelier", "/recap", "/album", "/mot-du-jour", "/kaika-plus",
  "/u", "/admin", "/settings",
];
const authRoutes = ["/auth/login", "/auth/register"];

export async function updateSession(request: NextRequest) {
  const { pathname, search, origin } = request.nextUrl;
  const matches = (route: string) => pathname === route || pathname.startsWith(`${route}/`);
  const isProtectedRoute = protectedRoutes.some(matches);

  // Kaika+ pas encore en vente : sa page n'existe pas (comme sur le mobile).
  if (!KAIKA_PLUS_OFFERED && matches("/kaika-plus")) {
    return NextResponse.redirect(new URL("/dashboard", origin));
  }

  let supabaseResponse = NextResponse.next({
    request,
  });
  const configurationUnavailable = () => isProtectedRoute
    ? new NextResponse("Service d’authentification indisponible.", { status: 503 })
    : supabaseResponse;

  // Vérifier que les variables d'environnement sont présentes
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("Missing Supabase environment variables");
    return configurationUnavailable();
  }

  let supabase;
  try {
    supabase = createServerClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            supabaseResponse = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );
  } catch (error) {
    console.error("Failed to create Supabase client:", error);
    return configurationUnavailable();
  }

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  let user = null;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      console.warn("Auth getUser error:", error.message);
    } else {
      user = data.user;
    }
  } catch (error) {
    // En cas d'erreur réseau ou autre, on considère l'utilisateur comme non connecté
    console.error("Auth error in middleware:", error instanceof Error ? error.message : error);
  }

  // Redirect to login if accessing protected route without auth
  if (!user && isProtectedRoute) {
    const redirectUrl = new URL('/auth/login', origin);
    redirectUrl.searchParams.set("redirect", pathname + search);
    return NextResponse.redirect(redirectUrl);
  }

  // Redirect to dashboard if accessing auth routes while logged in
  if (user && authRoutes.some(matches)) {
    const redirectUrl = new URL('/dashboard', origin);
    return NextResponse.redirect(redirectUrl);
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  return supabaseResponse;
}
