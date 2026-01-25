"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth";
import { AppShell } from "@/components/app/app-shell";
import { EmmaWidget } from "@/components/emma";
import { isFeatureEnabled } from "@/lib/feature-flags";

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
      <AppShell>{children}</AppShell>
      {showEmma && <EmmaWidget />}
    </>
  );
}














