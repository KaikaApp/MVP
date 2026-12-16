"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Lock, Mail } from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth";
import { useNavigationLoading } from "@/contexts/navigation-loading-context";
import { AUTH_URL_ERROR_MESSAGES } from "@/lib/auth-error-fr";
import {
  AuthDivider,
  AuthErrorBanner,
  AuthHeader,
  M3OAuthButtons,
  M3TextField,
  SubmitButton,
  authLinkClass,
} from "@/components/landing/site/auth/AuthKit";
import { EmailCodeForm } from "@/components/landing/site/auth/EmailCodeForm";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Seulement un chemin interne : pas de redirection ouverte vers un autre site.
  const requested = searchParams.get("redirect") ?? "";
  const redirect = requested.startsWith("/") && !requested.startsWith("//") && !requested.startsWith("/\\") ? requested : "/dashboard";

  const { signIn, loading } = useAuthStore();
  const { startLoading } = useNavigationLoading();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  // Adresse pas encore confirmée : saisie du code, avec un nouveau code envoyé.
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("error");
    if (code && AUTH_URL_ERROR_MESSAGES[code]) {
      setError(AUTH_URL_ERROR_MESSAGES[code]);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const result = await signIn(email, password);

    if (result.success) {
      startLoading();
      router.push(redirect);
      router.refresh();
    } else if (result.code === "email_not_confirmed") {
      setConfirmEmail(email.trim());
    } else {
      setError(result.error || "Une erreur est survenue");
    }
  };

  if (confirmEmail) {
    return (
      <EmailCodeForm
        email={confirmEmail}
        resendOnOpen
        redirectTo={redirect}
        onBack={() => setConfirmEmail(null)}
      />
    );
  }

  return (
    <>
      <AuthHeader title="Bon retour !" description="Connecte-toi pour accéder à ton journal" />

      <AuthErrorBanner message={error} />

      {/* Boutons OAuth */}
      <M3OAuthButtons onError={setError} />

      <AuthDivider />

      <form onSubmit={handleSubmit} className="space-y-5">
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

        <div>
          <M3TextField
            id="password"
            label="Mot de passe"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={Lock}
            autoComplete="current-password"
            disabled={loading}
            required
          />
          <div className="mt-2 flex justify-end">
            <Link href="/auth/reset-password" className={`type-label-l ${authLinkClass}`}>
              Mot de passe oublié ?
            </Link>
          </div>
        </div>

        <SubmitButton loading={loading} loadingLabel="Connexion...">
          Se connecter
        </SubmitButton>

        <p className="text-center type-body-m text-m3-on-surface-variant">
          Pas encore de compte ?{" "}
          <Link href="/auth/register" className={authLinkClass}>
            Créer un compte
          </Link>
        </p>
      </form>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center gap-3 py-10 text-m3-on-surface-variant">
          <Loader2 className="h-8 w-8 animate-spin text-m3-primary" aria-hidden="true" />
          <p className="type-body-m">Chargement...</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
