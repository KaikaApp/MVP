"use client";

import { Suspense } from "react";
import { NavigationLoadingProvider } from "@/contexts/navigation-loading-context";
import { NavigationLoadingInner } from "./navigation-loading";

export function NavigationLoadingWrapper() {
  return (
    <NavigationLoadingProvider>
      <Suspense fallback={null}>
        <NavigationLoadingInner />
      </Suspense>
    </NavigationLoadingProvider>
  );
}











