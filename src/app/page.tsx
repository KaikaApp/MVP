"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { toast } from "sonner";
import {
  Menu,
  X,
  ArrowUp,
  Cookie,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { KaikaLogo } from "@/components/app/kaika-logo";
import { LandingPageJsonLd } from "@/components/seo/landing-page-json-ld";
import { useAuthStore } from "@/lib/stores/auth";

// Import all sections
import {
  HeroSection,
  DashboardPreviewSection,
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
  TestimonialsSection,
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
  const router = useRouter();
  const { user, signOut, initialize } = useAuthStore();
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Initialize auth listener so header reflects current session
  useEffect(() => {
    initialize();
  }, [initialize]);

  const displayName =
    (user?.user_metadata?.name as string | undefined) ||
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.first_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "";
  const initials = displayName
    ? displayName
        .split(/\s+/)
        .map((part) => part.charAt(0).toUpperCase())
        .slice(0, 2)
        .join("")
    : "";

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setIsMobileMenuOpen(false);
    try {
      await signOut();
      toast.success("Vous avez été déconnectée", {
        description: "À bientôt sur Kaika 🌸",
      });
      router.push("/auth/login");
    } catch {
      toast.error("Erreur lors de la déconnexion");
      setIsSigningOut(false);
    }
  };

  // Scroll progress for top indicator
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  // Scroll tracking
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? scrollY / docHeight : 0;
      
      setIsScrolled(progress > 0.02);
      setShowBackToTop(progress > 0.2);
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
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

  return (
    <div className="min-h-screen overflow-x-hidden scroll-smooth bg-gradient-hero">
      <LandingPageJsonLd />

      {/* Scroll progress bar */}
      <motion.div
        aria-hidden
        className="fixed top-0 left-0 right-0 h-0.5 origin-left z-[60] bg-gradient-to-r from-rose-400 via-dusty to-lilas-400"
        style={{ scaleX }}
      />

      {/* ===== NAVIGATION ===== */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled 
            ? "bg-white/80 backdrop-blur-2xl shadow-soft border-b border-rose-100/50" 
            : "bg-transparent"
        }`}
      >
        <div className="max-w-6xl mx-auto w-full px-5 sm:px-8 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group" onClick={() => scrollToTop()}>
            <div className="w-10 h-10">
              <KaikaLogo size={40} className="rounded-2xl shadow-soft" priority />
            </div>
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
              <button className="btn-primary">
                Commencer
              </button>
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
          <div className="lg:hidden bg-white/95 backdrop-blur-xl border-t border-rose-100/50">
            <div className="px-5 py-6 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="block w-full text-left py-3 px-4 rounded-xl text-text-secondary hover:text-dusty hover:bg-rose-50/80 transition-all duration-300"
                >
                  {item.label}
                </button>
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
          </div>
        )}
      </header>

      {/* ===== SECTIONS ===== */}
      <HeroSection onScrollToSection={scrollToSection} />
      <DashboardPreviewSection />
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
      <TestimonialsSection />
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
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-2xl text-white shadow-rose flex items-center justify-center transition-all duration-300 hover:-translate-y-1"
          style={{
            background: "linear-gradient(135deg, #c9a3ab 0%, #b38b94 100%)",
          }}
          aria-label="Retour en haut"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* ===== COOKIE BANNER ===== */}
      {showCookieBanner && (
        <div className="fixed bottom-0 left-0 right-0 sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-sm z-50 p-4">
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
        </div>
      )}
    </div>
  );
}
