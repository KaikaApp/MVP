"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, KeyRound, Loader2, Lock, Mail } from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/landing/m3/Button";
import {
  AuthErrorBanner,
  AuthHeader,
  AuthInfoBanner,
  M3TextField,
  SubmitButton,
} from "@/components/landing/site/auth/AuthKit";

const backLinkClass =
  "state-layer mx-auto flex h-10 w-fit items-center justify-center gap-2 rounded-full px-4 type-label-l text-m3-on-surface-variant hover:text-m3-on-surface";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resetPassword, updatePassword, loading } = useAuthStore();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [hasHash, setHasHash] = useState(false);
  const [isRecoverySession, setIsRecoverySession] = useState(false);

  // Vérifier si l'utilisateur arrive avec un token de réinitialisation
  // Supabase utilise des hash fragments (#) dans l'URL, pas des query params
  useEffect(() => {
    const checkResetToken = async () => {
      const supabase = createClient();
      
      // Écouter les événements d'authentification pour détecter PASSWORD_RECOVERY
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
        if (event === "PASSWORD_RECOVERY") {
          setIsRecoverySession(true);
          setIsResetting(true);
          setHasHash(false);
          // Nettoyer l'URL pour enlever le hash
          if (typeof window !== "undefined") {
            window.history.replaceState(null, "", window.location.pathname);
          }
        }
      });
      
      // Vérifier si l'URL contient un hash (Supabase utilise #access_token=...)
      if (typeof window !== "undefined" && window.location.hash) {
        setHasHash(true);
        const hash = window.location.hash.substring(1);
        const params = new URLSearchParams(hash);
        
        // Vérifier si c'est un lien de type recovery
        const hashType = params.get("type");
        const isRecoveryLink = hashType === "recovery" || params.get("access_token");
        
        if (isRecoveryLink) {
          // Marquer comme session de récupération
          setIsRecoverySession(true);
          
          // Attendre un peu pour que Supabase traite le hash
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Vérifier que l'utilisateur a une session active
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            setIsResetting(true);
            setHasHash(false);
            // Nettoyer l'URL pour enlever le hash
            window.history.replaceState(null, "", window.location.pathname);
          } else {
            // Si pas de session, essayer de forcer le traitement du hash
            // Supabase devrait automatiquement traiter le hash au chargement
            console.log("Token détecté mais pas de session, attente...");
            setTimeout(async () => {
              const { data: { session: retrySession } } = await supabase.auth.getSession();
              if (retrySession) {
                setIsResetting(true);
                setHasHash(false);
                window.history.replaceState(null, "", window.location.pathname);
              }
            }, 1000);
          }
        }
      }
      
      // Vérifier aussi les query params (pour compatibilité)
      const type = searchParams.get("type");
      const token = searchParams.get("token");
      
      if (type === "recovery" && token) {
        setIsRecoverySession(true);
        // Vérifier que l'utilisateur a une session active
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setIsResetting(true);
        }
      }
      
      // NE PAS permettre à un utilisateur normalement connecté de changer son mot de passe ici
      // Il doit utiliser la page /settings/change-password pour cela
      // On n'active le mode reset que si on a détecté un lien/token de recovery
      
      return () => {
        subscription.unsubscribe();
      };
    };

    checkResetToken();
  }, [searchParams]);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const result = await resetPassword(email);
    
    if (result.success) {
      setSuccess(true);
    } else {
      setError(result.error || "Une erreur est survenue");
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }

    const result = await updatePassword(password);
    
    if (result.success) {
      setSuccess(true);
      // Rediriger vers la page de connexion après 2 secondes
      setTimeout(() => {
        router.push("/auth/login");
      }, 2000);
    } else {
      setError(result.error || "Une erreur est survenue");
    }
  };

  if (success) {
    return (
      <div className="text-center">
        <AuthHeader
          icon={Check}
          tone="success"
          title={isResetting ? "Mot de passe modifié !" : "Email envoyé !"}
        />
        <p className="type-body-l mb-8 text-m3-on-surface-variant">
          {isResetting
            ? "Ton mot de passe a été modifié avec succès. Tu vas être redirigé vers la page de connexion."
            : "Vérifie ta boîte mail pour réinitialiser ton mot de passe."
          }
        </p>
        {!isResetting && (
          <Button href="/auth/login" variant="outlined" size="m" className="w-full">
            Retour à la connexion
          </Button>
        )}
      </div>
    );
  }

  // Formulaire de réinitialisation du mot de passe (avec token)
  if (isResetting) {
    return (
      <>
        <AuthHeader icon={KeyRound} title="Nouveau mot de passe" description="Entre ton nouveau mot de passe" />

        <form onSubmit={handleUpdatePassword} className="space-y-5">
          <AuthErrorBanner message={error} />

          <M3TextField
            id="password"
            label="Nouveau mot de passe"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={Lock}
            autoComplete="new-password"
            supportingText="Minimum 6 caractères"
            invalid={error === "Le mot de passe doit contenir au moins 6 caractères"}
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
            invalid={error === "Les mots de passe ne correspondent pas"}
            disabled={loading}
            required
          />

          <SubmitButton loading={loading} loadingLabel="Modifier le mot de passe">
            Modifier le mot de passe
          </SubmitButton>

          <Link href="/auth/login" className={backLinkClass}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Retour à la connexion
          </Link>
        </form>
      </>
    );
  }

  return (
    <>
      <AuthHeader
        icon={KeyRound}
        title="Mot de passe oublié ?"
        description="Entre ton email pour recevoir un lien de réinitialisation"
      />

      <form onSubmit={handleRequestReset} className="space-y-5">
        <AuthErrorBanner message={error} />

        {/* Message d'aide si l'utilisateur arrive depuis un lien de réinitialisation */}
        {hasHash && !isResetting && (
          <AuthInfoBanner>
            <p className="type-title-s mb-1">💡 Tu arrives depuis un lien de réinitialisation ?</p>
            <p className="type-body-s">
              Si tu as cliqué sur le lien dans ton email, le formulaire de réinitialisation devrait apparaître automatiquement.
              Si ce n&apos;est pas le cas, rafraîchis la page ou contacte le support.
            </p>
          </AuthInfoBanner>
        )}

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

        <SubmitButton loading={loading} loadingLabel="Envoyer le lien">
          Envoyer le lien
        </SubmitButton>

        <Link href="/auth/login" className={backLinkClass}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour à la connexion
        </Link>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center gap-3 py-10 text-m3-on-surface-variant">
          <Loader2 className="h-8 w-8 animate-spin text-m3-primary" aria-hidden="true" />
          <p className="type-body-m">Chargement...</p>
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
