"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Lock, Mail, User } from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth";
import { Button } from "@/components/landing/m3/Button";
import {
  AuthDivider,
  AuthErrorBanner,
  AuthHeader,
  M3OAuthButtons,
  M3TextField,
  SubmitButton,
  authLinkClass,
} from "@/components/landing/site/auth/AuthKit";

// Messages de validation locale → champ à signaler (présentation uniquement).
const PASSWORD_MISMATCH = "Les mots de passe ne correspondent pas";
const PASSWORD_TOO_SHORT = "Le mot de passe doit contenir au moins 6 caractères";
const FIRST_NAME_REQUIRED = "Le prénom est requis";
const LAST_NAME_REQUIRED = "Le nom est requis";

export default function RegisterPage() {
  const router = useRouter();
  const { signUp, loading, user } = useAuthStore();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [hasSession, setHasSession] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError(PASSWORD_MISMATCH);
      return;
    }

    if (password.length < 6) {
      setError(PASSWORD_TOO_SHORT);
      return;
    }

    if (!firstName.trim()) {
      setError(FIRST_NAME_REQUIRED);
      return;
    }

    if (!lastName.trim()) {
      setError(LAST_NAME_REQUIRED);
      return;
    }

    const result = await signUp(email, password, firstName.trim(), lastName.trim());

    if (result.success) {
      setSuccess(true);
      setHasSession(result.hasSession || false);
    } else {
      setError(result.error || "Une erreur est survenue");
    }
  };

  // Redirection automatique vers le dashboard si l'utilisateur est connecté
  useEffect(() => {
    if (success) {
      // Vérifier si l'utilisateur a une session active
      // Soit via hasSession de la réponse, soit via user dans le store
      const isLoggedIn = hasSession || (user && user.email_confirmed_at);

      if (isLoggedIn) {
        // Démarrer le compte à rebours
        const timer = setInterval(() => {
          setCountdown((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
      }
    }
  }, [success, hasSession, user]);

  // Redirection quand le countdown atteint 0
  useEffect(() => {
    if (countdown <= 0 && success && (hasSession || (user && user.email_confirmed_at))) {
      router.push("/dashboard");
    }
  }, [countdown, success, hasSession, user, router]);

  if (success) {
    // Utiliser hasSession pour déterminer si l'utilisateur est connecté
    // hasSession est défini à partir de la réponse de signUp
    const isLoggedIn = hasSession || (user && user.email_confirmed_at);

    return (
      <div className="text-center">
        <AuthHeader icon={Check} tone="success" title="Inscription réussie !" />
        {isLoggedIn ? (
          <>
            <p className="type-body-l mb-8 text-m3-on-surface-variant">
              Redirection vers ton tableau de bord dans{" "}
              <motion.span
                key={countdown}
                className="inline-block font-semibold text-m3-primary"
                initial={{ scale: 1.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                {countdown}
              </motion.span>{" "}
              seconde{countdown > 1 ? "s" : ""}...
            </p>
            <div className="flex flex-col gap-3">
              <Button onClick={() => router.push("/dashboard")} size="m" className="w-full">
                Aller au tableau de bord maintenant
              </Button>
              <Button href="/auth/login" variant="outlined" size="m" className="w-full">
                Retour à la connexion
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="type-body-l mb-8 text-m3-on-surface-variant">
              Vérifie ta boîte mail pour confirmer ton compte.
            </p>
            <div className="flex flex-col gap-3">
              <Button href="/auth/login" size="m" className="w-full">
                Se connecter
              </Button>
              <Button href="/" variant="outlined" size="m" className="w-full">
                Retour à l&apos;accueil
              </Button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <AuthHeader title="Bienvenue sur Kaika" description="Crée ton compte pour commencer ton journal" />

      <AuthErrorBanner message={error} />

      {/* Boutons OAuth */}
      <M3OAuthButtons onError={setError} />

      <AuthDivider />

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <M3TextField
            id="firstName"
            label="Prénom"
            type="text"
            placeholder="Ton prénom"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            icon={User}
            autoComplete="given-name"
            invalid={error === FIRST_NAME_REQUIRED}
            disabled={loading}
            required
          />
          <M3TextField
            id="lastName"
            label="Nom"
            type="text"
            placeholder="Ton nom"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            icon={User}
            autoComplete="family-name"
            invalid={error === LAST_NAME_REQUIRED}
            disabled={loading}
            required
          />
        </div>

        <M3TextField
          id="email"
          label="Email"
          type="email"
          placeholder="ton@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={Mail}
          autoComplete="email"
          disabled={loading}
          required
        />

        <M3TextField
          id="password"
          label="Mot de passe"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          icon={Lock}
          autoComplete="new-password"
          supportingText="Minimum 6 caractères"
          invalid={error === PASSWORD_TOO_SHORT}
          disabled={loading}
          required
        />

        <M3TextField
          id="confirmPassword"
          label="Confirmer le mot de passe"
          type="password"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          icon={Lock}
          autoComplete="new-password"
          invalid={error === PASSWORD_MISMATCH}
          disabled={loading}
          required
        />

        <SubmitButton loading={loading} loadingLabel="Création...">
          Créer mon compte
        </SubmitButton>

        <p className="text-center type-body-m text-m3-on-surface-variant">
          Déjà un compte ?{" "}
          <Link href="/auth/login" className={authLinkClass}>
            Se connecter
          </Link>
        </p>
      </form>
    </>
  );
}
