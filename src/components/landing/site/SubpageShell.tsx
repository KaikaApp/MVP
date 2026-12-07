"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { BackToTopFab } from "./BackToTopFab";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/**
 * Coque M3 Expressive des pages liées depuis le footer (légal, CGU, confidentialité,
 * contact) : même barre flottante que la landing (`SiteHeader`, sans ancres de
 * sections, avec bouton Retour), footer et FAB de retour en haut.
 */
export function SubpageShell({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div id="top">
        <SiteHeader back={{ href: "/", label: "Retour" }} />

        <main id="contenu" tabIndex={-1} className="px-4 outline-none pb-20 pt-28 sm:px-6 sm:pt-32">{children}</main>

        <SiteFooter />
        <BackToTopFab threshold={0.6} />
      </div>
    </MotionConfig>
  );
}
