import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { sendLoginNotificationEmail, sendWelcomeEmail } from "@/lib/email";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {
              // The `setAll` method was called from a Server Component.
              // This can be ignored if you have middleware refreshing user sessions.
            }
          },
        },
      }
    );

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error && data?.user) {
      // Vérifier et créer le profil utilisateur si nécessaire
      // Le trigger devrait créer automatiquement le profil, mais on vérifie quand même
      try {
        const { error: profileError } = await supabase
          .from("user_profiles")
          .select("id")
          .eq("user_id", data.user.id)
          .single();

        // Si le profil n'existe pas, le créer
        if (profileError && (profileError.code === "PGRST116" || profileError.code === "42P01")) {
          console.log("Profil utilisateur non trouvé après OAuth, création...");
          const firstName = data.user.user_metadata?.first_name || "";
          const lastName = data.user.user_metadata?.last_name || "";
          const displayName = 
            data.user.user_metadata?.full_name || 
            data.user.user_metadata?.name || 
            (firstName && lastName ? `${firstName} ${lastName}`.trim() : null) ||
            data.user.email?.split("@")[0] || 
            "Utilisateur";

          const { error: insertError } = await supabase
            .from("user_profiles")
            .insert({
              user_id: data.user.id,
              first_name: firstName || null,
              last_name: lastName || null,
              display_name: displayName,
            });

          if (insertError) {
            console.error("Erreur lors de la création du profil après OAuth:", insertError);
            // Ne pas bloquer la redirection si le profil ne peut pas être créé
          } else {
            console.log("Profil utilisateur créé avec succès après OAuth");
          }
        }
      } catch (profileCheckError) {
        console.error("Erreur lors de la vérification/création du profil après OAuth:", profileCheckError);
        // Ne pas bloquer la redirection si la vérification échoue
      }

      // Vérifier si c'est une première confirmation d'email (nouvel utilisateur)
      // Si l'email vient d'être confirmé et que le compte a été créé récemment, envoyer l'email de bienvenue
      if (data.user.email) {
        const userCreatedAt = new Date(data.user.created_at);
        const now = new Date();
        const minutesSinceCreation = (now.getTime() - userCreatedAt.getTime()) / (1000 * 60);
        const isNewUser = minutesSinceCreation < 10; // Utilisateur créé il y a moins de 10 minutes
        const justConfirmedEmail = data.user.email_confirmed_at && 
          new Date(data.user.email_confirmed_at).getTime() > now.getTime() - 60000; // Confirmé il y a moins d'1 minute

        if (isNewUser && justConfirmedEmail) {
          // Nouvel utilisateur qui vient de confirmer son email : envoyer l'email de bienvenue
          sendWelcomeEmail(
            data.user.email,
            data.user.user_metadata?.name || data.user.user_metadata?.full_name
          ).catch((error) => {
            console.error("Erreur lors de l'envoi de l'email de bienvenue:", error);
          });
        } else {
          // Utilisateur existant ou OAuth : envoyer la notification de connexion
          sendLoginNotificationEmail(
            data.user.email,
            data.user.user_metadata?.name || data.user.user_metadata?.full_name
          ).catch((error) => {
            console.error("Erreur lors de l'envoi de la notification de connexion:", error);
          });
        }
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/login?error=auth_callback_error`);
}



