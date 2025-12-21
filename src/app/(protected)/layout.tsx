"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth";
import { AppShell } from "@/components/app/app-shell";
import { EmmaWidget } from "@/components/emma";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <>
      <AppShell>{children}</AppShell>
      <EmmaWidget />
    </>
  );
}














