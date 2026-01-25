import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// URL de production en dur
const PRODUCTION_URL = 'https://kaika.fr'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const errorParam = requestUrl.searchParams.get('error')
  const errorDescription = requestUrl.searchParams.get('error_description')

  // Logger pour le débogage
  console.log('OAuth Callback - URL complète:', requestUrl.toString())
  console.log('OAuth Callback - Host:', requestUrl.host)
  console.log('OAuth Callback - Code:', code ? 'présent' : 'absent')
  console.log('OAuth Callback - Error param:', errorParam)
  console.log('OAuth Callback - Error description:', errorDescription)

  // Si Supabase retourne une erreur dans l'URL
  if (errorParam) {
    console.error('Erreur OAuth depuis Supabase:', errorParam, errorDescription)
    // Forcer la redirection vers l'URL de production
    return NextResponse.redirect(`${PRODUCTION_URL}/auth/login?error=auth_callback_error`, { status: 302 })
  }

  if (code) {
    try {
      const supabase = await createClient()
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      
      if (error) {
        console.error('Erreur lors de l\'échange du code OAuth:', error)
        return NextResponse.redirect(`${PRODUCTION_URL}/auth/login?error=auth_callback_error`, { status: 302 })
      }

      if (data?.user) {
        console.log('OAuth réussi - Utilisateur:', data.user.email)
        // Succès : rediriger vers le dashboard
        return NextResponse.redirect(`${PRODUCTION_URL}/dashboard`, { status: 302 })
      } else {
        console.error('OAuth échoué - Pas d\'utilisateur dans la réponse')
        return NextResponse.redirect(`${PRODUCTION_URL}/auth/login?error=auth_callback_error`, { status: 302 })
      }
    } catch (err) {
      console.error('Exception lors de l\'échange du code OAuth:', err)
      return NextResponse.redirect(`${PRODUCTION_URL}/auth/login?error=auth_callback_error`, { status: 302 })
    }
  }

  // Pas de code : rediriger vers la page de login avec une erreur
  console.error('OAuth Callback - Pas de code dans l\'URL')
  return NextResponse.redirect(`${PRODUCTION_URL}/auth/login?error=auth_callback_error`, { status: 302 })
}











