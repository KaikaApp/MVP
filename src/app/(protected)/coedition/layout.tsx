"use client";

import { useEffect } from "react";
import { useCoeditionStore } from "@/lib/stores/coedition";

export default function CoeditionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialize = useCoeditionStore((state) => state.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Le fond et les rôles de couleur viennent de la racine M3 de l'app.
  return <div className="relative text-m3-on-surface">{children}</div>;
}
