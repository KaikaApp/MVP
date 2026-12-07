import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * Feature Flags - Mode MVP
 * 
 * En mode MVP (true), les routes non-MVP sont bloquées et redirigent vers /dashboard
 * Changer en false pour activer toutes les fonctionnalités
 */
const IS_MVP_MODE = false;

// Routes bloquées en mode MVP (seront redirigées vers /dashboard)
const NON_MVP_ROUTES = [
  "/story",
  "/fables",
  "/complice",
  "/coedition",
  "/sos",
  "/emma",
  "/atelier/stickers",
  "/atelier/totems",
  "/atelier/packs",
  "/atelier/inventory",
];

// APIs bloquées en mode MVP
// (/api/sos et /api/emma n'existent plus ; /api/complice ne contient plus que
// /api/complice/sos, qui reste bloquée en mode MVP.)
const NON_MVP_API_ROUTES = [
  "/api/story",
  "/api/fables",
  "/api/complice",
  "/api/coedition",
];

/**
 * Vérifie si une route doit être bloquée en mode MVP
 */
function isRouteBlocked(pathname: string): boolean {
  if (!IS_MVP_MODE) return false;

  // Vérifier les routes pages
  for (const route of NON_MVP_ROUTES) {
    if (pathname === route || pathname.startsWith(route + "/")) {
      return true;
    }
  }

  // Vérifier les routes API
  for (const route of NON_MVP_API_ROUTES) {
    if (pathname === route || pathname.startsWith(route + "/")) {
      return true;
    }
  }

  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Vérifier si la route est bloquée en mode MVP
  if (isRouteBlocked(pathname)) {
    // Pour les API, retourner une erreur 404
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Cette fonctionnalité n'est pas disponible dans cette version." },
        { status: 404 }
      );
    }
    
    // Pour les pages, rediriger vers le dashboard
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  try {
    return await updateSession(request);
  } catch (error) {
    // Ne jamais laisser une erreur se propager - retourner une réponse valide
    console.error('CRITICAL: Unhandled middleware error:', error);
    return NextResponse.next({ request });
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files
     */
    // Exclus aussi : les pistes d'ambiance (mp3, flac), les fichiers JSON
    // publics et /.well-known/ (association d'app iOS, sans redirection ni
    // session).
    "/((?!_next/static|_next/image|favicon.ico|\\.well-known/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp3|flac|json)$).*)",
  ],
};














