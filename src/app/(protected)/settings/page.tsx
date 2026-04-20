/* eslint-disable react/no-unescaped-entities */
"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/lib/stores/auth";
import { createClient } from "@/lib/supabase/client";
import { AnimatedPage } from "@/components/app/animated-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import Link from "next/link";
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
type SettingsSection = "profile" | "security" | "notifications" | "appearance" | "privacy" | "danger";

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

  // États du formulaire profil
  const [displayName, setDisplayName] = useState(user?.user_metadata?.full_name || "");
  const [firstName, setFirstName] = useState(user?.user_metadata?.first_name || "");
  const [lastName, setLastName] = useState(user?.user_metadata?.last_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.user_metadata?.phone || "");
  const [address, setAddress] = useState(user?.user_metadata?.address || "");
  const [city, setCity] = useState(user?.user_metadata?.city || "");
  const [postalCode, setPostalCode] = useState(user?.user_metadata?.postal_code || "");
  const [country, setCountry] = useState(user?.user_metadata?.country || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.user_metadata?.avatar_url || "");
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
  const [dailyReminder, setDailyReminder] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [theme, setTheme] = useState("light");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchroniser les données utilisateur avec les champs du formulaire
  useEffect(() => {
    if (user) {
      const metadata = user.user_metadata || {};
      
      // Gérer les différents formats de métadonnées (OAuth vs email signup)
      // Google OAuth utilise: given_name, family_name, name, picture
      // Email signup utilise: first_name, last_name, full_name, avatar_url
      let newFirstName = metadata.first_name || metadata.given_name || "";
      let newLastName = metadata.last_name || metadata.family_name || "";
      
      // Si prénom/nom non disponibles, essayer d'extraire du nom complet
      const fullName = metadata.full_name || metadata.name || "";
      if (!newFirstName && !newLastName && fullName) {
        const nameParts = fullName.trim().split(/\s+/);
        if (nameParts.length >= 2) {
          newFirstName = nameParts[0];
          newLastName = nameParts.slice(1).join(" ");
        } else if (nameParts.length === 1) {
          newFirstName = nameParts[0];
        }
      }
      
      const newDisplayName = fullName || 
        (newFirstName && newLastName ? `${newFirstName} ${newLastName}` : newFirstName || newLastName || "");
      const newAvatarUrl = metadata.avatar_url || metadata.picture || "";
      
      setFirstName(newFirstName);
      setLastName(newLastName);
      setDisplayName(newDisplayName);
      setEmail(user.email || "");
      setPhone(metadata.phone || "");
      setAddress(metadata.address || "");
      setCity(metadata.city || "");
      setPostalCode(metadata.postal_code || "");
      setCountry(metadata.country || "");
      setAvatarUrl(newAvatarUrl);

      // Charger les préférences de notifications
      setNotifications(metadata.notifications_push ?? true);
      setDailyReminder(metadata.daily_reminder ?? true);
      setWeeklyDigest(metadata.weekly_digest ?? false);
    }
  }, [user]);

  // Sauvegarder les préférences de notifications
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

  const handleSetDailyReminder = (value: boolean) => {
    setDailyReminder(value);
    saveNotificationPrefs("daily_reminder", value);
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
      
      // Option 1 : Utiliser la table user_profiles (recommandé si la table existe)
      // Décommente cette section si tu as créé la table user_profiles
      /*
      const { error: profileError } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: currentUser.id,
          first_name: firstName,
          last_name: lastName,
          display_name: displayName,
          phone: phone,
          address: address,
          city: city,
          postal_code: postalCode,
          country: country,
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id'
        });
      
      if (profileError) {
        console.error("Erreur lors de la sauvegarde du profil:", profileError);
        setSavingProfile(false);
        return;
      }
      */
      
      // Option 2 : Utiliser user_metadata (actuel - fonctionne sans table supplémentaire)
      const profileData = {
        full_name: displayName,
        first_name: firstName,
        last_name: lastName,
        phone: phone,
        address: address,
        city: city,
        postal_code: postalCode,
        country: country,
        avatar_url: avatarUrl,
      };
      
      const { error: metadataError } = await supabase.auth.updateUser({
        data: profileData,
      });
      
      if (metadataError) {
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
      const { data: { user: updatedUser } } = await supabase.auth.getUser();
      if (updatedUser) {
        useAuthStore.getState().setUser(updatedUser);
      }
      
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

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadingAvatar(true);

    try {
      const supabase = createClient();
      
      // Créer un nom de fichier unique
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Uploader vers Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        console.error("Erreur upload:", uploadError);
        // Fallback : utiliser base64 pour une petite image uniquement
        if (file.size < 50000) { // < 50KB seulement
          const reader = new FileReader();
          reader.onloadend = () => {
            setAvatarUrl(reader.result as string);
            setUploadingAvatar(false);
          };
          reader.readAsDataURL(file);
        } else {
          toast.error("Image trop lourde. Réessaie avec une image plus petite.");
          setUploadingAvatar(false);
        }
        return;
      }

      // Obtenir l'URL publique
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
      setUploadingAvatar(false);
    } catch {
      toast.error("Erreur lors de l'upload de l'avatar");
      setUploadingAvatar(false);
    }
  };

  // MVP: Abonnement masqué - l'app est gratuite
  // const handleUpgrade = (plan: Plan) => {
  //   setSelectedPlan(plan);
  //   setShowUpgradeDialog(true);
  // };

  const handleDeleteAccount = async () => {
    await signOut();
  };

  const renderSection = () => {
    switch (activeSection) {
      case "profile":
        return (
          <ProfileSection
            displayName={displayName}
            setDisplayName={setDisplayName}
            firstName={firstName}
            setFirstName={setFirstName}
            lastName={lastName}
            setLastName={setLastName}
            email={email}
            setEmail={setEmail}
            phone={phone}
            setPhone={setPhone}
            address={address}
            setAddress={setAddress}
            city={city}
            setCity={setCity}
            postalCode={postalCode}
            setPostalCode={setPostalCode}
            country={country}
            setCountry={setCountry}
            avatarUrl={avatarUrl}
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
            dailyReminder={dailyReminder}
            setDailyReminder={handleSetDailyReminder}
            weeklyDigest={weeklyDigest}
            setWeeklyDigest={handleSetWeeklyDigest}
          />
        );
      case "appearance":
        return (
          <AppearanceSection
            theme={theme}
            setTheme={setTheme}
          />
        );
      case "privacy":
        return <PrivacySection />;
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
      {/* Header - Premium spacing and typography */}
      <div className="mb-12">
        <motion.div
          className="flex items-center gap-4 mb-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-kaika-slate-400 to-kaika-slate-600 flex items-center justify-center shadow-soft">
            <Settings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="page-title">
              Paramètres
            </h1>
          </div>
        </motion.div>
        <motion.p
          className="text-base text-kaika-slate-500 ml-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Gère ton compte et tes préférences
        </motion.p>
      </div>


      {/* Settings Layout - Premium spacing */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation - Premium structured design */}
        <motion.aside
          className="w-full lg:w-80 flex-shrink-0"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="lg:sticky lg:top-24 border-kaika-slate-100/80">
            <CardHeader className="pb-6 border-b border-kaika-slate-100/60">
              <CardTitle className="text-base font-semibold flex items-center gap-3 text-kaika-slate-700">
                <Settings className="w-4 h-4 text-kaika-slate-400" />
                Navigation
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <nav className="space-y-6 px-6 py-6">
                {SECTION_GROUPS.map((group, groupIndex) => {
                  // Vérifier si une section du groupe est active
                  const hasActiveSection = group.sections.some(section => activeSection === section.id);
                  
                  return (
                    <motion.div
                      key={group.id}
                      className={cn(
                        "rounded-xl border transition-all duration-200",
                        hasActiveSection
                          ? "border-kaika-slate-200/80 bg-kaika-slate-50/40"
                          : "border-kaika-slate-100/60 bg-transparent",
                        groupIndex > 0 && "mt-6"
                      )}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + groupIndex * 0.1 }}
                    >
                      {/* Section Header */}
                      <div className="px-4 pt-4 pb-3">
                        <div className="flex items-center gap-3 mb-1">
                          <div className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200",
                            hasActiveSection
                              ? "bg-kaika-lavender-100 text-kaika-lavender-600"
                              : "bg-kaika-slate-100 text-kaika-slate-500"
                          )}>
                            <group.icon className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-sm font-semibold text-kaika-slate-900">
                              {group.title}
                            </h3>
                            <p className="text-xs text-kaika-slate-500 mt-0.5">
                              {group.description}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Section Items */}
                      <div className="px-2 pb-3 space-y-1.5">
                        {group.sections.map((section) => {
                          const isActive = activeSection === section.id;
                          const colorClasses = {
                            lavender: "text-kaika-lavender-700 bg-kaika-lavender-50/80 border-kaika-lavender-200/60 shadow-sm",
                            mint: "text-kaika-mint-700 bg-kaika-mint-50/80 border-kaika-mint-200/60 shadow-sm",
                            peach: "text-kaika-peach-700 bg-kaika-peach-50/80 border-kaika-peach-200/60 shadow-sm",
                            slate: "text-kaika-slate-700 bg-kaika-slate-50/80 border-kaika-slate-200/60 shadow-sm",
                            red: "text-red-700 bg-red-50/80 border-red-200/60 shadow-sm",
                          };
                          return (
                            <motion.button
                              key={section.id}
                              onClick={() => setActiveSection(section.id)}
                              className={cn(
                                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border",
                                isActive
                                  ? colorClasses[section.color as keyof typeof colorClasses]
                                  : "text-kaika-slate-600 hover:bg-kaika-slate-50/60 border-transparent hover:border-kaika-slate-200/60 hover:text-kaika-slate-700"
                              )}
                              whileHover={{ scale: 1.01, x: 2 }}
                              whileTap={{ scale: 0.99 }}
                            >
                            <span className={cn(
                              "flex items-center justify-center transition-all duration-200",
                              isActive && "scale-110"
                            )}>
                              <section.icon className="w-4 h-4" />
                            </span>
                              <span className="flex-1 text-left">{section.label}</span>
                              {isActive && (
                                <motion.div
                                  layoutId="activeIndicator"
                                  className="w-1.5 h-1.5 rounded-full bg-current"
                                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                />
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  );
                })}
              </nav>
            </CardContent>
          </Card>
        </motion.aside>

        {/* Main Content - Premium spacing */}
        <motion.main
          className="flex-1 min-w-0"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-kaika-slate-100/80">
            <CardContent className="p-8 sm:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  {renderSection()}
                </motion.div>
              </AnimatePresence>
            </CardContent>
          </Card>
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
// SECTION COMPONENTS
// ============================================

interface ProfileSectionProps {
  displayName: string;
  setDisplayName: (value: string) => void;
  firstName: string;
  setFirstName: (value: string) => void;
  lastName: string;
  setLastName: (value: string) => void;
  email: string;
  setEmail: (value: string) => void;
  phone: string;
  setPhone: (value: string) => void;
  address: string;
  setAddress: (value: string) => void;
  city: string;
  setCity: (value: string) => void;
  postalCode: string;
  setPostalCode: (value: string) => void;
  country: string;
  setCountry: (value: string) => void;
  avatarUrl: string;
  handleAvatarClick: () => void;
  handleAvatarChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  savingProfile: boolean;
  savedProfile: boolean;
  handleSaveProfile: () => void;
  uploadingAvatar: boolean;
}

function ProfileSection({
  displayName,
  setDisplayName,
  firstName,
  setFirstName,
  lastName,
  setLastName,
  email,
  setEmail,
  phone,
  setPhone,
  address,
  setAddress,
  city,
  setCity,
  postalCode,
  setPostalCode,
  country,
  setCountry,
  avatarUrl,
  handleAvatarClick,
  handleAvatarChange,
  fileInputRef,
  savingProfile,
  savedProfile,
  handleSaveProfile,
  uploadingAvatar,
}: ProfileSectionProps) {
  return (
    <>
      {/* Section Header - Premium spacing */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-kaika-lavender-50 flex items-center justify-center">
          <User className="w-5 h-5 text-kaika-lavender-600" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-kaika-slate-900 tracking-tight">Profil</h2>
          <p className="text-sm text-kaika-slate-500 mt-1">Gère tes informations personnelles</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Avatar Section - Premium design */}
        <div className="flex flex-col items-center gap-4 lg:items-start">
          <motion.div
            onClick={handleAvatarClick}
            className={cn(
              "relative w-32 h-32 rounded-3xl bg-gradient-to-br from-kaika-lavender-200 to-kaika-peach-200 flex items-center justify-center cursor-pointer group overflow-hidden shadow-soft transition-all duration-300 hover:shadow-glow",
              uploadingAvatar && "pointer-events-none opacity-70"
            )}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-semibold text-kaika-slate-600">
                {firstName ? firstName[0].toUpperCase() : lastName ? lastName[0].toUpperCase() : displayName ? displayName[0].toUpperCase() : email?.[0]?.toUpperCase() || "?"}
              </span>
            )}
            {uploadingAvatar ? (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
                <Loader2 className="w-7 h-7 text-white animate-spin" />
              </div>
            ) : (
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center backdrop-blur-sm">
                <Camera className="w-7 h-7 text-white" />
              </div>
            )}
          </motion.div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
          <button
            onClick={handleAvatarClick}
            disabled={uploadingAvatar}
            className={cn(
              "text-sm font-medium text-kaika-lavender-600 hover:text-kaika-lavender-700 transition-colors duration-200",
              uploadingAvatar && "opacity-50 cursor-not-allowed"
            )}
          >
            {uploadingAvatar ? "Chargement..." : "Changer la photo"}
          </button>
        </div>

        {/* Form Section - Premium spacing with grid layout */}
        <div className="flex-1 space-y-8">
          {/* Informations personnelles */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-kaika-slate-900 mb-4">Informations personnelles</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-sm font-medium text-kaika-slate-700">
                    Prénom
                  </Label>
                  <Input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ton prénom"
                    className="mt-2"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-sm font-medium text-kaika-slate-700">
                    Nom
                  </Label>
                  <Input
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Ton nom"
                    className="mt-2"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="displayName" className="text-sm font-medium text-kaika-slate-700">
                    Nom d&apos;affichage
                  </Label>
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Nom d'affichage public"
                    className="mt-2"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-kaika-slate-900 mb-4">Contact</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="email" className="text-sm font-medium text-kaika-slate-700">
                    Adresse email
                  </Label>
                  <div className="relative mt-2">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-kaika-slate-400" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ton@email.com"
                      className="pl-12"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-medium text-kaika-slate-700">
                    Numéro de téléphone
                  </Label>
                  <div className="relative mt-2">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-kaika-slate-400" />
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+33 6 12 34 56 78"
                      className="pl-12"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Adresse */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-kaika-slate-900 mb-4">Adresse</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address" className="text-sm font-medium text-kaika-slate-700">
                    Adresse postale
                  </Label>
                  <div className="relative mt-2">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-kaika-slate-400" />
                    <Input
                      id="address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="123 Rue de la Paix"
                      className="pl-12"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city" className="text-sm font-medium text-kaika-slate-700">
                    Ville
                  </Label>
                  <div className="relative mt-2">
                    <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-kaika-slate-400" />
                    <Input
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Paris"
                      className="pl-12"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode" className="text-sm font-medium text-kaika-slate-700">
                    Code postal
                  </Label>
                  <Input
                    id="postalCode"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="75001"
                    className="mt-2"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="country" className="text-sm font-medium text-kaika-slate-700">
                    Pays
                  </Label>
                  <Input
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="France"
                    className="mt-2"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bouton de sauvegarde */}
          <div className="flex items-center gap-3 pt-4 border-t border-kaika-slate-200/60">
            <Button 
              onClick={handleSaveProfile} 
              disabled={savingProfile}
              className="min-w-[140px]"
            >
              {savingProfile ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : savedProfile ? (
                <Check className="w-4 h-4 mr-2" />
              ) : null}
              {savedProfile ? "Enregistré !" : "Enregistrer"}
            </Button>
            {savedProfile && (
              <motion.p
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-sm text-kaika-mint-600 font-medium"
              >
                ✓ Toutes les modifications ont été enregistrées
              </motion.p>
            )}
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
  return (
    <>
      {/* Section Header - Premium spacing */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-kaika-mint-50 flex items-center justify-center">
          <Lock className="w-5 h-5 text-kaika-mint-600" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-kaika-slate-900 tracking-tight">Sécurité</h2>
          <p className="text-sm text-kaika-slate-500 mt-1">Protège ton compte avec un mot de passe fort</p>
        </div>
      </div>

      <div className="space-y-8 max-w-lg">
        {/* Changer le mot de passe */}
        <div className="p-6 bg-kaika-slate-50/60 rounded-2xl border border-kaika-slate-200/60">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="w-5 h-5 text-kaika-mint-600" />
            <h3 className="text-lg font-semibold text-kaika-slate-900">Changer le mot de passe</h3>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword" className="text-sm font-medium text-kaika-slate-700">
                Mot de passe actuel
              </Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-2"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword" className="text-sm font-medium text-kaika-slate-700">
                Nouveau mot de passe
              </Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-2"
              />
              <p className="text-xs text-kaika-slate-500 mt-1">
                Le mot de passe doit contenir au moins 6 caractères
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium text-kaika-slate-700">
                Confirmer le mot de passe
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-2"
              />
              {newPassword && confirmPassword && newPassword !== confirmPassword && (
                <p className="text-sm text-red-600 mt-2 font-medium">Les mots de passe ne correspondent pas</p>
              )}
            </div>
            <div className="pt-2">
              <Button
                onClick={handleChangePassword}
                disabled={savingPassword || !currentPassword || !newPassword || newPassword !== confirmPassword || newPassword.length < 6}
                variant="outline"
                className="min-w-[200px]"
              >
                {savingPassword && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Modifier le mot de passe
              </Button>
            </div>
          </div>
        </div>

        {/* Changer le mot de passe */}
        <div className="p-6 bg-kaika-lavender-50/60 rounded-2xl border border-kaika-lavender-200/60">
          <div className="flex items-center gap-2 mb-3">
            <Lock className="w-5 h-5 text-kaika-lavender-600" />
            <h3 className="text-lg font-semibold text-kaika-slate-900">Mot de passe</h3>
          </div>
          <p className="text-sm text-kaika-slate-600 mb-4">
            Change ton mot de passe actuel ou réinitialise-le par email si tu l&apos;as oublié.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3">
            <Link href="/settings/change-password">
              <Button variant="default" className="w-full sm:w-auto">
                <Lock className="w-4 h-4 mr-2" />
                Changer mon mot de passe
              </Button>
            </Link>
            <Link href="/auth/reset-password">
              <Button variant="outline" className="w-full sm:w-auto whitespace-nowrap">
                <Mail className="w-4 h-4 mr-2" />
                J&apos;ai oublié mon mot de passe
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

interface SubscriptionSectionProps {
  currentPlan: string;
  handleUpgrade: (plan: Plan) => void;
}

function SubscriptionSection({ currentPlan, handleUpgrade }: SubscriptionSectionProps) {
  return (
    <>
      {/* Section Header - Premium spacing */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-kaika-peach-50 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-kaika-peach-600" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-kaika-slate-900 tracking-tight">Abonnement</h2>
            <p className="text-sm text-kaika-slate-500 mt-1">Choisis le plan qui te convient</p>
          </div>
        </div>
        <span className="px-4 py-1.5 bg-kaika-slate-100/80 text-kaika-slate-700 text-sm font-semibold rounded-full border border-kaika-slate-200/60">
          Plan Gratuit
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => (
          <motion.div
            key={plan.id}
            className={cn(
              "relative p-8 rounded-2xl border-2 transition-all duration-300 cursor-pointer bg-white",
              plan.id === currentPlan
                ? "border-kaika-lavender-400 bg-kaika-lavender-50/50 shadow-soft"
                : "border-kaika-slate-200/60 hover:border-kaika-lavender-300/60 hover:shadow-soft",
              plan.popular && "ring-2 ring-kaika-peach-300/40 ring-offset-2"
            )}
            whileHover={{ y: -6, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => plan.id !== currentPlan && handleUpgrade(plan)}
          >
            {plan.popular && (
              <motion.span 
                className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-gradient-to-r from-kaika-peach-400 to-kaika-lavender-400 text-white text-xs font-semibold rounded-full shadow-soft"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                Populaire
              </motion.span>
            )}
            {plan.id === currentPlan && (
              <motion.span 
                className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-kaika-mint-500 text-white text-xs font-semibold rounded-full shadow-soft"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                Actuel
              </motion.span>
            )}
            
            <div className="flex items-center gap-3 mb-6">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                plan.id === "free" && "bg-kaika-slate-100 text-kaika-slate-600",
                plan.id === "pro" && "bg-kaika-lavender-100 text-kaika-lavender-600",
                plan.id === "premium" && "bg-kaika-peach-100 text-kaika-peach-600"
              )}>
                {plan.icon}
              </div>
              <span className="text-xl font-semibold text-kaika-slate-900">{plan.name}</span>
            </div>
            
            <div className="mb-6 pb-6 border-b border-kaika-slate-200/60">
              <span className="text-4xl font-bold text-kaika-slate-900">{plan.price}</span>
              <span className="text-base text-kaika-slate-500 ml-1">{plan.period}</span>
            </div>
            
            <ul className="space-y-3 mb-6">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-kaika-slate-700">
                  <Check className="w-5 h-5 text-kaika-mint-500 flex-shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            {plan.id !== currentPlan && (
              <Button
                className="w-full"
                variant={plan.popular ? "default" : "outline"}
                size="default"
              >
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
  dailyReminder: boolean;
  setDailyReminder: (value: boolean) => void;
  weeklyDigest: boolean;
  setWeeklyDigest: (value: boolean) => void;
}

function NotificationsSection({
  notifications,
  setNotifications,
  dailyReminder,
  setDailyReminder,
  weeklyDigest,
  setWeeklyDigest,
}: NotificationsSectionProps) {
  return (
    <>
      {/* Section Header - Premium spacing */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-kaika-lavender-50 flex items-center justify-center">
          <Bell className="w-5 h-5 text-kaika-lavender-600" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-kaika-slate-900 tracking-tight">Notifications</h2>
          <p className="text-sm text-kaika-slate-500 mt-1">Configure tes préférences de notifications</p>
        </div>
      </div>

      <div className="space-y-6 max-w-2xl">
        <ToggleOption
          label="Notifications push"
          description="Recevoir des notifications sur ton appareil"
          checked={notifications}
          onChange={setNotifications}
        />
        <ToggleOption
          label="Rappel quotidien"
          description="Un rappel pour écrire dans ton journal"
          checked={dailyReminder}
          onChange={setDailyReminder}
        />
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

interface AppearanceSectionProps {
  theme: string;
  setTheme: (value: string) => void;
}

function AppearanceSection({ theme, setTheme }: AppearanceSectionProps) {
  return (
    <>
      {/* Section Header - Premium spacing */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-kaika-peach-50 flex items-center justify-center">
          <Palette className="w-5 h-5 text-kaika-peach-600" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-kaika-slate-900 tracking-tight">Apparence</h2>
          <p className="text-sm text-kaika-slate-500 mt-1">Personnalise l&apos;apparence de l&apos;application</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mb-6">
        <ThemeOption
          label="Clair"
          value="light"
          selected={theme === "light"}
          onClick={() => setTheme("light")}
          preview={
            <div className="w-full h-16 bg-white rounded-xl border border-kaika-slate-200/60 flex items-end p-3 gap-2 shadow-soft">
              <div className="w-8 h-5 bg-kaika-lavender-200 rounded-lg" />
              <div className="w-6 h-7 bg-kaika-peach-200 rounded-lg" />
              <div className="w-7 h-4 bg-kaika-mint-200 rounded-lg" />
            </div>
          }
        />
        <ThemeOption
          label="Sombre"
          value="dark"
          selected={theme === "dark"}
          onClick={() => setTheme("dark")}
          preview={
            <div className="w-full h-16 bg-slate-800 rounded-xl border border-slate-700/60 flex items-end p-3 gap-2 shadow-soft">
              <div className="w-8 h-5 bg-kaika-lavender-400 rounded-lg" />
              <div className="w-6 h-7 bg-kaika-peach-400 rounded-lg" />
              <div className="w-7 h-4 bg-kaika-mint-400 rounded-lg" />
            </div>
          }
          disabled
        />
        <ThemeOption
          label="Système"
          value="system"
          selected={theme === "system"}
          onClick={() => setTheme("system")}
          preview={
            <div className="w-full h-16 rounded-xl border border-kaika-slate-200/60 flex overflow-hidden shadow-soft">
              <div className="w-1/2 bg-white flex items-end p-2 gap-1.5">
                <div className="w-4 h-3 bg-kaika-lavender-200 rounded-md" />
                <div className="w-3 h-4 bg-kaika-peach-200 rounded-md" />
              </div>
              <div className="w-1/2 bg-slate-800 flex items-end p-2 gap-1.5">
                <div className="w-4 h-3 bg-kaika-lavender-400 rounded-md" />
                <div className="w-3 h-4 bg-kaika-peach-400 rounded-md" />
              </div>
            </div>
          }
          disabled
        />
      </div>
      <p className="text-sm text-kaika-slate-500 font-medium">
        🔒 Les thèmes sombre et système sont disponibles avec le plan Pro
      </p>
    </>
  );
}

function PrivacySection() {
  return (
    <>
      {/* Section Header - Premium spacing */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-kaika-slate-50 flex items-center justify-center">
          <Shield className="w-5 h-5 text-kaika-slate-600" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-kaika-slate-900 tracking-tight">Données & Confidentialité</h2>
          <p className="text-sm text-kaika-slate-500 mt-1">Gère tes données et ta confidentialité</p>
        </div>
      </div>

      <div className="space-y-3 max-w-2xl">
        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
          <Link
            href="/privacy"
            className="w-full flex items-center justify-between p-5 bg-kaika-slate-50/60 rounded-xl hover:bg-kaika-slate-100/60 transition-all duration-200 group border border-kaika-slate-200/40 hover:border-kaika-slate-300/60"
          >
            <div className="flex items-center gap-3">
              <ExternalLink className="w-5 h-5 text-kaika-slate-500" />
              <span className="text-kaika-slate-700 font-medium">Exporter mes données</span>
            </div>
            <ChevronRight className="w-5 h-5 text-kaika-slate-400 group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
        </motion.div>
        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
          <Link
            href="/privacy"
            className="w-full flex items-center justify-between p-5 bg-kaika-slate-50/60 rounded-xl hover:bg-kaika-slate-100/60 transition-all duration-200 group border border-kaika-slate-200/40 hover:border-kaika-slate-300/60"
          >
            <div className="flex items-center gap-3">
              <ExternalLink className="w-5 h-5 text-kaika-slate-500" />
              <span className="text-kaika-slate-700 font-medium">Politique de confidentialité</span>
            </div>
            <ChevronRight className="w-5 h-5 text-kaika-slate-400 group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
        </motion.div>
        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
          <Link
            href="/terms"
            className="w-full flex items-center justify-between p-5 bg-kaika-slate-50/60 rounded-xl hover:bg-kaika-slate-100/60 transition-all duration-200 group border border-kaika-slate-200/40 hover:border-kaika-slate-300/60"
          >
            <div className="flex items-center gap-3">
              <ExternalLink className="w-5 h-5 text-kaika-slate-500" />
              <span className="text-kaika-slate-700 font-medium">Conditions d&apos;utilisation</span>
            </div>
            <ChevronRight className="w-5 h-5 text-kaika-slate-400 group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
        </motion.div>
      </div>
    </>
  );
}

interface DangerSectionProps {
  showDeleteDialog: boolean;
  setShowDeleteDialog: (value: boolean) => void;
  handleDeleteAccount: () => void;
}

function DangerSection({
  setShowDeleteDialog,
}: {
  setShowDeleteDialog: (value: boolean) => void;
}) {
  return (
    <>
      {/* Section Header - Premium spacing */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
          <Trash2 className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-red-700 tracking-tight">Zone de danger</h2>
          <p className="text-sm text-red-500 mt-1">Actions irréversibles</p>
        </div>
      </div>

      <div className="max-w-2xl space-y-6 p-6 bg-red-50/40 rounded-2xl border border-red-200/60">
        <p className="text-red-700 text-base font-medium leading-relaxed">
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
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-2xl font-semibold text-kaika-slate-900">
            Passer au plan {selectedPlan?.name}
          </DialogTitle>
          <DialogDescription className="text-base text-kaika-slate-600 leading-relaxed">
            Tu es sur le point de changer ton abonnement pour le plan <span className="font-semibold text-kaika-slate-900">{selectedPlan?.name}</span> à <span className="font-semibold text-kaika-slate-900">{selectedPlan?.price}{selectedPlan?.period}</span>.
          </DialogDescription>
        </DialogHeader>
        <div className="py-6">
          <div className="p-6 bg-kaika-lavender-50/60 rounded-2xl border border-kaika-lavender-200/60">
            <h4 className="font-semibold text-kaika-slate-900 mb-4 text-base">Ce plan inclut :</h4>
            <ul className="space-y-3">
              {selectedPlan?.features.map((feature: string, i: number) => (
                <li key={i} className="flex items-center gap-3 text-sm text-kaika-slate-700">
                  <Check className="w-5 h-5 text-kaika-mint-500 flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <DialogFooter className="gap-3">
          <Button variant="outline" onClick={() => setShowUpgradeDialog(false)}>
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
  handleDeleteAccount: () => void;
}

function DeleteAccountDialog({
  showDeleteDialog,
  setShowDeleteDialog,
  handleDeleteAccount,
}: DeleteAccountDialogProps) {
  return (
    <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-2xl font-semibold text-red-700">
            Supprimer ton compte ?
          </DialogTitle>
          <DialogDescription className="text-base text-kaika-slate-600 leading-relaxed">
            Cette action est irréversible. Toutes tes entrées de journal, classeurs et données personnelles seront définitivement supprimés.
          </DialogDescription>
        </DialogHeader>
        <div className="py-6 space-y-4">
          <div className="p-5 bg-red-50/60 rounded-xl border border-red-200/60">
            <p className="text-sm font-medium text-red-700 mb-3">
              Pour confirmer, tape &quot;SUPPRIMER&quot; ci-dessous :
            </p>
            <Input
              className="mt-2"
              placeholder="SUPPRIMER"
            />
          </div>
        </div>
        <DialogFooter className="gap-3">
          <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
            Annuler
          </Button>
          <Button variant="destructive" onClick={handleDeleteAccount}>
            Supprimer définitivement
          </Button>
        </DialogFooter>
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

function ToggleOption({ label, description, checked, onChange }: ToggleOptionProps) {
  return (
    <div className="flex items-center justify-between p-5 rounded-xl border border-kaika-slate-200/60 bg-white/60 hover:bg-white hover:border-kaika-slate-300/60 transition-all duration-200">
      <div className="flex-1 pr-6">
        <p className="font-semibold text-kaika-slate-900 mb-1">{label}</p>
        <p className="text-sm text-kaika-slate-500 leading-relaxed">{description}</p>
      </div>
      <motion.button
        onClick={() => onChange(!checked)}
        className={cn(
          "relative w-14 h-8 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-kaika-lavender-300 focus:ring-offset-2",
          checked ? "bg-kaika-lavender-500 shadow-soft" : "bg-kaika-slate-200"
        )}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-md"
          animate={{ left: checked ? "calc(100% - 28px)" : "4px" }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </motion.button>
    </div>
  );
}

interface ThemeOptionProps {
  label: string;
  value: string;
  selected: boolean;
  onClick: () => void;
  preview: React.ReactNode;
  disabled?: boolean;
}

function ThemeOption({ label, selected, onClick, preview, disabled }: ThemeOptionProps) {
  return (
    <motion.button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={cn(
        "flex-1 p-4 rounded-2xl border-2 transition-all duration-200 bg-white",
        selected
          ? "border-kaika-lavender-400 bg-kaika-lavender-50/60 shadow-soft"
          : "border-kaika-slate-200/60 hover:border-kaika-lavender-300/60 hover:shadow-soft",
        disabled && "opacity-50 cursor-not-allowed"
      )}
      whileHover={!disabled ? { scale: 1.02, y: -2 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
    >
      {preview}
      <div className="mt-4">
        <p className={cn(
          "text-sm font-semibold",
          selected ? "text-kaika-lavender-700" : "text-kaika-slate-700"
        )}>
          {label}
        </p>
        {disabled && (
          <p className="text-xs text-kaika-slate-400 mt-1 font-medium">Pro</p>
        )}
      </div>
    </motion.button>
  );
}
