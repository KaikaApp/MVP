import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// #region agent log
const debugLog = (location: string, message: string, data: Record<string, unknown>, hypothesisId: string) => {
  fetch('http://127.0.0.1:7244/ingest/0732d9b3-f95e-4664-b66e-39d12ae05d37',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location,message,data,timestamp:Date.now(),sessionId:'debug-session',hypothesisId})}).catch(()=>{});
};
// #endregion

export async function middleware(request: NextRequest) {
  // #region agent log
  debugLog('middleware.ts:main-entry', 'Main middleware called', { url: request.url }, 'H6');
  // #endregion
  
  try {
    const response = await updateSession(request);
    // #region agent log
    debugLog('middleware.ts:main-success', 'Middleware completed successfully', { status: response.status }, 'H6');
    // #endregion
    return response;
  } catch (error) {
    // #region agent log
    debugLog('middleware.ts:main-error', 'CRITICAL: Unhandled error in middleware', { error: error instanceof Error ? error.message : String(error), stack: error instanceof Error ? error.stack : undefined }, 'H6');
    // #endregion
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
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};














