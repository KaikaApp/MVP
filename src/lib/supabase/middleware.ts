import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// #region agent log
const debugLog = (location: string, message: string, data: Record<string, unknown>, hypothesisId: string) => {
  fetch('http://127.0.0.1:7244/ingest/0732d9b3-f95e-4664-b66e-39d12ae05d37',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location,message,data,timestamp:Date.now(),sessionId:'debug-session',hypothesisId})}).catch(()=>{});
};
// #endregion

export async function updateSession(request: NextRequest) {
  // #region agent log
  debugLog('middleware.ts:entry', 'updateSession called', { pathname: request.nextUrl.pathname, origin: request.nextUrl.origin }, 'H1');
  // #endregion

  let supabaseResponse = NextResponse.next({
    request,
  });

  // Vérifier que les variables d'environnement sont présentes
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  // #region agent log
  debugLog('middleware.ts:env-check', 'Environment variables check', { hasUrl: !!supabaseUrl, hasKey: !!supabaseAnonKey, urlPrefix: supabaseUrl?.substring(0, 30) }, 'H1');
  // #endregion

  if (!supabaseUrl || !supabaseAnonKey) {
    // #region agent log
    debugLog('middleware.ts:env-missing', 'Missing env vars - returning early', {}, 'H1');
    // #endregion
    console.error("Missing Supabase environment variables");
    return supabaseResponse;
  }

  let supabase;
  try {
    // #region agent log
    debugLog('middleware.ts:create-client-start', 'Creating Supabase client', {}, 'H2');
    // #endregion
    supabase = createServerClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        cookies: {
          getAll() {
            // #region agent log
            debugLog('middleware.ts:cookies-getAll', 'getAll called', { cookieCount: request.cookies.getAll().length }, 'H3');
            // #endregion
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            // #region agent log
            debugLog('middleware.ts:cookies-setAll', 'setAll called', { count: cookiesToSet.length }, 'H3');
            // #endregion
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
    // #region agent log
    debugLog('middleware.ts:create-client-success', 'Supabase client created', {}, 'H2');
    // #endregion
  } catch (error) {
    // #region agent log
    debugLog('middleware.ts:create-client-error', 'Failed to create client', { error: error instanceof Error ? error.message : String(error) }, 'H2');
    // #endregion
    console.error("Failed to create Supabase client:", error);
    return supabaseResponse;
  }

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  let user = null;
  try {
    // #region agent log
    debugLog('middleware.ts:getUser-start', 'Calling getUser', {}, 'H4');
    // #endregion
    const { data, error } = await supabase.auth.getUser();
    // #region agent log
    debugLog('middleware.ts:getUser-result', 'getUser completed', { hasUser: !!data?.user, hasError: !!error, errorMsg: error?.message }, 'H4');
    // #endregion
    if (error) {
      // Log l'erreur mais continue - l'utilisateur sera considéré comme non connecté
      console.warn("Auth getUser error:", error.message);
    } else {
      user = data.user;
    }
  } catch (error) {
    // #region agent log
    debugLog('middleware.ts:getUser-exception', 'getUser threw exception', { error: error instanceof Error ? error.message : String(error) }, 'H4');
    // #endregion
    // En cas d'erreur réseau ou autre, on considère l'utilisateur comme non connecté
    // Ne pas propager l'erreur pour éviter MIDDLEWARE_INVOCATION_FAILED
    console.error("Auth error in middleware:", error instanceof Error ? error.message : error);
  }

  // Protected routes - Toutes les pages nécessitant une authentification
  const protectedRoutes = [
    "/dashboard",
    "/journal",
    "/daily",
    "/binders",
    "/fables/new",
    "/fables/mine",
    "/fables/saved",
    "/story",
    "/complice",
    "/settings",
  ];
  const authRoutes = ["/auth/login", "/auth/register"];
  const pathname = request.nextUrl.pathname;

  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  // #region agent log
  debugLog('middleware.ts:route-check', 'Route analysis', { pathname, isProtectedRoute, isAuthRoute, hasUser: !!user }, 'H5');
  // #endregion

  // Redirect to login if accessing protected route without auth
  if (!user && isProtectedRoute) {
    // #region agent log
    debugLog('middleware.ts:redirect-login', 'Redirecting to login', { pathname }, 'H5');
    // #endregion
    // Utiliser l'origin de la requête pour respecter l'environnement (dev/prod)
    const redirectUrl = new URL('/auth/login', request.nextUrl.origin);
    redirectUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  // Redirect to dashboard if accessing auth routes while logged in
  if (user && isAuthRoute) {
    // #region agent log
    debugLog('middleware.ts:redirect-dashboard', 'Redirecting to dashboard', {}, 'H5');
    // #endregion
    // Utiliser l'origin de la requête pour respecter l'environnement (dev/prod)
    const redirectUrl = new URL('/dashboard', request.nextUrl.origin);
    return NextResponse.redirect(redirectUrl);
  }

  // #region agent log
  debugLog('middleware.ts:exit', 'Returning supabaseResponse', {}, 'H5');
  // #endregion

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  return supabaseResponse;
}
