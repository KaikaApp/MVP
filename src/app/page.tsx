"use client";

import { motion, useScroll, useMotionValueEvent, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef, useState, useEffect, useMemo } from "react";
import { 
  Menu, 
  X, 
  ArrowUp,
  Cookie,
} from "lucide-react";
import { KaikaLogo } from "@/components/app/kaika-logo";
import { LandingPageJsonLd } from "@/components/seo/landing-page-json-ld";

// Import all sections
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

// Navigation items
const navItems = [
  { id: "why-kaika", label: "Pourquoi Kaika" },
  { id: "writing", label: "Écriture" },
  { id: "complice", label: "Complice" },
  { id: "support", label: "Soutien" },
  { id: "security", label: "Sécurité" },
];

// Footer links
const footerLinks = {
  product: [
    { label: "Fonctionnalités", href: "#writing" },
    { label: "Tarifs", href: "/auth/register" },
    { label: "Témoignages", href: "#why-kaika" },
  ],
  legal: [
    { label: "Mentions légales", href: "/legal" },
    { label: "Confidentialité", href: "/privacy" },
    { label: "CGU", href: "/terms" },
    { label: "Contact", href: "/contact" },
  ],
};

export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);

  // Scroll tracking
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setIsScrolled(latest > 0.02);
    setShowBackToTop(latest > 0.2);
  });

  // Mount effect
  useEffect(() => {
    setMounted(true);
  }, []);

  // Mouse tracking for cursor glow
  useEffect(() => {
    if (typeof window === "undefined" || isMobile) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isMobile]);

  // Check mobile and reduced motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const handleChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handleChange);
    
    return () => {
      window.removeEventListener("resize", checkMobile);
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  // Cookie banner
  useEffect(() => {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return;
    
    const consent = localStorage.getItem("kaika-cookie-consent");
    if (!consent) {
      const timer = setTimeout(() => setShowCookieBanner(true), 2500);
      return () => clearTimeout(timer);
    }
  }, []);

  // Animation settings based on preferences
  const animationSettings = useMemo(() => ({
    reduced: prefersReducedMotion,
    mobile: isMobile,
    duration: prefersReducedMotion ? 0 : (isMobile ? 0.3 : 0.5),
  }), [prefersReducedMotion, isMobile]);

  // Scroll to section handler
  const scrollToSection = (sectionId: string) => {
    if (typeof document === "undefined") return;
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsMobileMenuOpen(false);
    }
  };

  // Scroll to top handler
  const scrollToTop = () => {
    if (typeof window === "undefined") return;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cookie handlers
  const handleCookieAccept = () => {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("kaika-cookie-consent", "accepted");
    }
    setShowCookieBanner(false);
  };

  const handleCookieDecline = () => {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("kaika-cookie-consent", "declined");
    }
    setShowCookieBanner(false);
  };

  // Cursor glow springs
  const cursorX = useSpring(0, { stiffness: 150, damping: 15 });
  const cursorY = useSpring(0, { stiffness: 150, damping: 15 });
  const cursorXTransformed = useTransform(cursorX, (x) => x - 150);
  const cursorYTransformed = useTransform(cursorY, (y) => y - 150);
  
  useEffect(() => {
    if (!mounted) return;
    cursorX.set(mousePosition.x);
    cursorY.set(mousePosition.y);
  }, [mounted, mousePosition.x, mousePosition.y, cursorX, cursorY]);

  return (
    <div className="min-h-screen overflow-x-hidden scroll-smooth bg-gradient-hero" suppressHydrationWarning>
      <LandingPageJsonLd />
      
      {/* Cursor Glow Effect */}
      {mounted && !isMobile && (
        <motion.div
          className="fixed top-0 left-0 w-[300px] h-[300px] rounded-full pointer-events-none z-40"
          style={{
            x: cursorXTransformed,
            y: cursorYTransformed,
            background: "radial-gradient(circle, rgba(251, 182, 196, 0.15) 0%, transparent 70%)",
            filter: "blur(40px)",
          }}
          suppressHydrationWarning
        />
      )}
      
      {/* Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] origin-left z-[60]"
        style={{ 
          scaleX: scrollYProgress,
          background: "linear-gradient(90deg, #fbb6c4 0%, #bfa3e6 50%, #d4b06c 100%)",
        }}
        suppressHydrationWarning
      />

      {/* ===== NAVIGATION ===== */}
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled 
            ? "bg-white/80 backdrop-blur-2xl shadow-soft border-b border-rose-100/50" 
            : "bg-transparent"
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="max-w-6xl mx-auto w-full px-5 sm:px-8 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group" onClick={() => scrollToTop()}>
            <motion.div
              className="w-10 h-10"
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              suppressHydrationWarning
            >
              <KaikaLogo size={40} className="rounded-2xl shadow-soft" priority />
            </motion.div>
            <span className="text-lg font-display text-text-primary tracking-tight">
              Kaika
            </span>
          </Link>

          {/* Navigation Desktop */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Navigation principale">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="text-sm text-text-secondary hover:text-dusty transition-colors duration-300 font-medium"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="hidden sm:block">
              <button className="px-4 py-2 text-sm text-text-secondary hover:text-dusty font-medium transition-colors duration-300">
                Connexion
              </button>
            </Link>
            <Link href="/auth/register" className="hidden sm:block">
              <motion.button
                className="btn-primary"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                suppressHydrationWarning
              >
                Commencer
              </motion.button>
            </Link>
            
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-rose-50 transition-colors duration-300"
              aria-label="Menu de navigation"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-text-secondary" />
              ) : (
                <Menu className="w-5 h-5 text-text-secondary" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white/95 backdrop-blur-xl border-t border-rose-100/50"
          >
            <div className="px-5 py-6 space-y-2">
              {navItems.map((item, index) => (
                <motion.button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="block w-full text-left py-3 px-4 rounded-xl text-text-secondary hover:text-dusty hover:bg-rose-50/80 transition-all duration-300"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  {item.label}
                </motion.button>
              ))}
              <div className="pt-4 border-t border-rose-100 space-y-3">
                <Link href="/auth/login" className="block">
                  <button className="w-full py-3 px-4 rounded-xl border border-rose-200 text-text-secondary font-medium hover:bg-rose-50 transition-all duration-300">
                    Connexion
                  </button>
                </Link>
                <Link href="/auth/register" className="block">
                  <button className="w-full py-3 px-4 rounded-xl btn-primary">
                    Commencer gratuitement
                  </button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </motion.header>

      {/* ===== SECTIONS ===== */}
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

      {/* ===== FOOTER ===== */}
      <footer 
        className="py-16 border-t border-rose-100/50" 
        style={{
          background: "linear-gradient(180deg, #fefdfb 0%, #fef8f9 100%)",
        }}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row items-start justify-between gap-12 mb-12">
            {/* Logo and description */}
            <div className="max-w-xs">
              <Link href="/" className="flex items-center gap-2.5 mb-4">
                <KaikaLogo size={40} className="rounded-2xl shadow-soft" />
                <span className="text-lg font-display text-text-primary">Kaika</span>
              </Link>
              <p className="text-sm text-text-muted leading-relaxed">
                L'application d'écriture émotionnelle pour explorer votre monde intérieur 
                avec douceur et bienveillance.
              </p>
            </div>

            {/* Links */}
            <div className="flex gap-16">
              <div>
                <h4 className="text-sm font-semibold text-text-primary mb-4">Produit</h4>
                <ul className="space-y-3">
                  {footerLinks.product.map((link) => (
                    <li key={link.label}>
                      <a 
                        href={link.href} 
                        className="text-sm text-text-muted hover:text-dusty transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-text-primary mb-4">Légal</h4>
                <ul className="space-y-3">
                  {footerLinks.legal.map((link) => (
                    <li key={link.label}>
                      <Link 
                        href={link.href} 
                        className="text-sm text-text-muted hover:text-dusty transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="pt-8 border-t border-rose-100/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-text-light">
              © {new Date().getFullYear()} Kaika. Tous droits réservés.
            </p>
            <p className="text-sm text-text-light italic font-display">
              Écrire pour se révéler ✨
            </p>
          </div>
        </div>
      </footer>

      {/* ===== BACK TO TOP BUTTON ===== */}
      {showBackToTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-2xl text-white shadow-rose flex items-center justify-center transition-all duration-300"
          style={{
            background: "linear-gradient(135deg, #c9a3ab 0%, #b38b94 100%)",
          }}
          whileHover={{ y: -2, scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Retour en haut"
        >
          <ArrowUp className="w-5 h-5" />
        </motion.button>
      )}

      {/* ===== COOKIE BANNER ===== */}
      {showCookieBanner && (
        <motion.div
          initial={animationSettings.reduced ? { opacity: 0 } : { opacity: 0, y: 50 }}
          animate={animationSettings.reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={animationSettings.reduced ? { opacity: 0 } : { opacity: 0, y: 50 }}
          transition={animationSettings.reduced ? {} : { duration: 0.4 }}
          className="fixed bottom-0 left-0 right-0 sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-sm z-50 p-4"
        >
          <div className="p-5 rounded-2xl bg-white/95 backdrop-blur-xl shadow-premium border border-rose-100/50">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-peach-100 flex items-center justify-center">
                  <Cookie className="w-5 h-5 text-peach-400" />
                </div>
                <h3 className="font-display text-text-primary">Cookies</h3>
              </div>
              <button
                onClick={() => setShowCookieBanner(false)}
                className="p-1 rounded-lg hover:bg-rose-50 transition-colors"
                aria-label="Fermer"
              >
                <X className="w-4 h-4 text-text-muted" />
              </button>
            </div>
            
            <p className="text-sm text-text-muted mb-4 leading-relaxed">
              Nous utilisons des cookies pour améliorer votre expérience et personnaliser votre parcours.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={handleCookieAccept}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white"
                style={{
                  background: "linear-gradient(135deg, #c9a3ab 0%, #b38b94 100%)",
                }}
              >
                Accepter
              </button>
              <button
                onClick={handleCookieDecline}
                className="flex-1 py-2.5 rounded-xl border border-rose-200 text-text-secondary text-sm font-medium hover:bg-rose-50 transition-colors"
              >
                Refuser
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
