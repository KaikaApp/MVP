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
import { Button } from "@/components/m3/ui/button";
import { MorphShape, ShapeBadge, enterUp, spatialFast } from "@/components/m3";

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

  const cardClass = "rounded-[28px] bg-m3-surface-container-low p-8 text-m3-on-surface";

  const spinner = (label: string) => (
    <div className={`${cardClass} text-center`} role="status" aria-live="polite">
      <div className="relative mx-auto mb-5 h-16 w-16 text-m3-on-primary-container">
        <MorphShape
          cycle={["cookie9", "flower", "cookie6", "circle"]}
          interval={1400}
          spin={45}
          className="absolute inset-0 h-full w-full"
          pathClassName="fill-m3-primary-container"
        >
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </MorphShape>
      </div>
      <p className="type-body-l text-m3-on-surface-variant">{label}</p>
    </div>
  );

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <motion.div className="w-full max-w-md" {...enterUp(0, 20)}>
        {/* État: Chargement */}
        {status === "loading" && spinner("Chargement de l'invitation...")}

        {/* État: Prêt à rejoindre */}
        {status === "ready" && invite && (
          <div className={cardClass}>
            <div className="mb-6 text-center">
              <motion.div className="mx-auto mb-4 w-fit" initial="rest" animate="rest" whileHover="hover">
                <ShapeBadge shape="cookie9" tone="primary" className="h-16 w-16">
                  <Users className="h-7 w-7" aria-hidden="true" />
                </ShapeBadge>
              </motion.div>
              <h1 className="mb-2 type-headline-m text-m3-on-surface">
                Invitation à collaborer
              </h1>
              <p className="type-body-l text-m3-on-surface-variant">
                Vous avez été invité à rejoindre un projet
              </p>
            </div>

            <div className="mb-6 rounded-[20px] bg-m3-surface-container-high p-5">
              <h2 className="mb-1 type-title-m text-m3-on-surface">
                {invite.project.title}
              </h2>
              {invite.project.description && (
                <p className="mb-3 type-body-m text-m3-on-surface-variant">
                  {invite.project.description}
                </p>
              )}
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 items-center rounded-full bg-m3-secondary-container px-3 type-label-m text-m3-on-secondary-container">
                  {PERMISSION_LABELS[invite.permission]}
                </span>
              </div>
            </div>

            {isAuthenticated ? (
              <Button type="button" size="lg" onClick={handleJoin} className="w-full">
                <span>Rejoindre le projet</span>
                <ArrowRight aria-hidden="true" />
              </Button>
            ) : (
              <div className="space-y-3">
                <p className="text-center type-body-m text-m3-on-surface-variant">
                  Connectez-vous pour rejoindre ce projet
                </p>
                <Button asChild size="lg" className="w-full">
                  <Link href={`/auth/login?redirect=/coedition/join/${token}`}>
                    Se connecter
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full">
                  <Link href={`/auth/register?redirect=/coedition/join/${token}`}>
                    Créer un compte
                  </Link>
                </Button>
              </div>
            )}
          </div>
        )}

        {/* État: En cours de jonction */}
        {status === "joining" && spinner("Jonction au projet en cours...")}

        {/* État: Succès */}
        {status === "success" && (
          <div className={`${cardClass} text-center`} role="status" aria-live="polite">
            <motion.div
              className="mx-auto mb-4 w-fit"
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={spatialFast}
            >
              <ShapeBadge shape="sunny" tone="success" className="h-20 w-20">
                <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
              </ShapeBadge>
            </motion.div>
            <h2 className="mb-2 type-headline-s text-m3-on-surface">
              Bienvenue dans l&apos;équipe !
            </h2>
            <p className="mb-4 type-body-l text-m3-on-surface-variant">
              Vous avez rejoint le projet avec succès
            </p>
            <div className="flex items-center justify-center gap-2 text-m3-primary">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span className="type-label-l">Redirection...</span>
            </div>
          </div>
        )}

        {/* État: Erreur */}
        {status === "error" && (
          <div className={`${cardClass} text-center`} role="alert">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-m3-error-container text-m3-on-error-container">
              <XCircle className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 className="mb-2 type-headline-s text-m3-on-surface">
              Invitation invalide
            </h2>
            <p className="mb-6 type-body-l text-m3-on-surface-variant">
              {error || "Cette invitation n'existe pas ou a expiré"}
            </p>
            <Button asChild variant="secondary">
              <Link href="/coedition">
                <FileText aria-hidden="true" />
                <span>Mes projets</span>
              </Link>
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
