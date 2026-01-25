"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuthStore } from "@/lib/stores/auth";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedPage } from "@/components/app/animated-page";
import { Mail, ArrowLeft, Check, Lock } from "lucide-react";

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
      <AnimatedPage className="w-full max-w-md">
        <Card className="shadow-premium border-white/30">
          <CardContent className="pt-8 pb-8 text-center">
            <motion.div
              className="mx-auto w-16 h-16 rounded-full bg-kaika-mint-100 flex items-center justify-center mb-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Check className="w-8 h-8 text-kaika-mint-600" />
            </motion.div>
            <h2 className="text-xl font-semibold text-kaika-slate-800 mb-2">
              {isResetting ? "Mot de passe modifié !" : "Email envoyé !"}
            </h2>
            <p className="text-kaika-slate-500 mb-6">
              {isResetting 
                ? "Ton mot de passe a été modifié avec succès. Tu vas être redirigé vers la page de connexion."
                : "Vérifie ta boîte mail pour réinitialiser ton mot de passe."
              }
            </p>
            {!isResetting && (
              <Link href="/auth/login">
                <Button variant="outline" className="w-full">
                  Retour à la connexion
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </AnimatedPage>
    );
  }

  // Formulaire de réinitialisation du mot de passe (avec token)
  if (isResetting) {
    return (
      <AnimatedPage className="w-full max-w-md">
        <Card className="shadow-premium border-white/30">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl">Nouveau mot de passe</CardTitle>
            <CardDescription>
              Entre ton nouveau mot de passe
            </CardDescription>
          </CardHeader>
          
          <form onSubmit={handleUpdatePassword}>
            <CardContent className="space-y-4">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm"
                >
                  {error}
                </motion.div>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">Nouveau mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  required
                />
                <p className="text-xs text-kaika-slate-400">
                  Minimum 6 caractères
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  required
                />
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4">
              <Button
                type="submit"
                variant="default"
                size="lg"
                className="w-full"
                loading={loading}
              >
                Modifier le mot de passe
              </Button>

              <Link
                href="/auth/login"
                className="flex items-center justify-center gap-2 text-sm text-kaika-slate-500 hover:text-kaika-slate-700 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Retour à la connexion
              </Link>
            </CardFooter>
          </form>
        </Card>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage className="w-full max-w-md">
      <Card className="shadow-premium border-white/30">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl">Mot de passe oublié ?</CardTitle>
          <CardDescription>
            Entre ton email pour recevoir un lien de réinitialisation
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleRequestReset}>
          <CardContent className="space-y-4">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm"
              >
                {error}
              </motion.div>
            )}

            {/* Message d'aide si l'utilisateur arrive depuis un lien de réinitialisation */}
            {hasHash && !isResetting && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-kaika-lavender-50 border border-kaika-lavender-200 text-kaika-lavender-700 px-4 py-3 rounded-xl text-sm"
              >
                <p className="font-semibold mb-1">💡 Tu arrives depuis un lien de réinitialisation ?</p>
                <p className="text-xs">
                  Si tu as cliqué sur le lien dans ton email, le formulaire de réinitialisation devrait apparaître automatiquement. 
                  Si ce n'est pas le cas, rafraîchis la page ou contacte le support.
                </p>
              </motion.div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="ton@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
                required
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <Button
              type="submit"
              variant="default"
              size="lg"
              className="w-full"
              loading={loading}
            >
              Envoyer le lien
            </Button>

            <Link
              href="/auth/login"
              className="flex items-center justify-center gap-2 text-sm text-kaika-slate-500 hover:text-kaika-slate-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour à la connexion
            </Link>
          </CardFooter>
        </form>
      </Card>
    </AnimatedPage>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <AnimatedPage className="w-full max-w-md">
        <Card className="shadow-premium border-white/30">
          <CardContent className="pt-8 pb-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-kaika-lavender-500 mx-auto"></div>
            <p className="mt-4 text-kaika-slate-500">Chargement...</p>
          </CardContent>
        </Card>
      </AnimatedPage>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
}

