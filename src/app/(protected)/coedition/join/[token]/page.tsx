"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Users, 
  Loader2, 
  CheckCircle2, 
  XCircle,
  ArrowRight,
  FileText
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { createClient } from "@/lib/supabase/client";
import { PERMISSION_LABELS, type Permission } from "@/lib/coedition/types";

interface InviteInfo {
  id: string;
  token: string;
  permission: Permission;
  project: {
    id: string;
    title: string;
    description: string | null;
    owner_id: string;
  };
}

export default function JoinProjectPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;
  
  const { joinProject, fetchProjects } = useCoeditionStore();
  
  const [status, setStatus] = useState<"loading" | "ready" | "joining" | "success" | "error">("loading");
  const [invite, setInvite] = useState<InviteInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Vérifier l'authentification et charger l'invitation
  useEffect(() => {
    async function loadInvite() {
      const supabase = createClient();
      
      // Vérifier l'authentification
      const { data: { user } } = await supabase.auth.getUser();
      setIsAuthenticated(!!user);

      // Charger les infos de l'invitation
      try {
        const response = await fetch(`/api/coedition/invites?token=${token}`);
        const result = await response.json();

        if (!response.ok) {
          setError(result.error || "Invitation invalide");
          setStatus("error");
          return;
        }

        setInvite(result.data);
        setStatus("ready");
      } catch {
        setError("Erreur lors du chargement de l'invitation");
        setStatus("error");
      }
    }

    loadInvite();
  }, [token]);

  const handleJoin = async () => {
    if (!isAuthenticated) {
      // Rediriger vers la connexion avec retour
      router.push(`/auth/login?redirect=/coedition/join/${token}`);
      return;
    }

    setStatus("joining");

    const result = await joinProject(token);

    if (result.success && result.projectId) {
      setStatus("success");
      await fetchProjects();
      
      // Rediriger vers le projet après un court délai
      setTimeout(() => {
        router.push(`/coedition/${result.projectId}`);
      }, 1500);
    } else {
      setError(result.error || "Erreur lors de la jonction au projet");
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        {/* État: Chargement */}
        {status === "loading" && (
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-cream-200 text-center">
            <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mx-auto mb-4" />
            <p className="text-text-muted">Chargement de l&apos;invitation...</p>
          </div>
        )}

        {/* État: Prêt à rejoindre */}
        {status === "ready" && invite && (
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-cream-200">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-display font-semibold text-text-primary mb-2">
                Invitation à collaborer
              </h1>
              <p className="text-text-muted">
                Vous avez été invité à rejoindre un projet
              </p>
            </div>

            <div className="bg-cream-50 rounded-2xl p-4 mb-6">
              <h2 className="font-semibold text-text-primary mb-1">
                {invite.project.title}
              </h2>
              {invite.project.description && (
                <p className="text-sm text-text-muted mb-3">
                  {invite.project.description}
                </p>
              )}
              <div className="flex items-center gap-2 text-sm">
                <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-lg font-medium">
                  {PERMISSION_LABELS[invite.permission]}
                </span>
              </div>
            </div>

            {isAuthenticated ? (
              <button
                onClick={handleJoin}
                className="w-full h-12 px-8 rounded-xl font-medium text-base text-white shadow-rose transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #c9a3ab 0%, #b38b94 50%, #a584d6 100%)" }}
              >
                <span>Rejoindre le projet</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-text-muted text-center">
                  Connectez-vous pour rejoindre ce projet
                </p>
                <Link
                  href={`/auth/login?redirect=/coedition/join/${token}`}
                  className="block w-full h-12 px-8 rounded-xl font-medium text-base text-white shadow-rose transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] text-center leading-[3rem]"
                  style={{ background: "linear-gradient(135deg, #c9a3ab 0%, #b38b94 50%, #a584d6 100%)" }}
                >
                  Se connecter
                </Link>
                <Link
                  href={`/auth/register?redirect=/coedition/join/${token}`}
                  className="block w-full h-12 px-8 rounded-xl font-medium text-base text-white shadow-rose transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] text-center leading-[3rem]"
                  style={{ background: "linear-gradient(135deg, #c9a3ab 0%, #b38b94 50%, #a584d6 100%)" }}
                >
                  Créer un compte
                </Link>
              </div>
            )}
          </div>
        )}

        {/* État: En cours de jonction */}
        {status === "joining" && (
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-cream-200 text-center">
            <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mx-auto mb-4" />
            <p className="text-text-muted">Jonction au projet en cours...</p>
          </div>
        )}

        {/* État: Succès */}
        {status === "success" && (
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-cream-200 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.5 }}
            >
              <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            </motion.div>
            <h2 className="text-xl font-display font-semibold text-text-primary mb-2">
              Bienvenue dans l&apos;équipe !
            </h2>
            <p className="text-text-muted mb-4">
              Vous avez rejoint le projet avec succès
            </p>
            <div className="flex items-center justify-center gap-2 text-indigo-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Redirection...</span>
            </div>
          </div>
        )}

        {/* État: Erreur */}
        {status === "error" && (
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-cream-200 text-center">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-display font-semibold text-text-primary mb-2">
              Invitation invalide
            </h2>
            <p className="text-text-muted mb-6">
              {error || "Cette invitation n'existe pas ou a expiré"}
            </p>
            <Link
              href="/coedition"
              className="inline-flex items-center gap-2 px-4 py-2 bg-cream-100 hover:bg-cream-200 text-text-primary rounded-xl font-medium transition-colors"
            >
              <FileText className="w-5 h-5" />
              <span>Mes projets</span>
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}


