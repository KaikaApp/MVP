import { DM_Serif_Display, Outfit } from "next/font/google";

// Police pour les titres - Élégante, féminine avec des courbes douces
export const serifDisplay = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif-display",
  preload: true,
  fallback: ["Georgia", "serif"],
});

// Police pour le corps - Moderne, lisible et raffinée
export const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
  preload: true,
  fallback: ["system-ui", "sans-serif"],
  weight: ["300", "400", "500", "600", "700"],
});

// Export legacy pour compatibilité
export const plusJakarta = outfit;
