"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth";
import { AppShell } from "@/components/app/app-shell";
import { EmmaWidget } from "@/components/emma";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { M3Root } from "@/components/m3";
import { NowPlayingBar } from "@/components/ambiance/now-playing-bar";
import "@/components/landing/m3/tokens.css";
import "@/components/m3/app.css";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { initialize } = useAuthStore();
  
  // Emma est désactivée en mode MVP
  const showEmma = isFeatureEnabled("emma");

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <>
      {/* Racine Material 3 Expressive partagée avec la landing (thème clair/sombre commun) */}
      <M3Root>
        <AppShell>{children}</AppShell>
        {/* Ambiance sonore : une seule lecture, qui suit la navigation */}
        <NowPlayingBar />
      </M3Root>
      {showEmma && <EmmaWidget />}
    </>
  );
}














