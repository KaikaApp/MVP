/**
 * Origine vers laquelle rediriger après un retour d'authentification.
 * - En dev : l'origine de la requête (http://localhost:3000).
 * - En prod derrière un proxy (Vercel, nginx) : l'hôte public via x-forwarded-host,
 *   pour ne jamais renvoyer vers un hôte interne.
 */
export function getRedirectOrigin(request: Request, requestUrl: URL): string {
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
