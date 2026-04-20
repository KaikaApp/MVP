"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuthStore } from "@/lib/stores/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedPage } from "@/components/app/animated-page";
import { OAuthButtons, OAuthDivider } from "@/components/app/oauth-buttons";
import { Mail, Lock, ArrowLeft } from "lucide-react";
import { useNavigationLoading } from "@/contexts/navigation-loading-context";
import { KaikaLogo } from "@/components/app/kaika-logo";
import { AUTH_URL_ERROR_MESSAGES } from "@/lib/auth-error-fr";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";
  
  const { signIn, loading } = useAuthStore();
  const { startLoading } = useNavigationLoading();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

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
    } else {
      setError(result.error || "Une erreur est survenue");
    }
  };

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
          <CardTitle className="text-2xl">Bon retour !</CardTitle>
          <CardDescription>
            Connecte-toi pour accéder à ton journal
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Mot de passe</Label>
                <Link
                  href="/auth/reset-password"
                  className="text-xs text-lilas-500 hover:text-lilas-400 transition-colors"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
              {loading ? "Connexion..." : "Se connecter"}
            </button>

            <p className="text-sm text-text-muted text-center">
              Pas encore de compte ?{" "}
              <Link
                href="/auth/register"
                className="text-lilas-500 hover:text-lilas-400 font-medium transition-colors"
              >
                Créer un compte
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </AnimatedPage>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <AnimatedPage className="w-full max-w-md">
        <Card className="shadow-premium border-white/30">
          <CardContent className="pt-8 pb-8 text-center">
            <div className="animate-pulse">Chargement...</div>
          </CardContent>
        </Card>
      </AnimatedPage>
    }>
      <LoginForm />
    </Suspense>
  );
}

