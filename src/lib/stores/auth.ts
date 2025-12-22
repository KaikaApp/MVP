import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { useShallow } from "zustand/react/shallow";

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  oauthLoading: 'google' | 'apple' | null;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, firstName?: string, lastName?: string) => Promise<{ success: boolean; error?: string; hasSession?: boolean }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signInWithApple: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,
  oauthLoading: null,
  
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  signIn: async (email, password) => {
    // #region agent log
    console.log('[DEBUG-H1] signIn called with email:', email?.substring(0,3) + '***');
    fetch('http://127.0.0.1:7244/ingest/0732d9b3-f95e-4664-b66e-39d12ae05d37',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth.ts:signIn:entry',message:'signIn function entry',data:{hasEmail:!!email},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1'})}).catch(()=>{});
    // #endregion
    
    const supabase = createClient();
    set({ loading: true, error: null });
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      set({ loading: false, error: error.message });
      return { success: false, error: error.message };
    }

    set({ user: data.user, loading: false });

    // Vérifier si c'est un nouvel utilisateur (créé il y a moins de 5 minutes)
    // Si oui, envoyer l'email de bienvenue au lieu de la notification de connexion
    if (data.user?.email) {
      const userCreatedAt = new Date(data.user.created_at);
      const now = new Date();
      const minutesSinceCreation = (now.getTime() - userCreatedAt.getTime()) / (1000 * 60);
      const isNewUser = minutesSinceCreation < 5; // Utilisateur créé il y a moins de 5 minutes

      if (isNewUser && data.user.email_confirmed_at) {
        // Nouvel utilisateur qui vient de confirmer son email : envoyer l'email de bienvenue
        fetch("/api/auth/welcome", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: data.user.email,
            name: data.user.user_metadata?.name || data.user.user_metadata?.full_name,
          }),
        }).catch((error) => {
          console.error("Erreur lors de l'envoi de l'email de bienvenue:", error);
        });
      } else {
        // Utilisateur existant : envoyer la notification de connexion
        fetch("/api/auth/login-notification", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: data.user.email,
            name: data.user.user_metadata?.name || data.user.user_metadata?.full_name,
          }),
        }).catch((error) => {
          console.error("Erreur lors de l'envoi de la notification de connexion:", error);
        });
      }
    }

    return { success: true };
  },

  signUp: async (email, password, firstName, lastName) => {
    const supabase = createClient();
    set({ loading: true, error: null });

    try {
      // Préparer les métadonnées utilisateur
      const fullName = firstName && lastName 
        ? `${firstName} ${lastName}`.trim()
        : firstName || lastName || email.split("@")[0];

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName || "",
            last_name: lastName || "",
            full_name: fullName,
            name: fullName,
          },
        },
      });

      if (error) {
        console.error("Erreur Supabase lors de l'inscription:", error);
        set({ loading: false, error: error.message });
        return { success: false, error: error.message };
      }

      // Vérifier si l'utilisateur a été créé
      if (!data.user) {
        const errorMsg = "L'utilisateur n'a pas pu être créé";
        console.error(errorMsg);
        set({ loading: false, error: errorMsg });
        return { success: false, error: errorMsg };
      }

      // Vérifier et créer le profil utilisateur si le trigger a échoué
      // Le trigger devrait créer automatiquement le profil, mais on vérifie quand même
      // Utiliser la route API côté serveur pour contourner les problèmes de RLS
      try {
        // Attendre un peu pour laisser le trigger s'exécuter
        await new Promise(resolve => setTimeout(resolve, 500));

        // Vérifier si le profil existe
        const { error: profileError } = await supabase
          .from("user_profiles")
          .select("id")
          .eq("user_id", data.user.id)
          .single();

        // Si le profil n'existe pas, utiliser la route API pour le créer
        if (profileError && (profileError.code === "PGRST116" || profileError.code === "42P01")) {
          console.log("Profil utilisateur non trouvé, création via API...");
          
          try {
            const response = await fetch("/api/auth/create-profile", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
            });

            if (!response.ok) {
              const errorData = await response.json();
              console.error("Erreur lors de la création du profil via API:", errorData);
              // Ne pas échouer l'inscription si le profil ne peut pas être créé
              // L'utilisateur pourra toujours se connecter et le profil pourra être créé plus tard
            } else {
              console.log("Profil utilisateur créé avec succès via API");
            }
          } catch (apiError) {
            console.error("Erreur lors de l'appel à l'API create-profile:", apiError);
            // Ne pas échouer l'inscription si l'API échoue
          }
        } else if (profileError) {
          console.error("Erreur lors de la vérification du profil:", profileError);
          // Ne pas échouer l'inscription pour cette erreur non critique
        } else {
          console.log("Profil utilisateur existe déjà");
        }
      } catch (profileCheckError) {
        console.error("Erreur lors de la vérification/création du profil:", profileCheckError);
        // Ne pas échouer l'inscription si la vérification du profil échoue
      }

      // Vérifier si l'utilisateur a une session active
      // Si session existe, l'utilisateur est automatiquement connecté
      const hasSession = !!data.session;
      
      set({ user: data.user, loading: false });

      // Ne pas envoyer l'email de bienvenue ici
      // Il sera envoyé lors de la première connexion après confirmation de l'email

      return { success: true, hasSession };
    } catch (unexpectedError: unknown) {
      console.error("Erreur inattendue lors de l'inscription:", unexpectedError);
      const errorMessage = unexpectedError instanceof Error ? unexpectedError.message : "Une erreur inattendue est survenue lors de l'inscription";
      set({ loading: false, error: errorMessage });
      return { success: false, error: errorMessage };
    }
  },

  signInWithGoogle: async () => {
    // #region agent log
    console.log('[DEBUG-H1] signInWithGoogle called');
    fetch('http://127.0.0.1:7244/ingest/0732d9b3-f95e-4664-b66e-39d12ae05d37',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth.ts:signInWithGoogle:entry',message:'signInWithGoogle function entry',data:{},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1'})}).catch(()=>{});
    // #endregion
    
    const supabase = createClient();
    set({ oauthLoading: 'google', error: null });

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'https://kaika.fr/auth/callback',
      },
    });

    if (error) {
      set({ oauthLoading: null, error: error.message });
      return { success: false, error: error.message };
    }

    return { success: true };
  },

  signInWithApple: async () => {
    const supabase = createClient();
    set({ oauthLoading: 'apple', error: null });

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: {
        redirectTo: 'https://kaika.fr/auth/callback',
      },
    });

    if (error) {
      set({ oauthLoading: null, error: error.message });
      return { success: false, error: error.message };
    }

    return { success: true };
  },

  signOut: async () => {
    const supabase = createClient();
    set({ loading: true });
    
    await supabase.auth.signOut();
    set({ user: null, loading: false });
  },

  resetPassword: async (email) => {
    const supabase = createClient();
    set({ loading: true, error: null });

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'https://kaika.fr/auth/reset-password',
    });

    if (error) {
      set({ loading: false, error: error.message });
      return { success: false, error: error.message };
    }

    set({ loading: false });
    return { success: true };
  },

  updatePassword: async (newPassword) => {
    const supabase = createClient();
    set({ loading: true, error: null });

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      set({ loading: false, error: error.message });
      return { success: false, error: error.message };
    }

    set({ loading: false });
    return { success: true };
  },

  initialize: async () => {
    const supabase = createClient();
    
    const { data: { user } } = await supabase.auth.getUser();
    set({ user, loading: false });

    // Listen for auth changes
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ user: session?.user ?? null });
    });
  },
}));

// Selectors optimisés pour éviter les re-renders inutiles
export const useUser = () => useAuthStore((state) => state.user);
export const useAuthLoading = () => useAuthStore((state) => state.loading);
export const useAuthError = () => useAuthStore((state) => state.error);

// Hook pour les données d'authentification
export const useAuthData = () => useAuthStore(
  useShallow((state) => ({
    user: state.user,
    loading: state.loading,
    error: state.error,
  }))
);

// Hook pour les actions d'authentification (ne cause pas de re-render)
export const useAuthActions = () => useAuthStore(
  useShallow((state) => ({
    signIn: state.signIn,
    signUp: state.signUp,
    signOut: state.signOut,
    signInWithGoogle: state.signInWithGoogle,
    signInWithApple: state.signInWithApple,
    resetPassword: state.resetPassword,
    updatePassword: state.updatePassword,
    initialize: state.initialize,
  }))
);
