"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { X, Cookie } from "lucide-react";
import { LandingPageJsonLd } from "@/components/seo/landing-page-json-ld";

import {
  HeroSection,
  WhyKaikaSection,
  WelcomeSection,
  WritingSection,
  CompliceSection,
  SupportSection,
  FablesSection,
  KaidexSection,
  AtelierSection,
  CoeditionSection,
  SecuritySection,
  FinalCTASection,
} from "@/components/landing";
import { SiteFooter } from "@/components/landing/site/SiteFooter";
import { BackToTopFab } from "@/components/landing/site/BackToTopFab";
import { SiteHeader } from "@/components/landing/site/SiteHeader";
import { STORE_BUTTONS_VISIBLE } from "@/lib/shared/app-stores";
import { Button, MorphShape, effectsDefault, spatialDefault } from "@/components/landing/m3";

// Navigation items
const navItems = [
  { id: "why-kaika", label: "Pourquoi Kaika" },
  { id: "writing", label: "Écriture" },
  { id: "complice", label: "Complice" },
  { id: "support", label: "Soutien" },
  { id: "security", label: "Sécurité" },
  // Bloc « téléchargez l'app » : absent en production tant que l'app n'est pas sortie.
  ...(STORE_BUTTONS_VISIBLE ? [{ id: "telecharger", label: "L'app" }] : []),
];

export function LandingPage() {
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const reduce = useReducedMotion();

  // Scroll spy pour l'indicateur actif de la nav
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    for (const item of navItems) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    const top = document.getElementById("top");
    const onTop = new IntersectionObserver(([e]) => e.isIntersecting && setActiveSection(null), {
      rootMargin: "-45% 0px -50% 0px",
    });
    if (top) onTop.observe(top);
    return () => {
      observer.disconnect();
      onTop.disconnect();
    };
  }, []);

  // Cookie banner
  useEffect(() => {
    try {
      const consent = localStorage.getItem("kaika-cookie-consent");
      if (!consent) {
        const timer = setTimeout(() => setShowCookieBanner(true), 2500);
        return () => clearTimeout(timer);
      }
    } catch {
      /* stockage indisponible : pas de bannière */
    }
  }, []);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const setConsent = (value: "accepted" | "declined") => {
    try {
      localStorage.setItem("kaika-cookie-consent", value);
    } catch {
      /* ignore */
    }
    setShowCookieBanner(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div id="top">
        <LandingPageJsonLd />

        {/* ===== NAVIGATION (barre flottante M3, partagée avec les pages publiques) ===== */}
        <SiteHeader
          sections={navItems}
          activeSection={activeSection}
          onSectionClick={scrollToSection}
          onLogoClick={scrollToTop}
        />

        {/* ===== SECTIONS ===== */}
        <main id="contenu" tabIndex={-1} className="outline-none">
          <HeroSection onScrollToSection={scrollToSection} />
          <WhyKaikaSection />
          <WelcomeSection />
          <WritingSection />
          <CompliceSection />
          <SupportSection />
          <FablesSection />
          <KaidexSection />
          <AtelierSection />
          <CoeditionSection />
          <SecuritySection />
          <FinalCTASection />
        </main>

        <SiteFooter />

        <BackToTopFab />

        {/* ===== BANNIÈRE COOKIES ===== */}
        <AnimatePresence>
          {showCookieBanner && (
            <motion.div
              key="cookies"
              className="fixed inset-x-0 bottom-0 z-50 p-3 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-sm sm:p-0"
              initial={{ y: 140, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 140, opacity: 0, scale: 0.96 }}
              transition={{ y: spatialDefault, scale: spatialDefault, opacity: effectsDefault }}
              role="dialog"
              aria-label="Cookies"
            >
              <div className="rounded-m3-xl bg-m3-surface-container-high p-5 elev-3">
                <div className="mb-3 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <MorphShape
                      shape="cookie9"
                      cycle={reduce ? undefined : ["cookie9", "cookie12"]}
                      interval={1800}
                      spin={20}
                      className="h-11 w-11 text-m3-tertiary-container"
                    >
                      <Cookie className="h-5 w-5 text-m3-on-tertiary-container" aria-hidden="true" />
                    </MorphShape>
                    <h3 className="type-headline-s text-m3-on-surface">Cookies</h3>
                  </div>
                  <button
                    onClick={() => setShowCookieBanner(false)}
                    className="state-layer flex h-10 w-10 items-center justify-center rounded-full text-m3-on-surface-variant"
                    aria-label="Fermer"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                <p className="type-body-m mb-5 text-m3-on-surface-variant">
                  Nous utilisons des cookies pour améliorer votre expérience et personnaliser votre
                  parcours.
                </p>
                <div className="flex gap-2">
                  <Button onClick={() => setConsent("accepted")} size="s" className="flex-1">
                    Accepter
                  </Button>
                  <Button
                    onClick={() => setConsent("declined")}
                    variant="outlined"
                    size="s"
                    className="flex-1"
                  >
                    Refuser
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
