import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // Vérifier que les variables d'environnement sont présentes
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("Missing Supabase environment variables");
    return supabaseResponse;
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
    return supabaseResponse;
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

  // Routes protégées : toutes les pages qui supposent une session. La
  // correspondance se fait par segment (`/u` protège `/u/…`, pas `/updates`).
  const protectedRoutes = [
    "/dashboard",
    "/notes",
    "/journal",
    "/daily",
    "/binders",
    "/story",
    "/ideas",
    "/fables",
    "/complice",
    "/coedition",
    "/sos",
    "/emma",
    "/kaidex",
    "/atelier",
    "/recap",
    "/album",
    "/mot-du-jour",
    "/kaika-plus",
    "/u",
    "/admin",
    "/settings",
  ];
  const authRoutes = ["/auth/login", "/auth/register"];
  const pathname = request.nextUrl.pathname;

  const matches = (route: string) => pathname === route || pathname.startsWith(`${route}/`);
  const isProtectedRoute = protectedRoutes.some(matches);
  const isAuthRoute = authRoutes.some(matches);

  // Redirect to login if accessing protected route without auth
  if (!user && isProtectedRoute) {
    const redirectUrl = new URL('/auth/login', request.nextUrl.origin);
    redirectUrl.searchParams.set("redirect", pathname + request.nextUrl.search);
    return NextResponse.redirect(redirectUrl);
  }

  // Redirect to dashboard if accessing auth routes while logged in
  if (user && isAuthRoute) {
    const redirectUrl = new URL('/dashboard', request.nextUrl.origin);
    return NextResponse.redirect(redirectUrl);
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  return supabaseResponse;
}
