import type { ReactNode } from "react";
import { LANDING_ROOT_ID, themeInitScript } from "./theme-script";

/**
 * Racine M3 des pages publiques (landing et pages du footer). Composant serveur :
 * le script pose `data-landing-theme` avant le premier rendu (pas de flash) ;
 * suppressHydrationWarning couvre cet attribut ajouté côté client.
 * Le script est injecté en HTML brut pour que React ne rende pas lui-même de <script>.
 */
export function M3Root({ children }: { children: ReactNode }) {
  return (
    <div
      id={LANDING_ROOT_ID}
      className="m3 min-h-screen overflow-x-clip font-sans antialiased"
      suppressHydrationWarning
    >
      <div hidden dangerouslySetInnerHTML={{ __html: `<script>${themeInitScript}</script>` }} />
      <a
        href="#contenu"
        className="sr-only rounded-full bg-m3-primary px-5 py-3 type-label-l text-m3-on-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"
      >
        Aller au contenu
      </a>
      {children}
    </div>
  );
}
