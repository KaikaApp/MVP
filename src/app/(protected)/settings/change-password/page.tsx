"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { Label } from "@/components/m3/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/m3/ui/card";
import { AnimatedPage } from "@/components/app/animated-page";
import { IconButton, PageHeader, ShapeBadge, enterUp, spatialFast } from "@/components/m3";
import { Check, Lock, Eye, EyeOff, KeyRound } from "lucide-react";
import { translateAuthError } from "@/lib/auth-error-fr";
import { useAuthStore } from "@/lib/stores/auth";
import { hasPasswordLogin } from "@/lib/supabase/password-login";

export default function ChangePasswordPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  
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
      <AnimatedPage className="mx-auto w-full max-w-md">
        <motion.div {...enterUp(0.05)}>
          <Card>
            <CardContent className="py-10 text-center" role="status">
              <motion.div
                className="mx-auto mb-5 flex h-20 w-20 items-center justify-center"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={spatialFast}
              >
                <ShapeBadge shape="cookie9" tone="success" className="h-20 w-20">
                  <Check className="h-9 w-9" aria-hidden="true" />
                </ShapeBadge>
              </motion.div>
              <h2 className="mb-2 type-headline-s text-m3-on-surface">
                Mot de passe modifié !
              </h2>
              <p className="type-body-l text-m3-on-surface-variant">
                Ton mot de passe a été modifié avec succès. Tu vas être redirigé vers les paramètres.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatedPage>
    );
  }

  // Compte Google seul : pas de mot de passe Kaika à changer (comme sur mobile).
  if (user && !hasPasswordLogin(user)) {
    return (
      <AnimatedPage className="mx-auto w-full max-w-md">
        <motion.div {...enterUp(0.05)}>
          <Card>
            <CardContent className="py-10 text-center">
              <h2 className="mb-2 type-headline-s text-m3-on-surface">Pas de mot de passe</h2>
              <p className="mb-6 type-body-l text-m3-on-surface-variant">
                Tu te connectes avec Google : ton compte Kaika n&apos;a pas de mot de passe à changer.
              </p>
              <Button asChild variant="outline">
                <Link href="/settings">Retour aux paramètres</Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatedPage>
    );
  }

  const fields = [
    {
      id: "currentPassword",
      label: "Mot de passe actuel",
      value: currentPassword,
      set: setCurrentPassword,
      shown: showCurrentPassword,
      toggle: () => setShowCurrentPassword(!showCurrentPassword),
      autoComplete: "current-password",
    },
    {
      id: "newPassword",
      label: "Nouveau mot de passe",
      value: newPassword,
      set: setNewPassword,
      shown: showNewPassword,
      toggle: () => setShowNewPassword(!showNewPassword),
      autoComplete: "new-password",
      help: "Minimum 6 caractères",
    },
    {
      id: "confirmPassword",
      label: "Confirmer le nouveau mot de passe",
      value: confirmPassword,
      set: setConfirmPassword,
      shown: showConfirmPassword,
      toggle: () => setShowConfirmPassword(!showConfirmPassword),
      autoComplete: "new-password",
    },
  ];

  return (
    <AnimatedPage className="mx-auto w-full max-w-md">
      <PageHeader
        backHref="/settings"
        backLabel="Retour aux paramètres"
        title="Mot de passe"
        className="mb-6"
      />

      <motion.div {...enterUp(0.12)}>
        <Card>
          <CardHeader className="items-center pb-2 text-center">
            <motion.div initial="rest" animate="rest" whileHover="hover" className="mb-2">
              <ShapeBadge shape="clover4" tone="success" className="h-14 w-14">
                <KeyRound className="h-6 w-6" aria-hidden="true" />
              </ShapeBadge>
            </motion.div>
            <CardTitle className="type-headline-s">Changer mon mot de passe</CardTitle>
            <CardDescription>
              Entre ton mot de passe actuel et ton nouveau mot de passe
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleChangePassword}>
            <CardContent className="space-y-5 pt-4">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-[20px] bg-m3-error-container px-4 py-3 type-body-m text-m3-on-error-container"
                  role="alert"
                >
                  {error}
                </motion.div>
              )}

              {fields.map((f) => (
                <div key={f.id} className="space-y-2">
                  <Label htmlFor={f.id}>{f.label}</Label>
                  <div className="relative">
                    <Input
                      id={f.id}
                      type={f.shown ? "text" : "password"}
                      placeholder="••••••••"
                      value={f.value}
                      onChange={(e) => f.set(e.target.value)}
                      icon={<Lock className="h-[18px] w-[18px]" aria-hidden="true" />}
                      autoComplete={f.autoComplete}
                      aria-describedby={f.help ? `${f.id}-help` : undefined}
                      className="pr-14"
                      required
                    />
                    <div className="absolute inset-y-0 right-2 flex items-center">
                      <IconButton
                        label={f.shown ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                        aria-pressed={f.shown}
                        onClick={f.toggle}
                      >
                        {f.shown ? <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" /> : <Eye className="h-[18px] w-[18px]" aria-hidden="true" />}
                      </IconButton>
                    </div>
                  </div>
                  {f.help && (
                    <p id={`${f.id}-help`} className="px-4 type-body-s text-m3-on-surface-variant">
                      {f.help}
                    </p>
                  )}
                </div>
              ))}
            </CardContent>

            <CardFooter className="flex flex-col gap-3">
              <Button
                type="submit"
                variant="default"
                size="lg"
                className="w-full"
                loading={loading}
              >
                Modifier le mot de passe
              </Button>

              <Button asChild variant="ghost" className="w-full">
                <Link href="/settings">Retour aux paramètres</Link>
              </Button>
            </CardFooter>
          </form>
        </Card>
      </motion.div>

      {/* Lien vers la réinitialisation si l'utilisateur a oublié son mot de passe actuel */}
      <motion.div className="mt-6 text-center" {...enterUp(0.2, 12)}>
        <p className="type-body-m text-m3-on-surface-variant">
          Tu as oublié ton mot de passe actuel ?{" "}
          <Link
            href="/auth/reset-password"
            className="rounded-sm font-medium text-m3-primary underline-offset-4 hover:underline"
          >
            Réinitialise-le par email
          </Link>
        </p>
      </motion.div>
    </AnimatedPage>
  );
}
