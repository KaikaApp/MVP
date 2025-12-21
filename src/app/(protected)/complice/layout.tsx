"use client";

import { useEffect } from "react";
import { useCompliceStore } from "@/lib/stores/complice";

export default function CompliceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialize = useCompliceStore((state) => state.initialize);
  const subscribeToPresence = useCompliceStore((state) => state.subscribeToPresence);
  const duo = useCompliceStore((state) => state.duo);

  // Initialiser le store au montage
  useEffect(() => {
    initialize();
  }, [initialize]);

  // S'abonner à la présence temps réel
  useEffect(() => {
    if (duo?.status === "active") {
      const unsubscribe = subscribeToPresence();
      return unsubscribe;
    }
  }, [duo?.status, subscribeToPresence]);

  return (
    <div className="min-h-screen">
      {/* Fond dégradé spécifique Complice */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-cream-50 via-rose-50/40 to-lilas-50/40" />
      
      {/* Effet de lueur douce */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-dusty/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-lilas-300/10 rounded-full blur-3xl" />
      </div>

      {children}
    </div>
  );
}

