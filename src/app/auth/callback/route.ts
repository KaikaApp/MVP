import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

/**
 * Origine vers laquelle rediriger après le callback OAuth.
 * - En dev : l'origine de la requête (http://localhost:3000).
 * - En prod derrière un proxy (Vercel, nginx) : l'hôte public via x-forwarded-host,
 *   pour ne jamais renvoyer vers un hôte interne.
 */
function getRedirectOrigin(request: Request, requestUrl: URL): string {
  if (process.env.NODE_ENV === 'development') {
    return requestUrl.origin
  }
  const forwardedHost = request.headers.get('x-forwarded-host')
  if (forwardedHost) {
    const forwardedProto = request.headers.get('x-forwarded-proto') ?? 'https'
    return `${forwardedProto}://${forwardedHost}`
  }
  return requestUrl.origin
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const origin = getRedirectOrigin(request, requestUrl)
  const code = requestUrl.searchParams.get('code')
  const errorParam = requestUrl.searchParams.get('error')
  const errorDescription = requestUrl.searchParams.get('error_description')

  const loginError = () =>
    NextResponse.redirect(`${origin}/auth/login?error=auth_callback_error`, { status: 302 })

  // Si Supabase retourne une erreur dans l'URL
  if (errorParam) {
    console.error('Erreur OAuth depuis Supabase:', errorParam, errorDescription)
    return loginError()
  }

  if (code) {
    try {
      const supabase = await createClient()
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)

      if (error) {
        console.error("Erreur lors de l'échange du code OAuth:", error)
        return loginError()
      }

      if (data?.user) {
        // Succès : rediriger vers le dashboard, sur le même hôte que celui qui a reçu les cookies de session
        return NextResponse.redirect(`${origin}/dashboard`, { status: 302 })
      }

      console.error("OAuth échoué - Pas d'utilisateur dans la réponse")
      return loginError()
    } catch (err) {
      console.error("Exception lors de l'échange du code OAuth:", err)
      return loginError()
    }
  }

  // Pas de code : rediriger vers la page de login avec une erreur
  console.error("OAuth Callback - Pas de code dans l'URL")
  return loginError()
}
