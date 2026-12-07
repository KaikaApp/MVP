/**
 * Point d'entrée partagé du système Material 3 Expressive de Kaika
 * (landing, pages publiques, authentification et app connectée).
 *
 * Les sources historiques restent dans `src/components/landing/m3/` (aucun
 * import de la landing n'est cassé) ; l'app connectée importe d'ici.
 * Les tokens CSS s'importent depuis `@/components/landing/m3/tokens.css`,
 * complétés pour l'app par `./app.css`.
 */
export * from "@/components/landing/m3";
export { M3Root } from "@/components/landing/m3/M3Root";
export {
  useLandingTheme as useM3Theme,
  ThemeToggle,
  ThemeSegmented,
  type ThemePref,
  type LandingTheme as M3Theme,
} from "@/components/landing/m3/theme";
export {
  LANDING_ROOT_ID as M3_ROOT_ID,
  THEME_ATTR as M3_THEME_ATTR,
  THEME_STORAGE_KEY as M3_THEME_STORAGE_KEY,
} from "@/components/landing/m3/theme-script";
export { ShapeBadge, IconButton, Skeleton, PageHeader, StatTile, enterUp, type ShapeTone } from "./app-kit";
