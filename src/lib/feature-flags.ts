/**
 * Feature Flags System for Kaika
 * 
 * Ce module centralise la gestion des fonctionnalités disponibles
 * selon le mode de l'application (MVP ou Full).
 * 
 * En mode MVP, seules les fonctionnalités essentielles sont accessibles :
 * - Notes (notes, notes/new, notes/[id] ; /journal redirige vers /notes)
 * - Idées d'écriture (ideas)
 * - Profil public (u/[id])
 * - Journal quotidien (daily)
 * - Classeurs (binders)
 * - Kaidex v1 (animal totem)
 * - Atelier v1 (thèmes uniquement)
 * - Dashboard
 * - Profil utilisateur (settings)
 */

import { KAIKA_PLUS_OFFERED } from "@/lib/shared/premium-status";

// Mode de l'application
export type AppMode = "mvp" | "full";

// Configuration actuelle - changer ici pour basculer entre MVP et Full
export const APP_MODE: AppMode = "full";

// Liste des fonctionnalités
export type Feature =
  // MVP Features
  | "dashboard"
  | "notes"
  | "ideas"
  | "public_profile"
  | "daily"
  | "journal"
  | "binders"
  | "kaidex"
  | "atelier"
  | "atelier_themes"
  | "settings"
  // Non-MVP Features
  | "story"
  | "fables"
  | "complice"
  | "coedition"
  | "sos"
  | "emma"
  | "admin"
  | "atelier_stickers"
  | "atelier_totems"
  | "atelier_packs"
  | "atelier_inventory"
  | "premium"
  | "export_advanced";

// Configuration des features par mode
const FEATURE_CONFIG: Record<AppMode, Set<Feature>> = {
  mvp: new Set([
    "dashboard",
    "notes",
    "ideas",
    "public_profile",
    "daily",
    "journal",
    "binders",
    "kaidex",
    "atelier",
    "atelier_themes",
    "settings",
  ]),
  full: new Set([
    // Toutes les features
    "dashboard",
    "notes",
    "ideas",
    "public_profile",
    "daily",
    "journal",
    "binders",
    "kaidex",
    "atelier",
    "atelier_themes",
    "settings",
    "story",
    "fables",
    "complice",
    "coedition",
    "sos",
    "emma",
    "admin",
    "atelier_stickers",
    "atelier_totems",
    "atelier_packs",
    "atelier_inventory",
    "premium",
    "export_advanced",
  ]),
};

/**
 * Vérifie si une fonctionnalité est activée
 */
export function isFeatureEnabled(feature: Feature): boolean {
  // Kaika+ n'apparaît que s'il est en vente (voir `KAIKA_PLUS_OFFERED`).
  if (feature === "premium" && !KAIKA_PLUS_OFFERED) return false;
  return FEATURE_CONFIG[APP_MODE].has(feature);
}

/**
 * Vérifie si le mode actuel est MVP
 */
export function isMvpMode(): boolean {
  return APP_MODE === "mvp";
}

/**
 * Vérifie si le mode actuel est Full
 */
export function isFullMode(): boolean {
  return APP_MODE === "full";
}

// Routes MVP autorisées (patterns)
export const MVP_ROUTES: string[] = [
  // Public
  "/",
  "/contact",
  "/privacy",
  "/legal",
  "/terms",
  // Auth
  "/auth/login",
  "/auth/register",
  "/auth/reset-password",
  "/auth/callback",
  // MVP Protected
  "/dashboard",
  "/notes",
  "/ideas",
  "/u",
  "/daily",
  "/journal",
  "/binders",
  "/kaidex",
  "/atelier",
  "/atelier/themes",
  "/settings",
];

// Routes non-MVP (à bloquer)
export const NON_MVP_ROUTES: string[] = [
  "/story",
  "/fables",
  "/complice",
  "/coedition",
  "/sos",
  "/emma",
  "/atelier/stickers",
  "/atelier/totems",
  "/atelier/packs",
  "/atelier/inventory",
];

/**
 * Vérifie si une route est autorisée en mode MVP
 */
export function isRouteAllowed(pathname: string): boolean {
  if (isFullMode()) return true;

  // Vérifier les routes autorisées
  for (const route of MVP_ROUTES) {
    // Route exacte
    if (pathname === route) return true;
    // Route avec sous-chemins (ex: /daily/2024-01-15)
    if (pathname.startsWith(route + "/")) return true;
  }

  // API routes - autoriser celles nécessaires au MVP
  if (pathname.startsWith("/api/")) {
    const mvpApiRoutes = [
      "/api/auth/",
    ];
    return mvpApiRoutes.some(r => pathname.startsWith(r));
  }

  return false;
}

/**
 * Vérifie si une route doit être bloquée en mode MVP
 */
export function isRouteBlocked(pathname: string): boolean {
  if (isFullMode()) return false;

  for (const route of NON_MVP_ROUTES) {
    if (pathname === route || pathname.startsWith(route + "/")) {
      return true;
    }
  }

  return false;
}

/**
 * Obtient la feature associée à une route
 */
export function getFeatureFromRoute(pathname: string): Feature | null {
  if (pathname.startsWith("/story")) return "story";
  if (pathname.startsWith("/fables")) return "fables";
  if (pathname.startsWith("/complice")) return "complice";
  if (pathname.startsWith("/coedition")) return "coedition";
  if (pathname.startsWith("/sos")) return "sos";
  if (pathname.startsWith("/emma")) return "emma";
  if (pathname.startsWith("/admin")) return "admin";
  if (pathname.startsWith("/notes")) return "notes";
  if (pathname.startsWith("/ideas")) return "ideas";
  if (pathname === "/u" || pathname.startsWith("/u/")) return "public_profile";
  if (pathname.startsWith("/atelier/stickers")) return "atelier_stickers";
  if (pathname.startsWith("/atelier/totems")) return "atelier_totems";
  if (pathname.startsWith("/atelier/packs")) return "atelier_packs";
  if (pathname.startsWith("/atelier/inventory")) return "atelier_inventory";
  if (pathname.startsWith("/atelier/themes")) return "atelier_themes";
  if (pathname.startsWith("/atelier")) return "atelier";
  if (pathname.startsWith("/dashboard")) return "dashboard";
  if (pathname.startsWith("/daily")) return "daily";
  if (pathname.startsWith("/journal")) return "journal";
  if (pathname.startsWith("/binders")) return "binders";
  if (pathname.startsWith("/kaidex")) return "kaidex";
  if (pathname.startsWith("/settings")) return "settings";
  return null;
}

/**
 * Hook-friendly helper pour utilisation dans les composants
 */
export const FeatureFlags = {
  isEnabled: isFeatureEnabled,
  isMvpMode,
  isFullMode,
  isRouteAllowed,
  isRouteBlocked,
  getFeatureFromRoute,
  mode: APP_MODE,
};

export default FeatureFlags;
