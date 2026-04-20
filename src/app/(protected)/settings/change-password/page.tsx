"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedPage } from "@/components/app/animated-page";
import { ArrowLeft, Check, Lock, Eye, EyeOff } from "lucide-react";
import { translateAuthError } from "@/lib/auth-error-fr";

export default function ChangePasswordPage() {
  const router = useRouter();
  
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Validations
    if (newPassword !== confirmPassword) {
      setError("Les nouveaux mots de passe ne correspondent pas");
      setLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setError("Le nouveau mot de passe doit contenir au moins 6 caractères");
      setLoading(false);
      return;
    }

    if (currentPassword === newPassword) {
      setError("Le nouveau mot de passe doit être différent de l'ancien");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      
      // Récupérer l'email de l'utilisateur connecté
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user?.email) {
        setError("Impossible de récupérer les informations utilisateur");
        setLoading(false);
        return;
      }

      // Vérifier l'ancien mot de passe en tentant une connexion
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        setError("Le mot de passe actuel est incorrect");
        setLoading(false);
        return;
      }

      // Mettre à jour le mot de passe
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(translateAuthError(updateError));
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
      
      // Rediriger vers les paramètres après 2 secondes
      setTimeout(() => {
        router.push("/settings");
      }, 2000);
    } catch (err) {
      console.error("Erreur lors du changement de mot de passe:", err);
      setError("Une erreur inattendue est survenue");
      setLoading(false);
    }
  };

  if (success) {
    return (
      <AnimatedPage className="w-full max-w-md mx-auto">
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
              Mot de passe modifié !
            </h2>
            <p className="text-kaika-slate-500 mb-6">
              Ton mot de passe a été modifié avec succès. Tu vas être redirigé vers les paramètres.
            </p>
          </CardContent>
        </Card>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage className="w-full max-w-md mx-auto">
      <Card className="shadow-premium border-white/30">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl">Changer mon mot de passe</CardTitle>
          <CardDescription>
            Entre ton mot de passe actuel et ton nouveau mot de passe
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleChangePassword}>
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
              <Label htmlFor="currentPassword">Mot de passe actuel</Label>
              <div className="relative">
                <Input
                  id="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-kaika-slate-400 hover:text-kaika-slate-600"
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">Nouveau mot de passe</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-kaika-slate-400 hover:text-kaika-slate-600"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-kaika-slate-400">
                Minimum 6 caractères
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-kaika-slate-400 hover:text-kaika-slate-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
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
              href="/settings"
              className="flex items-center justify-center gap-2 text-sm text-kaika-slate-500 hover:text-kaika-slate-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour aux paramètres
            </Link>
          </CardFooter>
        </form>
      </Card>

      {/* Lien vers la réinitialisation si l'utilisateur a oublié son mot de passe actuel */}
      <div className="mt-6 text-center">
        <p className="text-sm text-kaika-slate-500">
          Tu as oublié ton mot de passe actuel ?{" "}
          <Link 
            href="/auth/reset-password" 
            className="text-kaika-lavender-600 hover:text-kaika-lavender-700 font-medium"
          >
            Réinitialise-le par email
          </Link>
        </p>
      </div>
    </AnimatedPage>
  );
}
