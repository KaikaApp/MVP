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

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50/50 via-white to-violet-50/30">
      {children}
    </div>
  );
}

