/**
 * Traduit les messages d'erreur renvoyés par Supabase Auth (souvent en anglais)
 * vers le français pour l'affichage utilisateur.
 */

const GENERIC =
  "Une erreur est survenue. Réessaie dans un instant ou contacte le support si le problème persiste.";

/** Erreurs passées en query string (ex. /auth/login?error=...) */
export const AUTH_URL_ERROR_MESSAGES: Record<string, string> = {
  auth_callback_error:
    "La connexion par lien a échoué. Réessaie ou connecte-toi avec ton email et ton mot de passe.",
  confirm_link_invalid:
    "Ce lien de confirmation a expiré ou a déjà servi. Connecte-toi : si ton adresse n'est pas encore confirmée, on t'enverra un nouveau code.",
};

const BY_CODE: Record<string, string> = {
  invalid_credentials: "Email ou mot de passe incorrect.",
  email_not_confirmed:
    "Tu dois confirmer ton adresse email avant de te connecter. Saisis le code reçu par mail.",
  user_already_exists: "Un compte existe déjà avec cette adresse email.",
  user_not_found: "Aucun compte trouvé avec cette adresse email.",
  weak_password: "Le mot de passe est trop faible. Choisis un mot de passe plus solide.",
  same_password: "Le nouveau mot de passe doit être différent de l'ancien.",
  session_not_found: "Ta session a expiré. Connecte-toi à nouveau.",
  refresh_token_not_found: "Ta session a expiré. Connecte-toi à nouveau.",
  otp_expired: "Le lien ou le code a expiré. Demande-en un nouveau.",
  flow_state_not_found: "Le lien de connexion n'est plus valide. Réessaie.",
  signup_disabled: "Les inscriptions sont momentanément désactivées.",
};

const BY_MESSAGE_EXACT = new Map<string, string>([
  ["invalid login credentials", "Email ou mot de passe incorrect."],
  ["invalid email or password", "Email ou mot de passe incorrect."],
  ["email not confirmed", "Tu dois confirmer ton adresse email avant de te connecter."],
  ["user already registered", "Un compte existe déjà avec cette adresse email."],
  ["user already exists", "Un compte existe déjà avec cette adresse email."],
  ["email address already registered", "Un compte existe déjà avec cette adresse email."],
  ["signup disabled", "Les inscriptions sont momentanément désactivées."],
  ["signups not allowed", "Les inscriptions ne sont pas autorisées pour le moment."],
  ["invalid email", "L'adresse email n'est pas valide."],
  ["unable to validate email address: invalid format", "L'adresse email n'est pas valide."],
  ["password should be at least 6 characters", "Le mot de passe doit contenir au moins 6 caractères."],
  ["password is known to be weak and easy to guess, please choose a different one.", "Ce mot de passe est trop courant ou trop simple. Choisis-en un autre."],
  ["new password should be different from the old password.", "Le nouveau mot de passe doit être différent de l'ancien."],
  ["token has expired or is invalid", "Le lien ou le code a expiré ou n'est plus valide."],
  ["email link is invalid or has expired", "Le lien dans l'email a expiré ou n'est plus valide."],
  ["invalid refresh token", "Ta session a expiré. Connecte-toi à nouveau."],
  ["jwt expired", "Ta session a expiré. Connecte-toi à nouveau."],
  ["forbidden", "Accès refusé."],
  ["network request failed", "Problème de connexion réseau. Vérifie ta connexion internet."],
  ["failed to fetch", "Problème de connexion réseau. Vérifie ta connexion internet."],
]);

function translateByMessagePattern(raw: string): string | null {
  const lower = raw.trim().toLowerCase();

  const pwdMin = lower.match(/password should be at least (\d+) characters/);
  if (pwdMin) {
    return `Le mot de passe doit contenir au moins ${pwdMin[1]} caractères.`;
  }

  if (
    lower.includes("only request this once every") ||
    lower.includes("rate limit") ||
    lower.includes("too many requests")
  ) {
    return "Trop de tentatives. Patiente quelques instants avant de réessayer.";
  }

  if (lower.includes("email rate limit")) {
    return "Trop d'emails envoyés. Patiente avant de redemander un lien.";
  }

  if (lower.includes("invalid grant") || lower.includes("access_denied")) {
    return "Connexion annulée ou refusée. Réessaie.";
  }

  return null;
}

type AuthLikeError = {
  message?: string;
  code?: string;
};

function normalizeMessage(msg: string): string {
  return msg.trim().toLowerCase();
}

/**
 * Traduit une erreur Supabase Auth (ou une chaîne brute) en français.
 */
export function translateAuthError(
  error: AuthLikeError | Error | string | null | undefined
): string {
  if (error == null) return GENERIC;

  if (typeof error === "string") {
    const key = normalizeMessage(error);
    if (BY_MESSAGE_EXACT.has(key)) return BY_MESSAGE_EXACT.get(key)!;
    const pattern = translateByMessagePattern(error);
    if (pattern) return pattern;
    return GENERIC;
  }

  const code =
    "code" in error && typeof (error as AuthLikeError).code === "string"
      ? (error as AuthLikeError).code!.toLowerCase().replace(/ /g, "_")
      : undefined;

  if (code && BY_CODE[code]) {
    return BY_CODE[code];
  }

  const message =
    "message" in error && typeof error.message === "string" ? error.message : "";

  if (!message) return GENERIC;

  const key = normalizeMessage(message);
  if (BY_MESSAGE_EXACT.has(key)) return BY_MESSAGE_EXACT.get(key)!;

  const pattern = translateByMessagePattern(message);
  if (pattern) return pattern;

  // Messages déjà en français (ex. messages applicatifs) : les conserver
  if (/[àâäéèêëïîôùûüçœæ]/i.test(message)) {
    return message;
  }

  return GENERIC;
}
