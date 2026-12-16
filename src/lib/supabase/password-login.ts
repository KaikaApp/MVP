import type { User } from "@supabase/supabase-js";

/**
 * Le compte a-t-il un mot de passe Kaika ? Faux pour un compte créé avec
 * Google seulement : changer le mot de passe y échouerait.
 * Même règle que `AuthService.hasPasswordLogin` sur mobile.
 */
export function hasPasswordLogin(user: User | null | undefined): boolean {
  if (!user) return false;
  const providers = user.app_metadata?.providers;
  if (Array.isArray(providers) && providers.includes("email")) return true;
  if (user.app_metadata?.provider === "email") return true;
  return user.identities?.some((identity) => identity.provider === "email") ?? false;
}
