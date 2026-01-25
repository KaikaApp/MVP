"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuthStore } from "@/lib/stores/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedPage } from "@/components/app/animated-page";
import { OAuthButtons, OAuthDivider } from "@/components/app/oauth-buttons";
import { Mail, Lock, Check, ArrowLeft, User } from "lucide-react";
import { KaikaLogo } from "@/components/app/kaika-logo";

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
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }

    if (!firstName.trim()) {
      setError("Le prénom est requis");
      return;
    }

    if (!lastName.trim()) {
      setError("Le nom est requis");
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
    
    return (
      <AnimatedPage className="w-full max-w-md">
        <Card className="shadow-premium border-white/30">
          <CardContent className="pt-8 pb-8 text-center">
            <motion.div
              className="mx-auto w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center mb-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Check className="w-8 h-8 text-dusty" />
            </motion.div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Inscription réussie !
            </h2>
            {(hasSession || (user && user.email_confirmed_at)) ? (
              <>
                <p className="text-text-muted mb-6">
                  Redirection vers ton tableau de bord dans <span className="font-semibold text-lilas-500">{countdown}</span> seconde{countdown > 1 ? "s" : ""}...
                </p>
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => router.push("/dashboard")}
                    className="w-full h-12 px-8 rounded-xl font-medium text-base text-white shadow-rose transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98]"
                    style={{ background: "linear-gradient(135deg, #c9a3ab 0%, #b38b94 50%, #a584d6 100%)" }}
                  >
                    Aller au tableau de bord maintenant
                  </button>
                  <Link href="/auth/login">
                    <Button variant="outline" className="w-full">
                      Retour à la connexion
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="text-text-muted mb-6">
                  Vérifie ta boîte mail pour confirmer ton compte.
                </p>
                <div className="flex flex-col gap-3">
                  <Link href="/auth/login">
                    <button
                      type="button"
                      className="w-full h-12 px-8 rounded-xl font-medium text-base text-white shadow-rose transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98]"
                      style={{ background: "linear-gradient(135deg, #c9a3ab 0%, #b38b94 50%, #a584d6 100%)" }}
                    >
                      Se connecter
                    </button>
                  </Link>
                  <Link href="/">
                    <Button variant="outline" className="w-full">
                      Retour à l&apos;accueil
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage className="w-full max-w-md">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-secondary transition-colors mb-4 group"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        Retour à l&apos;accueil
      </Link>
      <Card className="shadow-premium border-white/30">
        <CardHeader className="text-center pb-2">
          <motion.div
            className="mx-auto w-14 h-14 mb-4"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
          >
            <KaikaLogo size={56} className="rounded-2xl shadow-rose" priority />
          </motion.div>
          <CardTitle className="text-2xl">Bienvenue sur Kaika</CardTitle>
          <CardDescription>
            Crée ton compte pour commencer ton journal
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4 pt-2">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm"
            >
              {error}
            </motion.div>
          )}

          {/* Boutons OAuth */}
          <OAuthButtons onError={setError} />

          <OAuthDivider />
        </CardContent>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-0">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="firstName" className="text-sm font-medium leading-none text-text-secondary">
                  Prénom
                </label>
                <Input
                  id="firstName"
                  type="text"
                  placeholder="Ton prénom"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  icon={<User className="w-4 h-4" />}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="lastName" className="text-sm font-medium leading-none text-text-secondary">
                  Nom
                </label>
                <Input
                  id="lastName"
                  type="text"
                  placeholder="Ton nom"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  icon={<User className="w-4 h-4" />}
                  required
                />
              </div>
            </div>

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

            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock className="w-4 h-4" />}
                required
              />
              <p className="text-xs text-text-muted">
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
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 px-8 rounded-xl font-medium text-base text-white shadow-rose transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #c9a3ab 0%, #b38b94 50%, #a584d6 100%)" }}
            >
              {loading ? "Création..." : "Créer mon compte"}
            </button>

            <p className="text-sm text-text-muted text-center">
              Déjà un compte ?{" "}
              <Link
                href="/auth/login"
                className="text-lilas-500 hover:text-lilas-400 font-medium transition-colors"
              >
                Se connecter
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </AnimatedPage>
  );
}

