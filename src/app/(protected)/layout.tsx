"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth";
import { AppShell } from "@/components/app/app-shell";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return <AppShell>{children}</AppShell>;
}






