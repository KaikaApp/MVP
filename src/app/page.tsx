"use client";

import { motion, useScroll, useTransform, AnimatePresence, useMotionValueEvent, useSpring, useInView } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import AnimatedBackground from "@/components/AnimatedBackground";
import { LandingPageJsonLd } from "@/components/seo/landing-page-json-ld";
import { 
  Sparkles, 
  BookOpen, 
  Heart, 
  Users, 
  PenLine,
  ArrowRight,
  Star,
  Shield,
  Lock,
  Smartphone,
  Cloud,
  Palette,
  Feather,
  Quote,
  Check,
  Zap,
  ChevronDown,
  Cookie,
  X,
  Menu,
  ArrowUp,
  Sparkle,
  TrendingUp,
  Play,
  Rocket,
  BarChart3,
  Lightbulb
} from "lucide-react";
import { useRef, useState, useEffect, useMemo } from "react";

// Compteur animé pour les stats
const AnimatedCounter = ({ 
  value, 
  suffix = "", 
  prefix = "",
  duration = 2 
}: { 
  value: number; 
  suffix?: string; 
  prefix?: string;
  duration?: number;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    
    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.floor(easeOutQuart * value));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [isInView, value, duration]);

  return (
    <span ref={ref}>
      {prefix}{displayValue.toLocaleString()}{suffix}
    </span>
  );
};

// Données des features
const features = [
  {
    id: "journal",
    Icon: BookOpen,
    title: "Journal Intelligent",
    description: "Capturez vos pensées avec un éditeur moderne. IA intégrée pour des suggestions d'écriture personnalisées.",
    gradient: "from-violet-500 to-purple-600",
    bgGlow: "bg-violet-500/20",
  },
  {
    id: "analytics",
    Icon: BarChart3,
    title: "Analytics Émotionnels",
    description: "Visualisez votre évolution avec des graphiques interactifs. Identifiez vos patterns émotionnels.",
    gradient: "from-pink-500 to-rose-600",
    bgGlow: "bg-pink-500/20",
  },
  {
    id: "collaboration",
    Icon: Users,
    title: "Écriture Collaborative",
    description: "Partagez des espaces d'écriture avec vos proches. Construisez des récits à plusieurs voix.",
    gradient: "from-cyan-500 to-blue-600",
    bgGlow: "bg-cyan-500/20",
  },
  {
    id: "security",
    Icon: Shield,
    title: "Sécurité Maximale",
    description: "Chiffrement de bout en bout. Vos données restent privées et vous appartiennent.",
    gradient: "from-emerald-500 to-teal-600",
    bgGlow: "bg-emerald-500/20",
  },
];

// Avantages
const benefits = [
  { Icon: Palette, title: "Design Premium", description: "Interface élégante et intuitive", color: "text-violet-500", bg: "bg-violet-100" },
  { Icon: Lock, title: "100% Privé", description: "Vos données vous appartiennent", color: "text-pink-500", bg: "bg-pink-100" },
  { Icon: Heart, title: "Bien-être Mental", description: "Approche bienveillante", color: "text-rose-500", bg: "bg-rose-100" },
  { Icon: Cloud, title: "Sync Cloud", description: "Disponible partout", color: "text-cyan-500", bg: "bg-cyan-100" },
  { Icon: Smartphone, title: "Multi-plateformes", description: "Web, iOS & Android", color: "text-blue-500", bg: "bg-blue-100" },
  { Icon: Feather, title: "Écriture Fluide", description: "Expérience optimisée", color: "text-indigo-500", bg: "bg-indigo-100" },
];

// Témoignages
const testimonials = [
  {
    quote: "Kaika a transformé ma façon d'écrire. C'est devenu mon rituel quotidien indispensable.",
    author: "Marie L.",
    role: "Auteure & Coach",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face&q=80",
    rating: 5
  },
  {
    quote: "L'interface est magnifique et les analytics m'aident vraiment à comprendre mes émotions.",
    author: "Thomas B.",
    role: "Développeur",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face&q=80",
    rating: 5
  },
  {
    quote: "Le journal partagé avec ma fille a renforcé notre lien. Une application extraordinaire.",
    author: "Sophie M.",
    role: "Mère de famille",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face&q=80",
    rating: 5
  },
];

// Stats
const stats = [
  { value: 50000, suffix: "+", label: "Utilisateurs actifs", Icon: Users },
  { value: 2, suffix: "M+", label: "Entrées créées", Icon: PenLine },
  { value: 99, suffix: "%", label: "Satisfaction", Icon: Heart },
  { value: 4.9, suffix: "/5", label: "Note App Store", Icon: Star },
];

// Logos partenaires (placeholders)
const partnerLogos = [
  { name: "TechCrunch", opacity: "opacity-40" },
  { name: "Forbes", opacity: "opacity-35" },
  { name: "Wired", opacity: "opacity-40" },
  { name: "The Verge", opacity: "opacity-35" },
  { name: "Product Hunt", opacity: "opacity-40" },
];

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  const { scrollYProgress: globalScrollProgress } = useScroll();
  
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, 100]);

  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);

  useMotionValueEvent(globalScrollProgress, "change", (latest) => {
    setIsScrolled(latest > 0.02);
    setShowBackToTop(latest > 0.2);
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const scrollToSection = (sectionId: string) => {
    if (typeof document === "undefined") return;
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsMobileMenuOpen(false);
    }
  };

  const scrollToTop = () => {
    if (typeof window === "undefined") return;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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

  useEffect(() => {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return;
    
    const consent = localStorage.getItem("kaika-cookie-consent");
    if (!consent) {
      const timer = setTimeout(() => setShowCookieBanner(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const animationSettings = useMemo(() => ({
    reduced: prefersReducedMotion,
    mobile: isMobile,
    duration: prefersReducedMotion ? 0 : (isMobile ? 0.3 : 0.5),
  }), [prefersReducedMotion, isMobile]);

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
  const cursorXTransformed = useTransform(cursorX, (x) => x - 200);
  const cursorYTransformed = useTransform(cursorY, (y) => y - 200);
  
  useEffect(() => {
    if (!mounted) return;
    cursorX.set(mousePosition.x);
    cursorY.set(mousePosition.y);
  }, [mounted, mousePosition.x, mousePosition.y, cursorX, cursorY]);

  return (
    <div className="min-h-screen overflow-x-hidden scroll-smooth bg-slate-50" suppressHydrationWarning>
      <LandingPageJsonLd />
      
      {/* Cursor Glow Effect */}
      {mounted && !isMobile && (
        <motion.div
          className="fixed top-0 left-0 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-violet-500/10 via-fuchsia-500/10 to-pink-500/10 blur-[80px] pointer-events-none z-40"
          style={{
            x: cursorXTransformed,
            y: cursorYTransformed,
          }}
          suppressHydrationWarning
        />
      )}
      
      {/* Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 origin-left z-[60]"
        style={{ scaleX: globalScrollProgress }}
        suppressHydrationWarning
      />

      {/* ===== NAVIGATION STICKY ===== */}
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled 
            ? "bg-white/80 backdrop-blur-2xl shadow-lg shadow-violet-500/5 border-b border-violet-100/50" 
            : "bg-transparent"
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group" onClick={() => scrollToTop()}>
            <motion.div
              className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/25 relative overflow-hidden"
              whileHover={{ scale: 1.05, rotate: 3 }}
              whileTap={{ scale: 0.95 }}
              suppressHydrationWarning
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-violet-700 via-fuchsia-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity"
                suppressHydrationWarning
              />
              <Sparkles className="w-5 h-5 text-white relative z-10" />
            </motion.div>
            <span className="text-xl font-bold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 bg-clip-text text-transparent">
              Kaika
            </span>
          </Link>

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Navigation principale">
            {[
              { id: "features", label: "Fonctionnalités" },
              { id: "testimonials", label: "Témoignages" },
              { id: "pricing", label: "Tarifs" },
            ].map((item) => (
              <motion.button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="text-slate-600 hover:text-violet-600 transition-colors font-medium relative group py-2"
                whileHover={{ y: -2 }}
                suppressHydrationWarning
              >
                {item.label}
                <motion.span
                  className="absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-violet-500 to-pink-500 rounded-full"
                  initial={{ width: 0 }}
                  whileHover={{ width: "100%" }}
                  transition={{ duration: 0.3 }}
                  suppressHydrationWarning
                />
              </motion.button>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="hidden sm:block">
              <motion.button 
                className="px-4 py-2 text-slate-600 hover:text-violet-600 font-medium transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Connexion
              </motion.button>
            </Link>
            <Link href="/auth/register" className="hidden sm:block">
              <motion.button
                className="px-5 py-2.5 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white rounded-xl font-semibold shadow-lg shadow-violet-500/25 hover:shadow-xl hover:shadow-violet-500/30 transition-all"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                suppressHydrationWarning
              >
                Commencer
              </motion.button>
            </Link>
            
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-violet-50 transition-colors"
              aria-label="Menu de navigation"
              aria-expanded={isMobileMenuOpen}
            >
              <Menu className="w-6 h-6 text-slate-600" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white/95 backdrop-blur-2xl border-t border-violet-100"
            >
              <div className="px-4 py-6 space-y-2">
                {[
                  { id: "features", label: "Fonctionnalités" },
                  { id: "testimonials", label: "Témoignages" },
                  { id: "pricing", label: "Tarifs" },
                ].map((item, index) => (
                  <motion.button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className="block w-full text-left py-3 px-4 rounded-xl text-slate-600 hover:text-violet-600 hover:bg-violet-50 transition-colors font-medium"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    {item.label}
                  </motion.button>
                ))}
                <div className="pt-4 border-t border-violet-100 space-y-3">
                  <Link href="/auth/login" className="block">
                    <button className="w-full py-3 px-4 rounded-xl border-2 border-violet-200 text-violet-600 font-medium hover:bg-violet-50 transition-colors">
                      Connexion
                    </button>
                  </Link>
                  <Link href="/auth/register" className="block">
                    <button className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-medium shadow-lg">
                      Commencer gratuitement
                    </button>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ===== HERO SECTION ===== */}
      <section ref={heroRef} className="relative min-h-screen flex flex-col pt-20 overflow-hidden">
        <AnimatedBackground />

        <motion.div 
          style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
          className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-16 md:py-24"
        >
          <div className="text-center max-w-5xl mx-auto relative z-10">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="mb-8"
            >
              <motion.span
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/80 backdrop-blur-xl border border-violet-200/50 text-violet-700 text-sm font-semibold shadow-lg shadow-violet-500/10"
                whileHover={{ scale: 1.05 }}
                suppressHydrationWarning
              >
                <motion.span
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 8, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                >
                  <Sparkle className="w-4 h-4 text-violet-500" />
                </motion.span>
                Nouveau : IA intégrée pour l'écriture
                <ArrowRight className="w-3 h-3" />
              </motion.span>
            </motion.div>

            {/* Titre Principal avec Gradient */}
            <motion.h1
              className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold mb-8 leading-[1.05] tracking-tight"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <span className="block text-slate-900 mb-2">Écrivez. Ressentez.</span>
              <span 
                className="block bg-gradient-to-r from-violet-600 via-fuchsia-600 via-pink-500 to-rose-500 bg-clip-text text-transparent"
                suppressHydrationWarning
              >
                Transformez-vous.
              </span>
            </motion.h1>

            {/* Sous-titre */}
            <motion.p
              className="text-lg sm:text-xl lg:text-2xl text-slate-600 mb-12 max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              L'application d'écriture émotionnelle qui vous aide à mieux vous comprendre, 
              <span className="text-violet-600 font-medium"> explorer votre monde intérieur</span> et 
              capturer les moments qui comptent.
            </motion.p>

            {/* CTAs */}
            <motion.div
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <Link href="/auth/register">
                <motion.button
                  className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white rounded-2xl font-semibold text-lg shadow-2xl shadow-violet-500/30 hover:shadow-violet-500/40 transition-all"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  suppressHydrationWarning
                >
                  <Rocket className="w-5 h-5" />
                  Commencer gratuitement
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </motion.button>
              </Link>
              <motion.button
                onClick={() => scrollToSection("features")}
                className="flex items-center gap-3 px-8 py-4 bg-white/80 backdrop-blur-sm border-2 border-violet-200 text-slate-700 rounded-2xl font-semibold text-lg hover:border-violet-300 hover:bg-white transition-all"
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <Play className="w-5 h-5 text-violet-600" />
                Voir la démo
              </motion.button>
            </motion.div>

            {/* Stats rapides */}
            <motion.div
              className="flex flex-wrap items-center justify-center gap-8 md:gap-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              {[
                { icon: Users, value: "50K+", label: "Utilisateurs" },
                { icon: Star, value: "4.9", label: "Note moyenne" },
                { icon: Shield, value: "100%", label: "Sécurisé" },
              ].map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/60 backdrop-blur-sm border border-violet-100/50"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    suppressHydrationWarning
                  >
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-100 to-pink-100 flex items-center justify-center">
                      <IconComponent className="w-5 h-5 text-violet-600" />
                    </div>
                    <div className="text-left">
                      <p className="text-lg font-bold text-slate-900">{stat.value}</p>
                      <p className="text-xs text-slate-500">{stat.label}</p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* Scroll Indicator */}
          <motion.div
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <motion.button
              onClick={() => scrollToSection("features")}
              className="flex flex-col items-center gap-2 text-slate-400 hover:text-violet-600 transition-colors"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
              aria-label="Défiler vers le bas"
            >
              <span className="text-xs uppercase tracking-widest font-semibold">Découvrir</span>
              <ChevronDown className="w-6 h-6" />
            </motion.button>
          </motion.div>
        </motion.div>
      </section>

      {/* ===== LOGOS PARTENAIRES ===== */}
      <section className="py-12 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.p
            className="text-center text-sm text-slate-400 uppercase tracking-widest mb-8 font-medium"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Ils parlent de nous
          </motion.p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
            {partnerLogos.map((logo, index) => (
              <motion.div
                key={logo.name}
                className={`text-2xl font-bold text-slate-300 ${logo.opacity}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                {logo.name}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section id="features" className="py-24 md:py-32 relative bg-gradient-to-b from-white via-violet-50/30 to-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(139,92,246,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(236,72,153,0.06),transparent_50%)]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          {/* Section Header */}
          <motion.div
            className="text-center mb-16 md:mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <motion.span
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-100 to-pink-100 text-violet-700 text-sm font-semibold mb-6 border border-violet-200/50"
              initial={{ scale: 0.8 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.05 }}
              suppressHydrationWarning
            >
              <Lightbulb className="w-4 h-4" />
              Fonctionnalités
            </motion.span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-6">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
              Des outils puissants et intuitifs pour explorer votre monde intérieur
            </p>
          </motion.div>

          {/* Features Grid avec effet 3D hover */}
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {features.map((feature, index) => {
              const IconComponent = feature.Icon;
              return (
                <motion.div
                  key={feature.id}
                  className="group relative"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                >
                  {/* Glow Effect */}
                  <div className={`absolute inset-0 ${feature.bgGlow} rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  
                  {/* Card avec Glassmorphism */}
                  <motion.div
                    className="relative p-8 lg:p-10 rounded-3xl bg-white/80 backdrop-blur-xl border border-slate-200/50 shadow-lg hover:shadow-2xl hover:shadow-violet-500/10 transition-all duration-500 overflow-hidden"
                    whileHover={{ 
                      y: -8, 
                      rotateX: 2,
                      rotateY: -2,
                    }}
                    style={{ transformStyle: "preserve-3d" }}
                    suppressHydrationWarning
                  >
                    {/* Background Pattern */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-violet-100/40 to-pink-100/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:opacity-80 transition-opacity" />
                    
                    <div className="relative z-10">
                      {/* Icon */}
                      <motion.div
                        className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-lg`}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        suppressHydrationWarning
                      >
                        <IconComponent className="w-8 h-8 text-white" />
                      </motion.div>
                      
                      {/* Content */}
                      <h3 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-4">
                        {feature.title}
                      </h3>
                      <p className="text-slate-600 text-lg leading-relaxed mb-6">
                        {feature.description}
                      </p>
                      
                      {/* Learn More Link */}
                      <motion.div 
                        className="flex items-center gap-2 text-violet-600 font-medium group/link"
                        whileHover={{ x: 5 }}
                      >
                        <span>En savoir plus</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover/link:translate-x-1" />
                      </motion.div>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== BENEFITS SECTION ===== */}
      <section className="py-24 bg-slate-900 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(139,92,246,0.15),transparent_60%)]" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-violet-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-500/10 rounded-full blur-[100px]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 text-violet-300 text-sm font-semibold mb-6 border border-violet-500/20">
              <TrendingUp className="w-4 h-4" />
              Pourquoi Kaika
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
              L'expérience Kaika
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Une approche unique de l'écriture personnelle
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => {
              const IconComponent = benefit.Icon;
              return (
                <motion.div
                  key={benefit.title}
                  className="group p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 hover:border-violet-500/30 transition-all"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  suppressHydrationWarning
                >
                  <div className={`w-14 h-14 rounded-xl ${benefit.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                    <IconComponent className={`w-7 h-7 ${benefit.color}`} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{benefit.title}</h3>
                  <p className="text-slate-400">{benefit.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== SOCIAL PROOF - STATS ===== */}
      <section className="py-20 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <motion.div 
          className="absolute inset-0 bg-gradient-to-r from-violet-600/50 to-pink-600/50"
          animate={{ opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 5, repeat: Number.POSITIVE_INFINITY }}
        />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const IconComponent = stat.Icon;
              return (
                <motion.div
                  key={stat.label}
                  className="text-center"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                >
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4">
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <p className="text-5xl lg:text-6xl font-bold text-white mb-2">
                    <AnimatedCounter 
                      value={stat.value} 
                      suffix={stat.suffix} 
                    />
                  </p>
                  <p className="text-white/80 font-medium">{stat.label}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section id="testimonials" className="py-24 md:py-32 relative bg-gradient-to-b from-white via-pink-50/30 to-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(236,72,153,0.06),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_50%,rgba(139,92,246,0.06),transparent_50%)]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            className="text-center mb-16 md:mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-100 to-violet-100 text-pink-700 text-sm font-semibold mb-6 border border-pink-200/50">
              <Heart className="w-4 h-4" />
              Témoignages
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-6">
              Ils adorent Kaika
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
              Découvrez ce que nos utilisateurs disent de leur expérience
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.author}
                className="group relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.5 }}
              >
                {/* Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-violet-200/50 to-pink-200/50 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <motion.div
                  className="relative p-8 rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/50 shadow-lg hover:shadow-2xl transition-all"
                  whileHover={{ y: -8, scale: 1.02 }}
                  suppressHydrationWarning
                >
                  {/* Stars */}
                  <div className="flex gap-1 mb-6">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  
                  {/* Quote */}
                  <Quote className="w-10 h-10 text-violet-200 mb-4" />
                  <p className="text-slate-700 text-lg leading-relaxed mb-8 italic">
                    "{testimonial.quote}"
                  </p>
                  
                  {/* Author */}
                  <div className="flex items-center gap-4 pt-6 border-t border-slate-100">
                    <div className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-violet-200 ring-offset-2">
                      <Image
                        src={testimonial.avatar}
                        alt={testimonial.author}
                        width={56}
                        height={56}
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{testimonial.author}</p>
                      <p className="text-sm text-slate-500">{testimonial.role}</p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PRICING ===== */}
      <section id="pricing" className="py-24 md:py-32 relative bg-slate-50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(139,92,246,0.08),transparent_50%)]" />
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            className="text-center mb-16 md:mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-100 to-cyan-100 text-violet-700 text-sm font-semibold mb-6 border border-violet-200/50">
              <Zap className="w-4 h-4" />
              Tarifs simples
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-6">
              Commencez gratuitement
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
              Écrivez sans limite. Évoluez quand vous êtes prêt.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <motion.div
              className="relative p-8 lg:p-10 rounded-3xl bg-white border-2 border-slate-200 shadow-lg"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              whileHover={{ y: -5 }}
            >
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Gratuit</h3>
                <p className="text-slate-500">Pour commencer votre voyage</p>
              </div>
              
              <div className="mb-8">
                <span className="text-6xl font-bold text-slate-900">0€</span>
                <span className="text-slate-500 text-lg">/mois</span>
              </div>
              
              <ul className="space-y-4 mb-10">
                {[
                  "Écriture illimitée",
                  "Journal personnel",
                  "Suivi d'humeur basique",
                  "Synchronisation cloud",
                  "Application mobile",
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
                      <Check className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-slate-600">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Link href="/auth/register" className="block">
                <motion.button
                  className="w-full py-4 rounded-xl border-2 border-violet-200 text-violet-600 font-semibold hover:bg-violet-50 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Commencer gratuitement
                </motion.button>
              </Link>
            </motion.div>

            {/* Premium Plan */}
            <motion.div
              className="relative"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              {/* Popular Badge */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/30">
                  <Zap className="w-4 h-4" />
                  Populaire
                </span>
              </div>
              
              <motion.div
                className="p-8 lg:p-10 rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-2xl shadow-violet-500/30 relative overflow-hidden"
                whileHover={{ y: -5 }}
              >
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                
                <div className="relative z-10">
                  <div className="mb-8">
                    <h3 className="text-2xl font-bold mb-2">Premium</h3>
                    <p className="text-white/80">Pour aller plus loin</p>
                  </div>
                  
                  <div className="mb-8">
                    <span className="text-6xl font-bold">9€</span>
                    <span className="text-white/80 text-lg">/mois</span>
                  </div>
                  
                  <ul className="space-y-4 mb-10">
                    {[
                      "Tout du plan gratuit",
                      "Chapitres de vie illimités",
                      "Écriture à deux",
                      "Statistiques émotionnelles",
                      "Thèmes exclusifs",
                      "Export PDF & ePub",
                      "Support prioritaire",
                    ].map((feature) => (
                      <li key={feature} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-white/90">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Link href="/auth/register" className="block">
                    <motion.button
                      className="w-full py-4 rounded-xl bg-white text-violet-700 font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Star className="w-5 h-5" />
                      Passer Premium
                    </motion.button>
                  </Link>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== CTA FINAL ===== */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-fuchsia-600 via-pink-500 to-rose-500" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        
        {/* Floating Shapes */}
        {mounted && (
          <>
            <motion.div
              className="absolute top-20 left-10 w-32 h-32 rounded-full bg-white/10 blur-sm"
              animate={{ y: [0, -30, 0], x: [0, 15, 0] }}
              transition={{ duration: 8, repeat: Number.POSITIVE_INFINITY }}
            />
            <motion.div
              className="absolute bottom-20 right-10 w-24 h-24 rounded-2xl bg-white/10 blur-sm rotate-45"
              animate={{ y: [0, 20, 0], rotate: [45, 55, 45] }}
              transition={{ duration: 10, repeat: Number.POSITIVE_INFINITY }}
            />
            <motion.div
              className="absolute top-1/2 right-1/4 w-16 h-16 rounded-full bg-white/10"
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 5, repeat: Number.POSITIVE_INFINITY }}
            />
          </>
        )}
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="text-7xl mb-8"
              animate={{ scale: [1, 1.1, 1], rotate: [0, 5, 0] }}
              transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY, repeatDelay: 2 }}
            >
              ✨
            </motion.div>
            
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Prêt à commencer votre<br />
              <span className="text-white/90">voyage d'écriture ?</span>
            </h2>
            
            <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
              Rejoignez des milliers de personnes qui utilisent Kaika 
              pour explorer leur monde intérieur.
            </p>
            
            <motion.div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/register">
                <motion.button
                  className="group flex items-center gap-3 px-8 py-4 bg-white text-violet-700 rounded-2xl font-semibold text-lg shadow-2xl hover:shadow-white/20 transition-all"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <PenLine className="w-5 h-5" />
                  Créer mon espace d'écriture
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </motion.button>
              </Link>
              <Link href="/contact">
                <motion.button
                  className="flex items-center gap-2 px-6 py-4 text-white/90 font-medium hover:text-white transition-colors"
                  whileHover={{ scale: 1.02 }}
                >
                  Nous contacter
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="py-16 bg-slate-900 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <Link href="/" className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">Kaika</span>
              </Link>
              <p className="max-w-sm leading-relaxed mb-6">
                L'application d'écriture émotionnelle qui vous aide à mieux vous comprendre.
              </p>
              <div className="flex items-center gap-4">
                {/* Social Links Placeholder */}
                <div className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors" />
                <div className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors" />
                <div className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors" />
              </div>
            </div>

            <div>
              <h4 className="font-bold text-white mb-6">Produit</h4>
              <ul className="space-y-3">
                <li><a href="#features" className="hover:text-violet-400 transition-colors">Fonctionnalités</a></li>
                <li><a href="#pricing" className="hover:text-violet-400 transition-colors">Tarifs</a></li>
                <li><a href="#testimonials" className="hover:text-violet-400 transition-colors">Témoignages</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white mb-6">Légal</h4>
              <ul className="space-y-3">
                <li><Link href="/legal" className="hover:text-violet-400 transition-colors">Mentions légales</Link></li>
                <li><Link href="/privacy" className="hover:text-violet-400 transition-colors">Confidentialité</Link></li>
                <li><Link href="/terms" className="hover:text-violet-400 transition-colors">CGU</Link></li>
                <li><Link href="/contact" className="hover:text-violet-400 transition-colors">Contact</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              © {new Date().getFullYear()} Kaika. Fait avec 💜 pour votre bien-être.
            </p>
            <p className="text-sm text-slate-500">
              ✨ Écrire pour se révéler
            </p>
          </div>
        </div>
      </footer>

      {/* Back to Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-40 w-14 h-14 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-600 text-white shadow-lg shadow-violet-500/30 flex items-center justify-center hover:shadow-xl transition-shadow"
            whileHover={{ scale: 1.1, y: -3 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Retour en haut"
          >
            <ArrowUp className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Cookie Banner */}
      <AnimatePresence>
        {showCookieBanner && (
          <motion.div
            initial={animationSettings.reduced ? { opacity: 0 } : { opacity: 0, y: 100, scale: 0.9 }}
            animate={animationSettings.reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={animationSettings.reduced ? { opacity: 0 } : { opacity: 0, y: 100, scale: 0.9 }}
            transition={animationSettings.reduced ? {} : { type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-md z-50 p-4"
          >
            <div className="p-6 rounded-2xl bg-white shadow-2xl border border-slate-200">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-pink-100 flex items-center justify-center">
                    <Cookie className="w-6 h-6 text-violet-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Cookies</h3>
                    <p className="text-sm text-slate-500">Nous respectons votre vie privée</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCookieBanner(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 transition-colors"
                  aria-label="Fermer"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <p className="text-sm text-slate-600 mb-4">
                Nous utilisons des cookies pour améliorer votre expérience.
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={handleCookieAccept}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-medium"
                >
                  Accepter
                </button>
                <button
                  onClick={handleCookieDecline}
                  className="flex-1 py-2.5 rounded-xl border-2 border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors"
                >
                  Refuser
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
