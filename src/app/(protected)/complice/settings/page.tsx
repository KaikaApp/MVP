"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Mail, Calendar, Clock, Shield, LogOut, Loader2, Check, Settings } from "lucide-react";
import { AnimatedPage } from "@/components/app/animated-page";
import { Button } from "@/components/m3/ui/button";
import { PageHeader, ShapeBadge, enterUp, spatialFast, effectsDefault, type ShapeTone, type ShapeName } from "@/components/m3";
import { M3Switch, SectionTitle, ConfirmDialog } from "@/components/complice/complice-ui";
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
    <AnimatedPage className="mx-auto max-w-2xl">
      <PageHeader
        onBack={() => router.push("/complice")}
        backLabel="Retour à Complice"
        icon={<Settings className="h-6 w-6" aria-hidden="true" />}
        shape="cookie6"
        tone="secondary"
        title="Paramètres"
        subtitle="Espace Complice"
        actions={
          <div className="flex h-10 min-w-[7rem] items-center justify-end" aria-live="polite">
            {/* Indicateur de sauvegarde */}
            <AnimatePresence mode="wait">
              {isSaving && (
                <motion.div
                  key="saving"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={effectsDefault}
                  className="flex items-center gap-1.5 type-label-l text-m3-on-surface-variant"
                >
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span className="sr-only">Enregistrement…</span>
                </motion.div>
              )}
              {saved && !isSaving && (
                <motion.div
                  key="saved"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ scale: spatialFast, opacity: effectsDefault }}
                  className="flex h-8 items-center gap-1.5 rounded-full bg-m3-success-container px-3 type-label-l text-m3-on-success-container"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Enregistré</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        }
      />

      {/* Section Notifications */}
      <motion.section {...enterUp(0.08)} className="mb-8" aria-labelledby="complice-notif-title">
        <SectionTitle id="complice-notif-title" icon={<Bell className="h-5 w-5" aria-hidden="true" />}>
          Notifications
        </SectionTitle>

        <div className="flex flex-col gap-0.5">
          <PrefRow
            id="pref-weekly"
            icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
            tone="tertiary"
            shape="cookie6"
            title="Récap hebdomadaire"
            description="Reçois un email chaque dimanche"
            checked={prefs.email_weekly_recap}
            onChange={(e) => handleToggle("email_weekly_recap", e.target.checked)}
          />
          <PrefRow
            id="pref-sos"
            icon={<Mail className="h-5 w-5" aria-hidden="true" />}
            tone="secondary"
            shape="clover4"
            title="Notifications SOS"
            description="Être notifié·e si ton complice envoie un signal"
            checked={prefs.email_sos}
            onChange={(e) => handleToggle("email_sos", e.target.checked)}
          />
          <PrefRow
            id="pref-reminder"
            icon={<Clock className="h-5 w-5" aria-hidden="true" />}
            tone="primary"
            shape="cookie9"
            title="Rappel doux"
            description="Un petit mot si tu n'as pas écrit depuis 3 jours"
            checked={prefs.email_inactivity_reminder}
            onChange={(e) => handleToggle("email_inactivity_reminder", e.target.checked)}
          />
        </div>
      </motion.section>

      {/* Section Confidentialité */}
      <motion.section {...enterUp(0.14)} className="mb-8" aria-labelledby="complice-privacy-title">
        <SectionTitle id="complice-privacy-title" icon={<Shield className="h-5 w-5" aria-hidden="true" />}>
          Confidentialité
        </SectionTitle>

        <div className="rounded-[28px] bg-m3-success-container/50 p-5 text-m3-on-surface sm:p-6">
          <div className="flex items-start gap-4">
            <ShapeBadge shape="cookie9" tone="success" className="h-12 w-12">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </ShapeBadge>
            <div>
              <p className="mb-3 type-title-m text-m3-on-surface">
                Tes écrits sont protégés
              </p>
              <ul className="space-y-2 type-body-m text-m3-on-surface-variant">
                {[
                  "Chiffrement de bout en bout",
                  "Aucun accès possible par ton complice",
                  "Seules les statistiques sont partagées",
                  "Tu peux exporter ou supprimer tes données",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-m3-success" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Section Duo */}
      {duo && (
        <motion.section {...enterUp(0.2)} aria-labelledby="complice-duo-title">
          <SectionTitle id="complice-duo-title" icon={<LogOut className="h-5 w-5 text-m3-error" aria-hidden="true" />}>
            Duo
          </SectionTitle>

          <div className="flex flex-col gap-4 rounded-[28px] bg-m3-surface-container-low p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="type-title-m text-m3-on-surface">
                Quitter le duo
              </p>
              <p className="mt-0.5 type-body-m text-m3-on-surface-variant">
                Tes écrits seront conservés mais l&apos;espace partagé sera dissous
              </p>
            </div>
            <Button
              variant="outline"
              className="h-12 shrink-0 border-m3-error text-m3-error"
              onClick={() => setShowLeaveConfirm(true)}
            >
              <LogOut aria-hidden="true" />
              Quitter
            </Button>
          </div>
        </motion.section>
      )}

      {/* Modal de confirmation */}
      <ConfirmDialog
        open={showLeaveConfirm}
        onDismiss={() => setShowLeaveConfirm(false)}
        title="Quitter le duo ?"
        description="Cette action est irréversible. Ton complice sera notifié·e et l'espace partagé sera dissous. Tes écrits personnels resteront accessibles."
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => setShowLeaveConfirm(false)}>
            Annuler
          </Button>
          <Button variant="destructive" onClick={handleLeave}>
            Quitter
          </Button>
        </div>
      </ConfirmDialog>
    </AnimatedPage>
  );
}

/* Ligne de préférence : liste segmentée M3 + interrupteur */
function PrefRow({
  id,
  icon,
  tone,
  shape,
  title,
  description,
  checked,
  onChange,
}: {
  id: string;
  icon: React.ReactNode;
  tone: ShapeTone;
  shape: ShapeName;
  title: string;
  description: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <motion.label
      className="m3-segment state-layer flex min-h-[72px] cursor-pointer items-center gap-4 bg-m3-surface-container-low px-4 py-3 sm:px-5"
      initial="rest"
      animate="rest"
      whileHover="hover"
    >
      <ShapeBadge shape={shape} tone={tone} className="h-10 w-10">
        {icon}
      </ShapeBadge>
      <span className="min-w-0 flex-1">
        <span id={`${id}-title`} className="block type-title-s text-m3-on-surface">
          {title}
        </span>
        <span id={`${id}-desc`} className="block type-body-s text-m3-on-surface-variant">
          {description}
        </span>
      </span>
      <M3Switch
        checked={checked}
        onChange={onChange}
        labelledBy={`${id}-title`}
        describedBy={`${id}-desc`}
      />
    </motion.label>
  );
}
