"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface NavigationLoadingContextType {
  startLoading: () => void;
  stopLoading: () => void;
  isLoading: boolean;
}

export const NavigationLoadingContext = createContext<NavigationLoadingContextType | undefined>(undefined);

export function NavigationLoadingProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);

  const startLoading = () => {
    setIsLoading(true);
  };

  const stopLoading = () => {
    setIsLoading(false);
  };

  return (
    <NavigationLoadingContext.Provider value={{ startLoading, stopLoading, isLoading }}>
      {children}
    </NavigationLoadingContext.Provider>
  );
}

export function useNavigationLoading() {
  const context = useContext(NavigationLoadingContext);
  // Retourner des valeurs par défaut si le contexte n'est pas disponible (SSR)
  if (context === undefined) {
    return {
      startLoading: () => {},
      stopLoading: () => {},
      isLoading: false,
    };
  }
  return context;
}
