"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Bell, 
  Mail, 
  Calendar, 
  Clock, 
  Shield, 
  LogOut,
  Loader2,
  Check,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedPage } from "@/components/app/animated-page";
import { useCompliceStore } from "@/lib/stores/complice";

export default function CompliceSettingsPage() {
  const router = useRouter();
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const duo = useCompliceStore((state) => state.duo);
  const uiState = useCompliceStore((state) => state.uiState);
  const notificationPrefs = useCompliceStore((state) => state.notificationPrefs);
  const fetchNotificationPrefs = useCompliceStore((state) => state.fetchNotificationPrefs);
  const updateNotificationPrefs = useCompliceStore((state) => state.updateNotificationPrefs);
  const leaveDuo = useCompliceStore((state) => state.leaveDuo);

  // Charger les préférences
  useEffect(() => {
    fetchNotificationPrefs();
  }, [fetchNotificationPrefs]);

  // Rediriger si pas de duo
  useEffect(() => {
    if (uiState !== "loading" && uiState === "no_duo") {
      router.replace("/complice");
    }
  }, [uiState, router]);

  const handleToggle = async (key: string, value: boolean) => {
    setIsSaving(true);
    await updateNotificationPrefs({ [key]: value });
    setIsSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLeave = async () => {
    const success = await leaveDuo();
    if (success) {
      router.replace("/complice");
    }
  };

  const prefs = notificationPrefs || {
    email_weekly_recap: true,
    email_sos: true,
    email_inactivity_reminder: false,
  };

  return (
    <AnimatedPage className="px-4 py-8 sm:px-6 lg:px-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <motion.button
          onClick={() => router.push("/complice")}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-10 h-10 rounded-full bg-white/60 border border-cream-200/50 flex items-center justify-center text-text-muted hover:text-text-secondary transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        <div className="flex-1">
          <h1 className="text-2xl font-display text-text-primary">
            Paramètres
          </h1>
          <p className="text-sm text-text-muted">
            Espace Complice
          </p>
        </div>
        
        {/* Indicateur de sauvegarde */}
        <AnimatePresence>
          {isSaving && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Loader2 className="w-5 h-5 text-dusty animate-spin" />
            </motion.div>
          )}
          {saved && !isSaving && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 text-emerald-500 text-sm"
            >
              <Check className="w-4 h-4" />
              <span>Enregistré</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Section Notifications */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-dusty" />
          <h2 className="text-lg font-medium text-text-primary">Notifications</h2>
        </div>

        <Card className="border-0 shadow-soft bg-white/80">
          <CardContent className="p-0 divide-y divide-cream-100">
            {/* Récap hebdo */}
            <label className="flex items-center justify-between p-4 cursor-pointer hover:bg-cream-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-100 to-gold-200 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-gold-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    Récap hebdomadaire
                  </p>
                  <p className="text-xs text-text-muted">
                    Reçois un email chaque dimanche
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.email_weekly_recap}
                onChange={(e) => handleToggle("email_weekly_recap", e.target.checked)}
                className="w-5 h-5 rounded-md border-cream-300 text-dusty focus:ring-dusty/30"
              />
            </label>

            {/* SOS */}
            <label className="flex items-center justify-between p-4 cursor-pointer hover:bg-cream-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-lilas-100 to-lilas-200 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-lilas-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    Notifications SOS
                  </p>
                  <p className="text-xs text-text-muted">
                    Être notifié·e si ton complice envoie un signal
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.email_sos}
                onChange={(e) => handleToggle("email_sos", e.target.checked)}
                className="w-5 h-5 rounded-md border-cream-300 text-dusty focus:ring-dusty/30"
              />
            </label>

            {/* Rappel inactivité */}
            <label className="flex items-center justify-between p-4 cursor-pointer hover:bg-cream-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-peach-100 to-peach-200 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-peach-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    Rappel doux
                  </p>
                  <p className="text-xs text-text-muted">
                    Un petit mot si tu n&apos;as pas écrit depuis 3 jours
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.email_inactivity_reminder}
                onChange={(e) => handleToggle("email_inactivity_reminder", e.target.checked)}
                className="w-5 h-5 rounded-md border-cream-300 text-dusty focus:ring-dusty/30"
              />
            </label>
          </CardContent>
        </Card>
      </motion.div>

      {/* Section Confidentialité */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-dusty" />
          <h2 className="text-lg font-medium text-text-primary">Confidentialité</h2>
        </div>

        <Card className="border-0 shadow-soft bg-white/80">
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary mb-2">
                  Tes écrits sont protégés
                </p>
                <ul className="text-xs text-text-muted space-y-1.5">
                  <li className="flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-emerald-400" />
                    Chiffrement de bout en bout
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-emerald-400" />
                    Aucun accès possible par ton complice
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-emerald-400" />
                    Seules les statistiques sont partagées
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-emerald-400" />
                    Tu peux exporter ou supprimer tes données
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Section Duo */}
      {duo && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <LogOut className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-medium text-text-primary">Duo</h2>
          </div>

          <Card className="border-0 shadow-soft bg-white/80">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    Quitter le duo
                  </p>
                  <p className="text-xs text-text-muted">
                    Tes écrits seront conservés mais l&apos;espace partagé sera dissous
                  </p>
                </div>
                <button
                  onClick={() => setShowLeaveConfirm(true)}
                  className="px-4 py-2 rounded-full border border-red-200 text-red-500 text-sm font-medium hover:bg-red-50 transition-colors"
                >
                  Quitter
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Modal de confirmation */}
      <AnimatePresence>
        {showLeaveConfirm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLeaveConfirm(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 mx-auto max-w-sm bg-white rounded-2xl shadow-premium p-6 z-50"
            >
              <h3 className="text-lg font-display text-text-primary mb-2">
                Quitter le duo ?
              </h3>
              <p className="text-sm text-text-muted mb-6">
                Cette action est irréversible. Ton complice sera notifié·e et
                l&apos;espace partagé sera dissous. Tes écrits personnels resteront
                accessibles.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLeaveConfirm(false)}
                  className="flex-1 px-4 py-2.5 rounded-full border border-cream-300 text-text-secondary"
                >
                  Annuler
                </button>
                <button
                  onClick={handleLeave}
                  className="flex-1 px-4 py-2.5 rounded-full bg-red-500 text-white"
                >
                  Quitter
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </AnimatedPage>
  );
}

