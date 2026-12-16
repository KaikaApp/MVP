"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/auth-error-fr";
import { Button } from "@/components/landing/m3/Button";
import { AuthErrorBanner, AuthHeader, AuthInfoBanner, M3TextField, SubmitButton } from "./AuthKit";

const COOLDOWN_SECONDS = 60;
// Longueur réglée dans Supabase (Email OTP length, 8 aujourd'hui), comme sur mobile.
const CODE_PATTERN = /^\d{6,8}$/;

/**
 * Confirmation d'adresse par le code du mail ({{ .Token }} du modèle
 * « Confirm signup »), comme `verify_email_page.dart` sur mobile.
 * Le lien du mail reste valable (/auth/confirm) : le code évite de dépendre
 * d'un lien expiré ou déjà ouvert.
 */
export function EmailCodeForm({
  email,
  resendOnOpen = false,
  onBack,
  redirectTo = "/dashboard",
}: {
  email: string;
  /** Venu de la connexion : l'ancien code a pu expirer, on en renvoie un. */
  resendOnOpen?: boolean;
  onBack?: () => void;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const resentOnOpen = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const resend = useCallback(async () => {
    if (resending || cooldown > 0 || !email) return;
    setResending(true);
    setError("");
    setInfo("");
    const { error: resendError } = await createClient().auth.resend({ type: "signup", email });
    setResending(false);
    if (resendError) {
      setError(translateAuthError(resendError));
      return;
    }
    setInfo(`Nouveau code envoyé à ${email}.`);
    setCooldown(COOLDOWN_SECONDS);
  }, [cooldown, email, resending]);

  useEffect(() => {
    if (resendOnOpen && !resentOnOpen.current) {
      resentOnOpen.current = true;
      void resend();
    }
  }, [resend, resendOnOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = code.replace(/\s/g, "");
    setError("");
    setInfo("");
    if (!token) {
      setError("Saisis le code reçu par e-mail.");
      return;
    }
    if (!CODE_PATTERN.test(token)) {
      setError("Saisis le code en entier, tel qu'il apparaît dans le mail.");
      return;
    }
    setVerifying(true);
    const { error: verifyError } = await createClient().auth.verifyOtp({ type: "email", email, token });
    if (verifyError) {
      setVerifying(false);
      setError(translateAuthError(verifyError));
      return;
    }
    router.push(redirectTo);
    router.refresh();
  };

  return (
    <>
      <AuthHeader
        icon={MailCheck}
        title="Confirme ton adresse"
        description={
          <>
            On t&apos;a envoyé un code à <strong>{email}</strong>. Saisis-le ici, ou clique sur le bouton du mail.
          </>
        }
      />

      <AuthErrorBanner message={error} />
      {info && (
        <AuthInfoBanner>
          <p className="type-body-m">{info}</p>
        </AuthInfoBanner>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <M3TextField
          id="email-code"
          label="Code reçu par e-mail"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/[^\d\s]/g, "").slice(0, 10))}
          icon={KeyRound}
          inputMode="numeric"
          autoComplete="one-time-code"
          supportingText="Le code est valable 1 heure."
          invalid={!!error}
          disabled={verifying}
          autoFocus
        />

        <SubmitButton loading={verifying} loadingLabel="Vérification...">
          Confirmer mon adresse
        </SubmitButton>

        <div className="flex flex-col gap-3">
          <Button
            variant="outlined"
            size="m"
            className="w-full"
            onClick={() => void resend()}
            disabled={verifying || resending || cooldown > 0}
          >
            {cooldown > 0 ? `Renvoyer le code (${cooldown} s)` : resending ? "Envoi..." : "Renvoyer le code"}
          </Button>
          {onBack ? (
            <Button variant="outlined" size="m" className="w-full" onClick={onBack}>
              Retour à la connexion
            </Button>
          ) : (
            <Button href="/auth/login" variant="outlined" size="m" className="w-full">
              Retour à la connexion
            </Button>
          )}
        </div>
      </form>
    </>
  );
}
