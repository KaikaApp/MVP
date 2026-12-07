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
    <div className="relative isolate">
      {/* Ambiance Complice : deux halos tonaux très doux derrière le contenu */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-m3-primary-container/40 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-m3-secondary-container/40 blur-3xl" />
      </div>

      {children}
    </div>
  );
}
