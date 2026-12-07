"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/lib/stores/auth";
import { createClient } from "@/lib/supabase/client";
import { AnimatedPage } from "@/components/app/animated-page";
import { Button } from "@/components/m3/ui/button";
import { Input } from "@/components/m3/ui/input";
import { Label } from "@/components/m3/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/m3/ui/dialog";
import {
  PageHeader,
  ShapeBadge,
  enterUp,
  spatialDefault,
  spatialFast,
  effectsDefault,
  useM3Theme,
  type ShapeName,
  type ShapeTone,
  type ThemePref,
} from "@/components/m3";
import {
  Settings,
  User,
  Camera,
  Mail,
  Lock,
  CreditCard,
  Bell,
  Palette,
  Shield,
  Trash2,
  Check,
  Loader2,
  Crown,
  Gift,
  Zap,
  ExternalLink,
  ChevronRight,
  UserCircle,
  Sliders,
  AlertTriangle,
  Phone,
  MapPin,
  Building,
  KeyRound,
  Users,
  Download,
  FileText,
  FileJson,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import Link from "next/link";
import type { User as AuthUser } from "@supabase/supabase-js";
import { CommunitySettings } from "@/components/moderation";
import {
  EMPTY_PROFILE,
  fetchProfile,
  profileFromMetadata,
  saveProfile,
  type ProfileData,
} from "@/lib/profile/profile";
import { uploadAvatar, useAvatarUrl } from "@/lib/profile/avatar";
import { fetchUserSettings, patchUserSettings } from "@/lib/profile/user-settings";
import { downloadPortableExport, exportNotesPdf, exportNotesTxt, fetchAllNotesFull } from "@/lib/notes/export";
// MVP: Autocomplete Google désactivé - à réactiver quand les APIs seront configurées
// import { AddressAutocomplete, type AddressComponents } from "@/components/ui/address-autocomplete";

// Types
interface Plan {
  id: string;
  name: string;
  price: string;
  period: string;
  features: string[];
  icon: React.ReactNode;
  popular?: boolean;
  current?: boolean;
}

// MVP: "subscription" retiré - l'app est gratuite
type SettingsSection = "profile" | "security" | "notifications" | "appearance" | "community" | "privacy" | "danger";

/** Rappel d'écriture quotidien, synchronisé avec le mobile (`user_settings`). */
interface ReminderPrefs {
  enabled: boolean;
  hour: number;
  minute: number;
}

/** Valeurs par défaut du mobile (notification_providers.dart : désactivé, 20 h 00). */
const DEFAULT_REMINDER: ReminderPrefs = { enabled: false, hour: 20, minute: 0 };

// Configuration
const PLANS: Plan[] = [
  {
    id: "free",
    name: "Gratuit",
    price: "0€",
    period: "/mois",
    icon: <Gift className="w-5 h-5" />,
    features: [
      "5 entrées par mois",
      "2 classeurs",
      "Journal quotidien",
      "Thème clair",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "9€",
    period: "/mois",
    icon: <Zap className="w-5 h-5" />,
    popular: true,
    features: [
      "Entrées illimitées",
      "Classeurs illimités",
      "Journal quotidien",
      "Tous les thèmes",
      "Export PDF",
      "Support prioritaire",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: "19€",
    period: "/mois",
    icon: <Crown className="w-5 h-5" />,
    features: [
      "Tout de Pro",
      "Intelligence artificielle",
      "Analyses avancées",
      "Rappels personnalisés",
      "API access",
      "Support dédié",
    ],
  },
];

interface SectionGroup {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  sections: SectionConfig[];
}

interface SectionConfig {
  id: SettingsSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const SECTION_GROUPS: SectionGroup[] = [
  {
    id: "account",
    title: "Compte",
    icon: UserCircle,
    description: "Gère ton profil et ta sécurité",
    sections: [
      { id: "profile", label: "Profil", icon: User, color: "lavender" },
      { id: "security", label: "Sécurité", icon: Lock, color: "mint" },
      // MVP: Abonnement masqué - l'app est gratuite
      // { id: "subscription", label: "Abonnement", icon: CreditCard, color: "peach" },
    ],
  },
  {
    id: "preferences",
    title: "Préférences",
    icon: Sliders,
    description: "Personnalise ton expérience",
    sections: [
      { id: "notifications", label: "Notifications", icon: Bell, color: "lavender" },
      { id: "appearance", label: "Apparence", icon: Palette, color: "peach" },
      { id: "community", label: "Communauté", icon: Users, color: "mint" },
      { id: "privacy", label: "Confidentialité", icon: Shield, color: "slate" },
    ],
  },
  {
    id: "other",
    title: "Autre",
    icon: AlertTriangle,
    description: "Actions avancées",
    sections: [
      { id: "danger", label: "Zone de danger", icon: Trash2, color: "red" },
    ],
  },
];

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  const [activeSection, setActiveSection] = useState<SettingsSection>("profile");

  // États du formulaire profil (table `profiles`, métadonnées en secours)
  const [profile, setProfile] = useState<ProfileData>(() => (user ? profileFromMetadata(user) : EMPTY_PROFILE));
  const [email, setEmail] = useState(user?.email || "");
  const setProfileField = (key: keyof ProfileData, value: string) =>
    setProfile((current) => ({ ...current, [key]: value }));
  // MVP: Abonnement masqué - l'app est gratuite
  // const [currentPlan, setCurrentPlan] = useState("free");
  
  // États de sauvegarde
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedProfile, setSavedProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  
  // États des dialogues
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  // MVP: Abonnement masqué - l'app est gratuite
  // const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  // const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  
  // États des mots de passe
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Préférences
  const [notifications, setNotifications] = useState(true);
  const [reminder, setReminder] = useState<ReminderPrefs>(DEFAULT_REMINDER);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const userId = user?.id;

  // Synchroniser les données utilisateur avec les champs du formulaire :
  // métadonnées tout de suite (OAuth compris), puis la ligne `profiles`.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setProfile(profileFromMetadata(user));
    setEmail(user.email || "");

    const metadata = user.user_metadata || {};
    setNotifications(metadata.notifications_push ?? true);
    setWeeklyDigest(metadata.weekly_digest ?? false);

    fetchProfile(createClient(), user)
      .then((loaded) => {
        if (!cancelled) setProfile(loaded);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Rappel quotidien : réglage synchronisé avec le mobile (`user_settings`).
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchUserSettings(createClient(), userId)
      .then((settings) => {
        if (cancelled) return;
        const legacy = useAuthStore.getState().user?.user_metadata?.daily_reminder;
        setReminder({
          enabled: settings?.notif_reminders_enabled ?? (typeof legacy === "boolean" ? legacy : DEFAULT_REMINDER.enabled),
          hour: settings?.notif_reminder_hour ?? DEFAULT_REMINDER.hour,
          minute: settings?.notif_reminder_minute ?? DEFAULT_REMINDER.minute,
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Sauvegarder les préférences de notifications (propres au web : métadonnées)
  const saveNotificationPrefs = async (key: string, value: boolean) => {
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        data: { [key]: value },
      });
      if (error) {
        toast.error("Erreur lors de la sauvegarde");
        return;
      }
      toast.success("Préférence mise à jour");
      // Recharger les données utilisateur
      const { data: { user: updatedUser } } = await supabase.auth.getUser();
      if (updatedUser) {
        useAuthStore.getState().setUser(updatedUser);
      }
    } catch {
      toast.error("Erreur lors de la sauvegarde");
    }
  };

  const handleSetNotifications = (value: boolean) => {
    setNotifications(value);
    saveNotificationPrefs("notifications_push", value);
  };

  const handleSetReminder = async (next: ReminderPrefs) => {
    if (!userId) return;
    const previous = reminder;
    setReminder(next);
    try {
      await patchUserSettings(createClient(), userId, {
        notif_reminders_enabled: next.enabled,
        notif_reminder_hour: next.hour,
        notif_reminder_minute: next.minute,
      });
      toast.success("Préférence mise à jour");
    } catch {
      setReminder(previous);
      toast.error("Erreur lors de la sauvegarde");
    }
  };

  const handleSetWeeklyDigest = (value: boolean) => {
    setWeeklyDigest(value);
    saveNotificationPrefs("weekly_digest", value);
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    
    try {
      const supabase = createClient();
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      
      if (!currentUser) {
        toast.error("Utilisateur non authentifié");
        setSavingProfile(false);
        return;
      }

      if (profile.dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(profile.dateOfBirth)) {
        toast.error("Date de naissance invalide");
        setSavingProfile(false);
        return;
      }

      // Métadonnées auth (lues par le mobile) puis table `profiles`.
      let updatedUser: AuthUser;
      try {
        updatedUser = await saveProfile(supabase, currentUser, profile);
      } catch {
        toast.error("Erreur lors de la mise à jour du profil");
        setSavingProfile(false);
        return;
      }
      
      // Mettre à jour l'email si modifié
      if (email !== user?.email) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: email,
        });
        
        if (emailError) {
          toast.error("Erreur lors de la mise à jour de l'email");
          setSavingProfile(false);
          return;
        }
      }
      
      // Recharger les données utilisateur
      const { data: { user: refreshedUser } } = await supabase.auth.getUser();
      useAuthStore.getState().setUser(refreshedUser ?? updatedUser);
      
      setSavingProfile(false);
      setSavedProfile(true);
      toast.success("Profil sauvegardé");
      setTimeout(() => setSavedProfile(false), 2000);
    } catch {
      toast.error("Erreur lors de la sauvegarde du profil");
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      toast.error("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    
    setSavingPassword(true);
    
    try {
      const supabase = createClient();
      
      // Vérifier le mot de passe actuel en essayant de se reconnecter
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user?.email || "",
        password: currentPassword,
      });
      
      if (verifyError) {
        toast.error("Mot de passe actuel incorrect");
        setSavingPassword(false);
        return;
      }
      
      // Mettre à jour le mot de passe
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });
      
      if (updateError) {
        toast.error("Erreur lors de la mise à jour du mot de passe");
        setSavingPassword(false);
        return;
      }
      
      // Réinitialiser les champs
      setSavingPassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      
      toast.success("Mot de passe modifié avec succès");
    } catch {
      toast.error("Erreur lors du changement de mot de passe");
      setSavingPassword(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Comme le mobile : fichier privé `{uid}/avatar_{ms}.{ext}` dans le bucket
  // `avatars`, valeur `avatars:{chemin}`, enregistrée aussitôt dans le profil.
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !user) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choisis une image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image trop lourde (5 Mo maximum)");
      return;
    }

    setUploadingAvatar(true);
    try {
      const supabase = createClient();
      const value = await uploadAvatar(supabase, user.id, file, profile.avatarUrl);
      const next = { ...profile, avatarUrl: value };
      setProfile(next);
      const updated = await saveProfile(supabase, user, next);
      useAuthStore.getState().setUser(updated);
      toast.success("Photo de profil mise à jour");
    } catch (error) {
      console.error("Erreur upload avatar:", error);
      toast.error("Erreur lors de l'envoi de la photo");
    } finally {
      setUploadingAvatar(false);
    }
  };

  // MVP: Abonnement masqué - l'app est gratuite
  // const handleUpgrade = (plan: Plan) => {
  //   setSelectedPlan(plan);
  //   setShowUpgradeDialog(true);
  // };

  // Suppression définitive : fonction Supabase `delete-account` (partagée avec
  // l'app iOS). Elle identifie l'utilisateur par son JWT, vide le Storage puis
  // supprime auth.users (cascade sur les tables).
  const handleDeleteAccount = async (): Promise<string | null> => {
    const supabase = createClient();
    const { data, error } = await supabase.functions.invoke<{ deleted?: boolean; error?: string }>(
      "delete-account",
      { method: "POST" }
    );

    if (error || !data?.deleted) {
      console.error("Suppression du compte impossible:", error ?? data);
      return "La suppression n'a pas abouti. Ton compte n'a pas été supprimé, réessaie plus tard ou contacte-nous.";
    }

    // Le compte n'existe plus : on nettoie la session locale et on quitte l'app.
    await signOut().catch(() => {});
    window.location.assign("/");
    return null;
  };

  const renderSection = () => {
    switch (activeSection) {
      case "profile":
        return (
          <ProfileSection
            userId={userId ?? null}
            profile={profile}
            setField={setProfileField}
            email={email}
            setEmail={setEmail}
            handleAvatarClick={handleAvatarClick}
            handleAvatarChange={handleAvatarChange}
            fileInputRef={fileInputRef}
            savingProfile={savingProfile}
            savedProfile={savedProfile}
            handleSaveProfile={handleSaveProfile}
            uploadingAvatar={uploadingAvatar}
          />
        );
      case "security":
        return (
          <SecuritySection
            currentPassword={currentPassword}
            setCurrentPassword={setCurrentPassword}
            newPassword={newPassword}
            setNewPassword={setNewPassword}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            savingPassword={savingPassword}
            handleChangePassword={handleChangePassword}
          />
        );
      // MVP: Abonnement masqué - l'app est gratuite
      // case "subscription":
      //   return (
      //     <SubscriptionSection
      //       currentPlan={currentPlan}
      //       handleUpgrade={handleUpgrade}
      //     />
      //   );
      case "notifications":
        return (
          <NotificationsSection
            notifications={notifications}
            setNotifications={handleSetNotifications}
            reminder={reminder}
            setReminder={handleSetReminder}
            weeklyDigest={weeklyDigest}
            setWeeklyDigest={handleSetWeeklyDigest}
          />
        );
      case "appearance":
        return (
          <AppearanceSection />
        );
      case "community":
        return (
          <>
            <SectionTitle
              icon={Users}
              shape="clover4"
              tone="success"
              title="Communauté"
              subtitle="Règles, blocages et confidentialité dans les espaces partagés"
            />
            <CommunitySettings className="max-w-2xl" />
          </>
        );
      case "privacy":
        return <PrivacySection userId={userId ?? null} />;
      case "danger":
        return (
          <DangerSection
            setShowDeleteDialog={setShowDeleteDialog}
          />
        );
      default:
        return null;
    }
  };

  return (
    <AnimatedPage>
      <PageHeader
        title="Paramètres"
        subtitle="Gère ton compte et tes préférences"
        icon={<Settings className="h-6 w-6" aria-hidden="true" />}
        shape="cookie9"
        tone="secondary"
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Navigation des sections */}
        <motion.aside className="w-full flex-shrink-0 lg:sticky lg:top-24 lg:w-80" {...enterUp(0.12)}>
          <nav
            aria-label="Sections des paramètres"
            className="rounded-[28px] bg-m3-surface-container-low p-3"
          >
            {SECTION_GROUPS.map((group, groupIndex) => {
              const hasActiveSection = group.sections.some((section) => activeSection === section.id);

              return (
                <motion.div
                  key={group.id}
                  className={cn(groupIndex > 0 && "mt-3 border-t border-m3-outline-variant/60 pt-3")}
                  {...enterUp(0.18 + groupIndex * 0.06, 12)}
                >
                  {/* En-tête de groupe */}
                  <div className="flex items-center gap-3 px-3 pb-2 pt-2">
                    <motion.span
                      aria-hidden="true"
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center",
                        hasActiveSection
                          ? "bg-m3-primary-container text-m3-on-primary-container"
                          : "bg-m3-surface-container-highest text-m3-on-surface-variant"
                      )}
                      animate={{ borderRadius: hasActiveSection ? 12 : 18 }}
                      transition={spatialDefault}
                    >
                      <group.icon className="h-[18px] w-[18px]" />
                    </motion.span>
                    <div className="min-w-0 flex-1">
                      <h2 className="type-title-s text-m3-on-surface">{group.title}</h2>
                      <p className="type-body-s text-m3-on-surface-variant">{group.description}</p>
                    </div>
                  </div>

                  {/* Entrées */}
                  <ul className="space-y-1">
                    {group.sections.map((section) => {
                      const isActive = activeSection === section.id;
                      const tone = NAV_TONES[section.color] ?? NAV_TONES.lavender;
                      return (
                        <li key={section.id}>
                          <motion.button
                            type="button"
                            onClick={() => setActiveSection(section.id)}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                              "state-layer flex h-14 w-full items-center gap-3 rounded-full px-4 text-left type-label-l",
                              isActive ? tone.text : "text-m3-on-surface-variant"
                            )}
                            whileTap={{ scale: 0.97 }}
                            transition={spatialFast}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="settings-active-pill"
                                aria-hidden="true"
                                className={cn("absolute inset-0 rounded-full", tone.bg)}
                                transition={spatialDefault}
                              />
                            )}
                            <motion.span
                              className="relative flex items-center justify-center"
                              animate={{ scale: isActive ? 1.1 : 1 }}
                              transition={spatialFast}
                            >
                              <section.icon className="h-5 w-5" aria-hidden="true" />
                            </motion.span>
                            <span className="relative flex-1">{section.label}</span>
                            <ChevronRight
                              aria-hidden="true"
                              className={cn(
                                "relative h-4 w-4 transition-[opacity,transform] duration-200 motion-reduce:transition-none",
                                isActive ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"
                              )}
                            />
                          </motion.button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              );
            })}
          </nav>
        </motion.aside>

        {/* Contenu de la section */}
        <motion.main className="min-w-0 flex-1" {...enterUp(0.2)}>
          <div className="overflow-hidden rounded-[28px] bg-m3-surface-container-low p-5 sm:p-8 lg:p-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { y: spatialDefault, opacity: effectsDefault } }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }}
              >
                {renderSection()}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.main>
      </div>

      {/* Dialogs */}
      {/* MVP: Abonnement masqué - l'app est gratuite
      <UpgradeDialog
        showUpgradeDialog={showUpgradeDialog}
        setShowUpgradeDialog={setShowUpgradeDialog}
        selectedPlan={selectedPlan}
        setCurrentPlan={setCurrentPlan}
      />
      */}
      <DeleteAccountDialog
        showDeleteDialog={showDeleteDialog}
        setShowDeleteDialog={setShowDeleteDialog}
        handleDeleteAccount={handleDeleteAccount}
      />
    </AnimatedPage>
  );
}

// ============================================
// PRESENTATION (Material 3 Expressive)
// ============================================

/** Couleurs de navigation : les noms enregistrés deviennent des rôles M3. */
const NAV_TONES: Record<string, { bg: string; text: string }> = {
  lavender: { bg: "bg-m3-secondary-container", text: "text-m3-on-secondary-container" },
  mint: { bg: "bg-m3-success-container", text: "text-m3-on-success-container" },
  peach: { bg: "bg-m3-tertiary-container", text: "text-m3-on-tertiary-container" },
  slate: { bg: "bg-m3-surface-container-highest", text: "text-m3-on-surface" },
  red: { bg: "bg-m3-error-container", text: "text-m3-on-error-container" },
};

/** En-tête de section : forme de la shape library + titre + soutien. */
function SectionTitle({
  icon: Icon,
  shape,
  tone,
  title,
  subtitle,
  danger,
  aside,
}: {
  icon: React.ComponentType<{ className?: string }>;
  shape: ShapeName;
  tone: ShapeTone;
  title: string;
  subtitle: string;
  danger?: boolean;
  aside?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-4">
      {danger ? (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-m3-error-container text-m3-on-error-container">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      ) : (
        <motion.div initial="rest" animate="rest" whileHover="hover">
          <ShapeBadge shape={shape} tone={tone} className="h-12 w-12">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </ShapeBadge>
        </motion.div>
      )}
      <div className="min-w-[min(100%,14rem)] flex-1">
        <h2 className={cn("type-headline-s", danger ? "text-m3-error" : "text-m3-on-surface")}>{title}</h2>
        <p className="mt-0.5 type-body-m text-m3-on-surface-variant">{subtitle}</p>
      </div>
      {aside}
    </div>
  );
}

/** Groupe de champs avec légende (fieldset accessible). */
function FieldGroup({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-[24px] bg-m3-surface-container p-5 sm:p-6">
      <legend className="float-left mb-5 w-full type-title-m text-m3-on-surface">{legend}</legend>
      <div className="clear-both grid grid-cols-1 gap-5 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Field({
  id,
  label,
  wide,
  children,
}: {
  id: string;
  label: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2", wide && "md:col-span-2")}>
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

// ============================================
// SECTION COMPONENTS
// ============================================

interface ProfileSectionProps {
  userId: string | null;
  profile: ProfileData;
  setField: (key: keyof ProfileData, value: string) => void;
  email: string;
  setEmail: (value: string) => void;
  handleAvatarClick: () => void;
  handleAvatarChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  savingProfile: boolean;
  savedProfile: boolean;
  handleSaveProfile: () => void;
  uploadingAvatar: boolean;
}

function ProfileSection({
  userId,
  profile,
  setField,
  email,
  setEmail,
  handleAvatarClick,
  handleAvatarChange,
  fileInputRef,
  savingProfile,
  savedProfile,
  handleSaveProfile,
  uploadingAvatar,
}: ProfileSectionProps) {
  const { firstName, lastName, displayName } = profile;
  const avatarSrc = useAvatarUrl(profile.avatarUrl);
  return (
    <>
      <SectionTitle
        icon={User}
        shape="cookie9"
        tone="secondary"
        title="Profil"
        subtitle="Gère tes informations personnelles"
        aside={
          userId ? (
            <Button asChild variant="outline" size="sm">
              <Link href={`/u/${userId}`}>
                <Eye aria-hidden="true" />
                Voir mon profil public
              </Link>
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-col gap-8 2xl:flex-row">
        {/* Avatar : la forme se resserre en cercle au survol */}
        <div className="flex flex-col items-center gap-3 sm:flex-row 2xl:flex-col 2xl:items-start">
          <motion.button
            type="button"
            onClick={handleAvatarClick}
            disabled={uploadingAvatar}
            aria-label="Changer la photo de profil"
            className={cn(
              "group relative flex h-32 w-32 items-center justify-center overflow-hidden bg-m3-primary-container text-m3-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-m3-primary",
              uploadingAvatar && "pointer-events-none opacity-70"
            )}
            initial="rest"
            animate="rest"
            whileHover="hover"
            whileFocus="hover"
            whileTap="press"
            variants={{
              rest: { borderRadius: 40, scale: 1, transition: spatialDefault },
              hover: { borderRadius: 64, scale: 1.03, transition: spatialFast },
              press: { borderRadius: 64, scale: 0.96, transition: spatialFast },
            }}
          >
            {avatarSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="type-display-m" aria-hidden="true">
                {firstName ? firstName[0].toUpperCase() : lastName ? lastName[0].toUpperCase() : displayName ? displayName[0].toUpperCase() : email?.[0]?.toUpperCase() || "?"}
              </span>
            )}
            {uploadingAvatar ? (
              <span className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Loader2 className="h-7 w-7 animate-spin text-white" aria-hidden="true" />
              </span>
            ) : (
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                <Camera className="h-7 w-7 text-white" aria-hidden="true" />
              </span>
            )}
          </motion.button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleAvatarClick}
            disabled={uploadingAvatar}
            className="text-m3-primary hover:text-m3-primary"
          >
            {uploadingAvatar ? "Chargement..." : "Changer la photo"}
          </Button>
        </div>

        {/* Formulaire */}
        <div className="flex-1 space-y-5">
          <FieldGroup legend="Informations personnelles">
            <Field id="firstName" label="Prénom">
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setField("firstName", e.target.value)}
                placeholder="Ton prénom"
                autoComplete="given-name"
              />
            </Field>
            <Field id="lastName" label="Nom">
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setField("lastName", e.target.value)}
                placeholder="Ton nom"
                autoComplete="family-name"
              />
            </Field>
            <Field id="displayName" label="Nom d'affichage" wide>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setField("displayName", e.target.value)}
                placeholder="Nom d'affichage public"
                autoComplete="nickname"
              />
            </Field>
          </FieldGroup>

          <FieldGroup legend="Mon portrait">
            <Field id="dateOfBirth" label="Date de naissance">
              <Input
                id="dateOfBirth"
                type="date"
                value={profile.dateOfBirth}
                onChange={(e) => setField("dateOfBirth", e.target.value)}
                autoComplete="bday"
              />
            </Field>
            <Field id="height" label="Ma taille">
              <Input
                id="height"
                value={profile.height}
                onChange={(e) => setField("height", e.target.value)}
                placeholder="1m75"
              />
            </Field>
            <Field id="roots" label="Mes racines" wide>
              <Input
                id="roots"
                value={profile.roots}
                onChange={(e) => setField("roots", e.target.value)}
                placeholder="D'où je viens…"
              />
            </Field>
            <Field id="truth" label="Ma vérité" wide>
              <Input
                id="truth"
                value={profile.truth}
                onChange={(e) => setField("truth", e.target.value)}
                placeholder="Ce en quoi je crois…"
              />
            </Field>
            <Field id="refuge" label="Mon refuge" wide>
              <Input
                id="refuge"
                value={profile.refuge}
                onChange={(e) => setField("refuge", e.target.value)}
                placeholder="Là où je me ressource…"
              />
            </Field>
            <Field id="guiltyPleasures" label="Mes péchés mignons" wide>
              <Input
                id="guiltyPleasures"
                value={profile.guiltyPleasures}
                onChange={(e) => setField("guiltyPleasures", e.target.value)}
                placeholder="Chocolat, séries, grasses mat'…"
              />
            </Field>
          </FieldGroup>

          <FieldGroup legend="Contact">
            <Field id="email" label="Adresse email" wide>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ton@email.com"
                autoComplete="email"
                icon={<Mail className="h-[18px] w-[18px]" aria-hidden="true" />}
              />
            </Field>
            <Field id="phone" label="Numéro de téléphone">
              <Input
                id="phone"
                type="tel"
                value={profile.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="+33 6 12 34 56 78"
                autoComplete="tel"
                icon={<Phone className="h-[18px] w-[18px]" aria-hidden="true" />}
              />
            </Field>
          </FieldGroup>

          <FieldGroup legend="Adresse">
            <Field id="address" label="Adresse postale" wide>
              <Input
                id="address"
                value={profile.address}
                onChange={(e) => setField("address", e.target.value)}
                placeholder="123 Rue de la Paix"
                autoComplete="street-address"
                icon={<MapPin className="h-[18px] w-[18px]" aria-hidden="true" />}
              />
            </Field>
            <Field id="city" label="Ville">
              <Input
                id="city"
                value={profile.city}
                onChange={(e) => setField("city", e.target.value)}
                placeholder="Paris"
                autoComplete="address-level2"
                icon={<Building className="h-[18px] w-[18px]" aria-hidden="true" />}
              />
            </Field>
            <Field id="postalCode" label="Code postal">
              <Input
                id="postalCode"
                value={profile.postalCode}
                onChange={(e) => setField("postalCode", e.target.value)}
                placeholder="75001"
                autoComplete="postal-code"
              />
            </Field>
            <Field id="country" label="Pays" wide>
              <Input
                id="country"
                value={profile.country}
                onChange={(e) => setField("country", e.target.value)}
                placeholder="France"
                autoComplete="country-name"
              />
            </Field>
          </FieldGroup>

          {/* Bouton de sauvegarde */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              onClick={handleSaveProfile}
              disabled={savingProfile}
              size="lg"
              variant={savedProfile ? "secondary" : "default"}
              className="min-w-[160px]"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {savingProfile ? (
                  <motion.span key="saving" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={spatialFast}>
                    <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
                  </motion.span>
                ) : savedProfile ? (
                  <motion.span key="saved" initial={{ scale: 0.4, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={spatialFast}>
                    <Check className="h-[18px] w-[18px]" aria-hidden="true" />
                  </motion.span>
                ) : null}
              </AnimatePresence>
              {savedProfile ? "Enregistré !" : "Enregistrer"}
            </Button>
            <AnimatePresence>
              {savedProfile && (
                <motion.p
                  role="status"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0, transition: spatialDefault }}
                  exit={{ opacity: 0 }}
                  className="inline-flex items-center gap-1.5 type-body-m text-m3-on-surface-variant"
                >
                  <Check className="h-4 w-4 text-m3-success" aria-hidden="true" />
                  Toutes les modifications ont été enregistrées
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}

interface SecuritySectionProps {
  currentPassword: string;
  setCurrentPassword: (value: string) => void;
  newPassword: string;
  setNewPassword: (value: string) => void;
  confirmPassword: string;
  setConfirmPassword: (value: string) => void;
  savingPassword: boolean;
  handleChangePassword: () => void;
}

function SecuritySection({
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  savingPassword,
  handleChangePassword,
}: SecuritySectionProps) {
  const mismatch = !!newPassword && !!confirmPassword && newPassword !== confirmPassword;
  return (
    <>
      <SectionTitle
        icon={Lock}
        shape="clover4"
        tone="success"
        title="Sécurité"
        subtitle="Protège ton compte avec un mot de passe fort"
      />

      <div className="max-w-lg space-y-5">
        {/* Changer le mot de passe */}
        <section className="rounded-[24px] bg-m3-surface-container p-5 sm:p-6" aria-labelledby="pwd-change-title">
          <div className="mb-5 flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-m3-primary" aria-hidden="true" />
            <h3 id="pwd-change-title" className="type-title-m text-m3-on-surface">Changer le mot de passe</h3>
          </div>

          <div className="space-y-5">
            <Field id="currentPassword" label="Mot de passe actuel">
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </Field>
            <div className="space-y-2">
              <Label htmlFor="newPassword">Nouveau mot de passe</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
                aria-describedby="newPassword-help"
              />
              <p id="newPassword-help" className="px-4 type-body-s text-m3-on-surface-variant">
                Le mot de passe doit contenir au moins 6 caractères
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
                error={mismatch}
                aria-describedby={mismatch ? "confirmPassword-error" : undefined}
              />
              {mismatch && (
                <p id="confirmPassword-error" role="alert" className="px-4 type-body-s text-m3-error">
                  Les mots de passe ne correspondent pas
                </p>
              )}
            </div>
            <div className="pt-1">
              <Button
                onClick={handleChangePassword}
                disabled={savingPassword || !currentPassword || !newPassword || newPassword !== confirmPassword || newPassword.length < 6}
                variant="outline"
                loading={savingPassword}
                className="min-w-[200px]"
              >
                Modifier le mot de passe
              </Button>
            </div>
          </div>
        </section>

        {/* Liens mot de passe */}
        <section className="rounded-[24px] bg-m3-secondary-container/60 p-5 text-m3-on-secondary-container sm:p-6" aria-labelledby="pwd-links-title">
          <div className="mb-2 flex items-center gap-2">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <h3 id="pwd-links-title" className="type-title-m">Mot de passe</h3>
          </div>
          <p className="mb-5 type-body-m opacity-90">
            Change ton mot de passe actuel ou réinitialise-le par email si tu l&apos;as oublié.
          </p>
          <div className="flex flex-col flex-wrap gap-3 sm:flex-row">
            <Button asChild className="w-full sm:w-auto">
              <Link href="/settings/change-password">
                <Lock aria-hidden="true" />
                Changer mon mot de passe
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full border-m3-outline text-m3-on-secondary-container sm:w-auto">
              <Link href="/auth/reset-password">
                <Mail aria-hidden="true" />
                J&apos;ai oublié mon mot de passe
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}

interface SubscriptionSectionProps {
  currentPlan: string;
  handleUpgrade: (plan: Plan) => void;
}

const PLAN_TONES: Record<string, string> = {
  free: "bg-m3-surface-container-highest text-m3-on-surface-variant",
  pro: "bg-m3-secondary-container text-m3-on-secondary-container",
  premium: "bg-m3-tertiary-container text-m3-on-tertiary-container",
};

function SubscriptionSection({ currentPlan, handleUpgrade }: SubscriptionSectionProps) {
  return (
    <>
      <SectionTitle
        icon={CreditCard}
        shape="gem"
        tone="tertiary"
        title="Abonnement"
        subtitle="Choisis le plan qui te convient"
        aside={
          <span className="rounded-full bg-m3-surface-container-highest px-4 py-1.5 type-label-l text-m3-on-surface">
            Plan Gratuit
          </span>
        }
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {PLANS.map((plan) => (
          <motion.div
            key={plan.id}
            className={cn(
              "relative cursor-pointer bg-m3-surface-container p-6 text-m3-on-surface",
              plan.id === currentPlan && "ring-2 ring-m3-primary",
              plan.popular && plan.id !== currentPlan && "ring-2 ring-m3-tertiary"
            )}
            initial="rest"
            animate="rest"
            whileHover="hover"
            whileTap="press"
            variants={{
              rest: { borderRadius: 28, y: 0, transition: spatialDefault },
              hover: { borderRadius: 20, y: -4, transition: spatialFast },
              press: { borderRadius: 16, y: 0, scale: 0.98, transition: spatialFast },
            }}
            onClick={() => plan.id !== currentPlan && handleUpgrade(plan)}
          >
            {(plan.popular || plan.id === currentPlan) && (
              <div className="absolute -top-3 left-0 right-0 flex justify-center">
                <motion.span
                  className={cn(
                    "rounded-full px-4 py-1 type-label-m",
                    plan.id === currentPlan ? "bg-m3-primary text-m3-on-primary" : "bg-m3-tertiary text-m3-on-tertiary"
                  )}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={spatialFast}
                >
                  {plan.id === currentPlan ? "Actuel" : "Populaire"}
                </motion.span>
              </div>
            )}

            <div className="mb-5 flex items-center gap-3">
              <div className={cn("flex h-12 w-12 items-center justify-center rounded-[16px]", PLAN_TONES[plan.id])}>
                {plan.icon}
              </div>
              <span className="type-title-l">{plan.name}</span>
            </div>

            <div className="mb-5 border-b border-m3-outline-variant pb-5">
              <span className="type-headline-l">{plan.price}</span>
              <span className="ml-1 type-body-l text-m3-on-surface-variant">{plan.period}</span>
            </div>

            <ul className="mb-6 space-y-3">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3 type-body-m">
                  <Check className="mt-0.5 h-5 w-5 flex-shrink-0 text-m3-success" aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            {plan.id !== currentPlan && (
              <Button className="w-full" variant={plan.popular ? "default" : "outline"}>
                Choisir
              </Button>
            )}
          </motion.div>
        ))}
      </div>
    </>
  );
}

interface NotificationsSectionProps {
  notifications: boolean;
  setNotifications: (value: boolean) => void;
  reminder: ReminderPrefs;
  setReminder: (value: ReminderPrefs) => void;
  weeklyDigest: boolean;
  setWeeklyDigest: (value: boolean) => void;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function NotificationsSection({
  notifications,
  setNotifications,
  reminder,
  setReminder,
  weeklyDigest,
  setWeeklyDigest,
}: NotificationsSectionProps) {
  const time = `${pad2(reminder.hour)}:${pad2(reminder.minute)}`;
  return (
    <>
      <SectionTitle
        icon={Bell}
        shape="sunny"
        tone="secondary"
        title="Notifications"
        subtitle="Configure tes préférences de notifications"
      />

      <div className="max-w-2xl space-y-3">
        <ToggleOption
          label="Notifications push"
          description="Recevoir des notifications sur ton appareil"
          checked={notifications}
          onChange={setNotifications}
        />
        <ToggleOption
          label="Rappel quotidien"
          description="Un rappel pour écrire, envoyé par l'app mobile (réglage partagé avec ton téléphone)"
          checked={reminder.enabled}
          onChange={(enabled) => setReminder({ ...reminder, enabled })}
        />
        {reminder.enabled && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-m3-surface-container px-5 py-4">
            <Label htmlFor="reminderTime" className="type-title-s text-m3-on-surface">
              Heure du rappel
            </Label>
            <Input
              id="reminderTime"
              type="time"
              value={time}
              className="w-36"
              onChange={(e) => {
                const [h, m] = e.target.value.split(":").map((v) => Number.parseInt(v, 10));
                if (Number.isInteger(h) && Number.isInteger(m)) setReminder({ ...reminder, hour: h, minute: m });
              }}
            />
          </div>
        )}
        <ToggleOption
          label="Résumé hebdomadaire"
          description="Un email récapitulatif chaque semaine"
          checked={weeklyDigest}
          onChange={setWeeklyDigest}
        />
      </div>
    </>
  );
}

/* Les aperçus montrent toujours le rendu de chaque thème, quel que soit le
   thème actif : couleurs fixes, volontairement hors tokens. */
const PREVIEW_LIGHT = { bg: "bg-[#FEF7FF]", a: "bg-[#E8DEF8]", b: "bg-[#FFD8E4]", c: "bg-[#C4EED0]" };
const PREVIEW_DARK = { bg: "bg-[#1D1B20]", a: "bg-[#4A4458]", b: "bg-[#633B48]", c: "bg-[#255136]" };

function AppearanceSection() {
  // Même préférence que le sélecteur du shell (localStorage + racine .m3)
  const theme = useM3Theme();
  const choose = (pref: ThemePref) => (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    theme.setPref(pref, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  return (
    <>
      <SectionTitle
        icon={Palette}
        shape="flower"
        tone="tertiary"
        title="Apparence"
        subtitle="Personnalise l'apparence de l'application"
      />

      <div className="mb-5 flex max-w-2xl flex-col gap-4 sm:flex-row" role="group" aria-label="Thème">
        <ThemeOption
          label="Clair"
          value="light"
          selected={theme.pref === "light"}
          onClick={choose("light")}
          preview={
            <div className={cn("flex h-16 w-full items-end gap-2 rounded-[16px] p-3", PREVIEW_LIGHT.bg)}>
              <div className={cn("h-5 w-8 rounded-[8px]", PREVIEW_LIGHT.a)} />
              <div className={cn("h-7 w-6 rounded-full", PREVIEW_LIGHT.b)} />
              <div className={cn("h-4 w-7 rounded-[6px]", PREVIEW_LIGHT.c)} />
            </div>
          }
        />
        <ThemeOption
          label="Sombre"
          value="dark"
          selected={theme.pref === "dark"}
          onClick={choose("dark")}
          preview={
            <div className={cn("flex h-16 w-full items-end gap-2 rounded-[16px] p-3", PREVIEW_DARK.bg)}>
              <div className={cn("h-5 w-8 rounded-[8px]", PREVIEW_DARK.a)} />
              <div className={cn("h-7 w-6 rounded-full", PREVIEW_DARK.b)} />
              <div className={cn("h-4 w-7 rounded-[6px]", PREVIEW_DARK.c)} />
            </div>
          }
        />
        <ThemeOption
          label="Système"
          value="system"
          selected={theme.pref === "system"}
          onClick={choose("system")}
          preview={
            <div className="flex h-16 w-full overflow-hidden rounded-[16px]">
              <div className={cn("flex w-1/2 items-end gap-1.5 p-2", PREVIEW_LIGHT.bg)}>
                <div className={cn("h-3 w-4 rounded-[6px]", PREVIEW_LIGHT.a)} />
                <div className={cn("h-4 w-3 rounded-full", PREVIEW_LIGHT.b)} />
              </div>
              <div className={cn("flex w-1/2 items-end gap-1.5 p-2", PREVIEW_DARK.bg)}>
                <div className={cn("h-3 w-4 rounded-[6px]", PREVIEW_DARK.a)} />
                <div className={cn("h-4 w-3 rounded-full", PREVIEW_DARK.b)} />
              </div>
            </div>
          }
        />
      </div>
      <p className="type-body-m text-m3-on-surface-variant">
        « Système » suit le réglage clair ou sombre de ton appareil.
      </p>
    </>
  );
}

function PrivacyLink({ href, label }: { href: string; label: string }) {
  return (
    <motion.li initial="rest" animate="rest" whileHover="hover" whileTap="press">
      <Link
        href={href}
        className="state-layer group flex w-full items-center justify-between gap-3 rounded-[20px] bg-m3-surface-container px-4 py-4 text-m3-on-surface"
      >
        <span className="flex items-center gap-3">
          <motion.span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center bg-m3-surface-container-highest text-m3-on-surface-variant"
            variants={{
              rest: { borderRadius: 12, transition: spatialDefault },
              hover: { borderRadius: 20, transition: spatialFast },
              press: { borderRadius: 20, transition: spatialFast },
            }}
          >
            <ExternalLink className="h-[18px] w-[18px]" />
          </motion.span>
          <span className="type-title-s">{label}</span>
        </span>
        <motion.span
          aria-hidden="true"
          className="text-m3-on-surface-variant"
          variants={{
            rest: { x: 0, transition: spatialDefault },
            hover: { x: 4, transition: spatialFast },
            press: { x: 2, transition: spatialFast },
          }}
        >
          <ChevronRight className="h-5 w-5" />
        </motion.span>
      </Link>
    </motion.li>
  );
}

type ExportKind = "json" | "pdf" | "txt";

function PrivacySection({ userId }: { userId: string | null }) {
  const [busy, setBusy] = useState<ExportKind | null>(null);

  const run = async (kind: ExportKind) => {
    if (!userId || busy) return;
    setBusy(kind);
    try {
      const supabase = createClient();
      if (kind === "json") {
        await downloadPortableExport(supabase, userId);
        toast.success("Export téléchargé");
      } else {
        const notes = (await fetchAllNotesFull(supabase, userId)).filter((n) => !n.deletedAt);
        if (notes.length === 0) {
          toast.info("Aucune note à exporter");
          return;
        }
        if (kind === "pdf") exportNotesPdf(notes);
        else exportNotesTxt(notes);
      }
    } catch (error) {
      console.error("Export impossible:", error);
      toast.error("L'export n'a pas abouti, réessaie plus tard");
    } finally {
      setBusy(null);
    }
  };

  const exports: { kind: ExportKind; label: string; description: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { kind: "json", label: "Toutes mes données (JSON)", description: "Profil, notes, classeurs, réglages : le même format que l'app mobile", icon: FileJson },
    { kind: "pdf", label: "Mes notes en PDF", description: "Toutes tes notes, prêtes à imprimer ou à enregistrer", icon: FileText },
    { kind: "txt", label: "Mes notes en texte", description: "Un fichier .txt lisible partout", icon: Download },
  ];

  return (
    <>
      <SectionTitle
        icon={Shield}
        shape="pentagon"
        tone="primary"
        title="Données & Confidentialité"
        subtitle="Gère tes données et ta confidentialité"
      />

      <section className="mb-6 max-w-2xl" aria-labelledby="export-title">
        <h3 id="export-title" className="mb-3 type-title-m text-m3-on-surface">Exporter mes données</h3>
        <ul className="space-y-2">
          {exports.map(({ kind, label, description, icon: Icon }) => (
            <li key={kind}>
              <button
                type="button"
                onClick={() => run(kind)}
                disabled={!userId || busy !== null}
                className="state-layer flex w-full items-center gap-3 rounded-[20px] bg-m3-surface-container px-4 py-4 text-left text-m3-on-surface disabled:opacity-60"
              >
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-m3-secondary-container text-m3-on-secondary-container">
                  {busy === kind ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <Icon className="h-[18px] w-[18px]" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block type-title-s">{label}</span>
                  <span className="block type-body-s text-m3-on-surface-variant">{description}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <ul className="max-w-2xl space-y-2">
        <PrivacyLink href="/privacy" label="Politique de confidentialité" />
        <PrivacyLink href="/terms" label="Conditions d'utilisation" />
      </ul>
    </>
  );
}

interface DangerSectionProps {
  showDeleteDialog: boolean;
  setShowDeleteDialog: (value: boolean) => void;
  handleDeleteAccount: () => Promise<string | null>;
}

function DangerSection({
  setShowDeleteDialog,
}: {
  setShowDeleteDialog: (value: boolean) => void;
}) {
  return (
    <>
      <SectionTitle
        icon={Trash2}
        shape="square"
        tone="primary"
        title="Zone de danger"
        subtitle="Actions irréversibles"
        danger
      />

      <div className="max-w-2xl space-y-5 rounded-[24px] bg-m3-error-container/70 p-5 text-m3-on-error-container sm:p-6">
        <p className="flex gap-3 type-body-l">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          La suppression de ton compte est irréversible. Toutes tes données seront définitivement effacées.
        </p>

        <Button
          variant="destructive"
          onClick={() => setShowDeleteDialog(true)}
          className="min-w-[200px]"
        >
          Supprimer mon compte
        </Button>
      </div>
    </>
  );
}

// ============================================
// DIALOG COMPONENTS
// ============================================

interface UpgradeDialogProps {
  showUpgradeDialog: boolean;
  setShowUpgradeDialog: (value: boolean) => void;
  selectedPlan: Plan | null;
  setCurrentPlan: (value: string) => void;
}

function UpgradeDialog({
  showUpgradeDialog,
  setShowUpgradeDialog,
  selectedPlan,
  setCurrentPlan,
}: UpgradeDialogProps) {
  return (
    <Dialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Passer au plan {selectedPlan?.name}</DialogTitle>
          <DialogDescription>
            Tu es sur le point de changer ton abonnement pour le plan <span className="font-semibold text-m3-on-surface">{selectedPlan?.name}</span> à <span className="font-semibold text-m3-on-surface">{selectedPlan?.price}{selectedPlan?.period}</span>.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="rounded-[20px] bg-m3-secondary-container/60 p-5 text-m3-on-secondary-container">
            <h4 className="mb-3 type-title-s">Ce plan inclut :</h4>
            <ul className="space-y-2.5">
              {selectedPlan?.features.map((feature: string, i: number) => (
                <li key={i} className="flex items-center gap-3 type-body-m">
                  <Check className="h-5 w-5 flex-shrink-0 text-m3-success" aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setShowUpgradeDialog(false)}>
            Annuler
          </Button>
          <Button onClick={() => {
            setCurrentPlan(selectedPlan?.id || "free");
            setShowUpgradeDialog(false);
          }}>
            Confirmer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface DeleteAccountDialogProps {
  showDeleteDialog: boolean;
  setShowDeleteDialog: (value: boolean) => void;
  /** Renvoie un message d'erreur, ou null si le compte a été supprimé. */
  handleDeleteAccount: () => Promise<string | null>;
}

const DELETE_CONFIRMATION = "SUPPRIMER";

function DeleteAccountDialog({
  showDeleteDialog,
  setShowDeleteDialog,
  handleDeleteAccount,
}: DeleteAccountDialogProps) {
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const canDelete = confirmText.trim() === DELETE_CONFIRMATION && !deleting;

  const handleOpenChange = (open: boolean) => {
    if (deleting) return; // ne pas fermer pendant la suppression
    if (!open) {
      setConfirmText("");
      setDeleteError(null);
    }
    setShowDeleteDialog(open);
  };

  const confirmDelete = async () => {
    if (!canDelete) return;
    setDeleting(true);
    setDeleteError(null);
    const error = await handleDeleteAccount();
    if (error) {
      setDeleteError(error);
      setDeleting(false);
    }
    // En cas de succès, la page quitte l'app : on laisse l'état « en cours ».
  };

  return (
    <Dialog open={showDeleteDialog} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <span className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-m3-error-container text-m3-on-error-container sm:mx-0">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </span>
          <DialogTitle className="text-m3-error">Supprimer ton compte ?</DialogTitle>
          <DialogDescription>
            Cette action est irréversible. Toutes tes entrées de journal, classeurs et données personnelles seront définitivement supprimés.
          </DialogDescription>
        </DialogHeader>
        <form
          className="contents"
          onSubmit={(e) => {
            e.preventDefault();
            void confirmDelete();
          }}
        >
          <div className="py-4">
            <div className="space-y-3 rounded-[20px] bg-m3-error-container/60 p-4 text-m3-on-error-container">
              <Label htmlFor="delete-confirm" className="text-m3-on-error-container">
                Pour confirmer, tape &quot;SUPPRIMER&quot; ci-dessous :
              </Label>
              <Input
                id="delete-confirm"
                placeholder={DELETE_CONFIRMATION}
                autoComplete="off"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                disabled={deleting}
                aria-describedby={deleteError ? "delete-error" : undefined}
              />
            </div>
            {deleteError && (
              <p id="delete-error" role="alert" className="mt-3 type-body-m text-m3-error">
                {deleteError}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)} disabled={deleting}>
              Annuler
            </Button>
            <Button type="submit" variant="destructive" disabled={!canDelete}>
              {deleting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Suppression…
                </>
              ) : (
                "Supprimer définitivement"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ============================================
// UI COMPONENTS
// ============================================

interface ToggleOptionProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Ligne de réglage avec interrupteur M3 (la poignée grandit à l'activation). */
function ToggleOption({ label, description, checked, onChange }: ToggleOptionProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[20px] bg-m3-surface-container px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="type-title-s text-m3-on-surface">{label}</p>
        <p className="mt-0.5 type-body-m text-m3-on-surface-variant">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "group relative inline-flex h-8 w-[52px] shrink-0 items-center rounded-full border-2 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary",
          checked ? "border-m3-primary bg-m3-primary" : "border-m3-outline bg-m3-surface-container-highest"
        )}
      >
        <motion.span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 flex items-center justify-center rounded-full",
            checked ? "bg-m3-on-primary text-m3-on-primary-container" : "bg-m3-outline"
          )}
          initial={false}
          animate={{
            left: checked ? 22 : 4,
            width: checked ? 24 : 16,
            height: checked ? 24 : 16,
            y: "-50%",
          }}
          whileTap={{ width: 28, height: 28 }}
          transition={spatialFast}
        >
          <AnimatePresence initial={false}>
            {checked && (
              <motion.span
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={spatialFast}
              >
                <Check className="h-4 w-4" strokeWidth={3} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.span>
      </button>
    </div>
  );
}

interface ThemeOptionProps {
  label: string;
  value: string;
  selected: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  preview: React.ReactNode;
  disabled?: boolean;
}

function ThemeOption({ label, selected, onClick, preview, disabled }: ThemeOptionProps) {
  return (
    <motion.button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        "state-layer flex-1 p-3 text-left disabled:cursor-not-allowed",
        selected
          ? "bg-m3-secondary-container text-m3-on-secondary-container ring-2 ring-m3-primary"
          : "bg-m3-surface-container text-m3-on-surface",
        disabled && "opacity-60"
      )}
      initial={false}
      animate={{ borderRadius: selected ? 20 : 28 }}
      whileHover={!disabled ? { y: -2 } : undefined}
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      transition={spatialFast}
    >
      {preview}
      <div className="mt-3 flex items-center justify-between gap-2 px-1 pb-1">
        <span className="type-label-l">{label}</span>
        {selected && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spatialFast} aria-hidden="true">
            <Check className="h-4 w-4" />
          </motion.span>
        )}
        {disabled && (
          <span className="inline-flex items-center gap-1 rounded-full bg-m3-tertiary-container px-2 py-0.5 type-label-s text-m3-on-tertiary-container">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Pro
          </span>
        )}
      </div>
    </motion.button>
  );
}
