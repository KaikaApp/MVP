"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BinderView } from "@/components/binders/BinderView";
import { AnimatedPage } from "@/components/app/animated-page";
import { useBindersStore, useBindersActions } from "@/lib/stores/binders";
import { Loader2 } from "lucide-react";

// Vérifie si une chaîne est un UUID valide
function isUUID(str: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

export default function BinderDetailPage() {
  const params = useParams();
  const paramValue = params.id as string;
  
  const { binders } = useBindersStore();
  const { fetchBinders, fetchBinderBySlug } = useBindersActions();
  
  const [binderId, setBinderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const resolveBinderId = async () => {
      setLoading(true);
      setError(null);

      // Si c'est un UUID, on l'utilise directement
      if (isUUID(paramValue)) {
        setBinderId(paramValue);
        setLoading(false);
        return;
      }

      // Sinon, c'est un slug - on cherche le binder
      // D'abord, vérifie si on a déjà les binders en cache
      let binder = binders.find(b => b.slug === paramValue);
      
      if (!binder) {
        // Charge les binders si pas encore fait
        if (binders.length === 0) {
          await fetchBinders();
          // Rechecke après le fetch
          const freshBinders = useBindersStore.getState().binders;
          binder = freshBinders.find(b => b.slug === paramValue);
        }
      }

      if (!binder) {
        // Essaie de récupérer directement par slug depuis Supabase
        const fetchedBinder = await fetchBinderBySlug(paramValue);
        if (fetchedBinder) {
          binder = fetchedBinder;
        }
      }

      if (binder) {
        setBinderId(binder.id);
      } else {
        setError("Classeur introuvable");
      }
      
      setLoading(false);
    };

    resolveBinderId();
  }, [paramValue, binders, fetchBinders, fetchBinderBySlug]);

  if (loading) {
    return (
      <AnimatedPage>
        <div className="flex h-[calc(100vh-12rem)] items-center justify-center" role="status">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-m3-primary" aria-hidden="true" />
            <p className="type-body-l text-m3-on-surface-variant">Chargement du classeur...</p>
          </div>
        </div>
      </AnimatedPage>
    );
  }

  if (error || !binderId) {
    return (
      <AnimatedPage>
        <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
          <div className="max-w-md text-center">
            <p className="mb-2 type-headline-s text-m3-on-surface">
              {error || "Classeur introuvable"}
            </p>
            <p className="type-body-l text-m3-on-surface-variant">
              Ce classeur n'existe pas ou vous n'avez pas les droits pour y accéder.
            </p>
          </div>
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <BinderView binderId={binderId} />
    </AnimatedPage>
  );
}
