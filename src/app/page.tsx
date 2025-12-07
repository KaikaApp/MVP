"use client";

import { motion, useScroll, useTransform, AnimatePresence, useMotionValueEvent } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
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
  Eye,
  EyeOff,
  Smartphone,
  Cloud,
  Palette,
  Feather,
  BookMarked,
  MessageCircle,
  Share2,
  Bookmark,
  ThumbsUp,
  Calendar,
  Clock,
  Tag,
  Layers,
  Download,
  Quote,
  Check,
  Zap,
  ChevronDown,
  Cookie,
  X,
  Settings,
  Menu,
  ArrowUp
} from "lucide-react";
import { useRef, useState, useEffect } from "react";

const mainFeatures = [
  {
    id: "journal",
    icon: BookOpen,
    title: "Journal émotionnel",
    description: "Un espace personnel pour écrire librement, suivre vos émotions et observer votre évolution intérieure.",
    gradient: "from-kaika-lavender-500 to-kaika-lavender-400",
    bgGradient: "from-kaika-lavender-100 to-kaika-lavender-50",
    iconBg: "bg-kaika-lavender-200 text-kaika-lavender-700",
    features: [
      { icon: PenLine, text: "Rédiger des notes quotidiennes" },
      { icon: Feather, text: "Modèles d'écriture guidée" },
      { icon: Heart, text: "Humeur, météo intérieure, tags" },
      { icon: Tag, text: "Organiser par thèmes" },
    ]
  },
  {
    id: "chapters",
    icon: BookMarked,
    title: "Chapitres de vie",
    description: "Transformez votre histoire en un livre vivant qui évolue avec vous.",
    gradient: "from-kaika-peach-500 to-kaika-peach-400",
    bgGradient: "from-kaika-peach-100 to-kaika-peach-50",
    iconBg: "bg-kaika-peach-200 text-kaika-peach-700",
    features: [
      { icon: Layers, text: "Création de chapitres" },
      { icon: Calendar, text: "Timeline visuelle" },
      { icon: Heart, text: "Regroupement d'émotions" },
      { icon: Download, text: "Export de votre histoire" },
    ]
  },
  {
    id: "duo",
    icon: Users,
    title: "Écriture à deux",
    description: "Écrivez avec un ami, un partenaire, un parent. Partagez des brouillons, répondez-vous, construisez un récit commun.",
    gradient: "from-kaika-mint-500 to-kaika-mint-400",
    bgGradient: "from-kaika-mint-100 to-kaika-mint-50",
    iconBg: "bg-kaika-mint-200 text-kaika-mint-700",
    features: [
      { icon: Heart, text: "Journal de couple" },
      { icon: Users, text: "Carnet parent-enfant" },
      { icon: Feather, text: "Récits de voyage" },
      { icon: MessageCircle, text: "Correspondance intime" },
    ]
  },
  {
    id: "share",
    icon: Share2,
    title: "Lire & partager",
    description: "Découvrez les histoires d'autres personnes. Inspirez-vous, réagissez, apprenez.",
    gradient: "from-kaika-cream-500 to-kaika-cream-400",
    bgGradient: "from-kaika-cream-100 to-kaika-cream-50",
    iconBg: "bg-kaika-cream-300 text-kaika-cream-800",
    features: [
      { icon: BookOpen, text: "Bibliothèque inspirante" },
      { icon: ThumbsUp, text: "Liker, commenter" },
      { icon: Bookmark, text: "Sauvegarder vos favoris" },
      { icon: Lock, text: "Partage public ou privé" },
    ]
  },
];

const kaikaFeatures = [
  { icon: PenLine, text: "Écrire pour soi (journal, notes, poésie, récits)" },
  { icon: BookMarked, text: "Raconter votre vie en chapitres" },
  { icon: Users, text: "Écrire à deux avec une personne importante" },
  { icon: BookOpen, text: "Lire et partager des textes inspirants" },
];

const whyKaika = [
  { icon: Palette, title: "Interface premium", description: "Design minimaliste et élégant" },
  { icon: Lock, title: "100% privé", description: "Vos données vous appartiennent" },
  { icon: Heart, title: "Approche émotionnelle", description: "Unique et bienveillante" },
  { icon: Cloud, title: "Synchronisation", description: "Multi-appareils en temps réel" },
  { icon: Smartphone, title: "Disponible partout", description: "Web, iOS et Android" },
  { icon: Feather, title: "Écriture fluide", description: "Expérience optimisée" },
];

const securityFeatures = [
  { icon: Lock, title: "Chiffrement", description: "Vos écrits sont chiffrés de bout en bout" },
  { icon: Eye, title: "Contrôle total", description: "Vous décidez ce que vous partagez" },
  { icon: EyeOff, title: "Sans publicité", description: "Aucune exploitation de vos données" },
  { icon: Shield, title: "Vos données", description: "Elles vous appartiennent, toujours" },
];

const testimonials = [
  {
    quote: "Kaika m'aide enfin à écrire tous les jours. C'est devenu mon refuge.",
    author: "Elise",
    role: "Utilisatrice depuis 6 mois",
    avatar: "🌸"
  },
  {
    quote: "Un outil puissant pour mettre des mots sur mes émotions.",
    author: "Mehdi",
    role: "Auteur et coach",
    avatar: "🌿"
  },
  {
    quote: "L'écriture à deux avec ma fille a transformé notre relation.",
    author: "Sophie",
    role: "Mère de famille",
    avatar: "💜"
  },
];

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  // Global scroll progress for progress bar
  const { scrollYProgress: globalScrollProgress } = useScroll();
  
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);

  // UI States
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Track scroll position for header and back-to-top button
  useMotionValueEvent(globalScrollProgress, "change", (latest) => {
    setIsScrolled(latest > 0.02);
    setShowBackToTop(latest > 0.2);
  });

  // Smooth scroll function
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsMobileMenuOpen(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem("kaika-cookie-consent");
    if (!consent) {
      // Show banner after a short delay for better UX
      const timer = setTimeout(() => setShowCookieBanner(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleCookieAccept = () => {
    localStorage.setItem("kaika-cookie-consent", "accepted");
    setShowCookieBanner(false);
  };

  const handleCookieDecline = () => {
    localStorage.setItem("kaika-cookie-consent", "declined");
    setShowCookieBanner(false);
  };

  return (
    <div className="min-h-screen overflow-x-hidden scroll-smooth">
      {/* Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 origin-left z-[60]"
        style={{ scaleX: globalScrollProgress }}
      />

      {/* Sticky Header */}
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? "bg-white/80 backdrop-blur-xl shadow-soft border-b border-kaika-slate-100/50" 
            : "bg-transparent"
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3" onClick={() => scrollToTop()}>
            <motion.div
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-kaika-lavender-400 via-kaika-peach-300 to-kaika-mint-400 flex items-center justify-center shadow-glow"
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
            >
              <Sparkles className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </motion.div>
            <span className="text-xl sm:text-2xl font-bold text-kaika-slate-800 tracking-tight">
              Kaika
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {[
              { id: "features", label: "Fonctionnalités" },
              { id: "security", label: "Sécurité" },
              { id: "download", label: "Application" },
              { id: "pricing", label: "Offres" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="text-kaika-slate-600 hover:text-kaika-lavender-600 transition-colors font-medium relative group"
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-kaika-lavender-500 transition-all group-hover:w-full" />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="hidden sm:block">
              <Button variant="ghost">Connexion</Button>
            </Link>
            <Link href="/auth/register" className="hidden sm:block">
              <Button variant="default" className="shadow-soft">Commencer</Button>
            </Link>
            
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-xl hover:bg-kaika-lavender-50 transition-colors"
              aria-label="Menu"
            >
              <Menu className="w-6 h-6 text-kaika-slate-700" />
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
              className="md:hidden bg-white/95 backdrop-blur-xl border-t border-kaika-slate-100"
            >
              <div className="px-4 py-6 space-y-4">
                {[
                  { id: "features", label: "Fonctionnalités" },
                  { id: "security", label: "Sécurité" },
                  { id: "download", label: "Application" },
                  { id: "pricing", label: "Offres" },
                ].map((item, index) => (
                  <motion.button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className="block w-full text-left py-3 px-4 rounded-xl text-kaika-slate-700 hover:bg-kaika-lavender-50 hover:text-kaika-lavender-600 transition-colors font-medium"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    {item.label}
                  </motion.button>
                ))}
                <div className="pt-4 border-t border-kaika-slate-100 space-y-3">
                  <Link href="/auth/login" className="block">
                    <Button variant="outline" className="w-full">Connexion</Button>
                  </Link>
                  <Link href="/auth/register" className="block">
                    <Button variant="premium" className="w-full">Commencer gratuitement</Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex flex-col pt-20">
        {/* Animated Background */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <motion.div 
            className="absolute top-0 -left-1/4 w-[600px] h-[600px] bg-kaika-lavender-200/50 rounded-full blur-[100px]"
            animate={{ 
              x: [0, 50, 0],
              y: [0, 30, 0],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div 
            className="absolute top-1/4 -right-1/4 w-[500px] h-[500px] bg-kaika-peach-200/50 rounded-full blur-[100px]"
            animate={{ 
              x: [0, -30, 0],
              y: [0, 50, 0],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div 
            className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-kaika-mint-200/40 rounded-full blur-[100px]"
            animate={{ 
              x: [0, 40, 0],
              y: [0, -30, 0],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />
          
          {/* Floating particles */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-kaika-lavender-400/30"
              style={{
                left: `${20 + i * 15}%`,
                top: `${30 + (i % 3) * 20}%`,
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 3 + i * 0.5,
                repeat: Infinity,
                delay: i * 0.3,
              }}
            />
          ))}
        </div>

        <motion.div 
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="flex-1 flex flex-col"
        >

          {/* Hero Content */}
          <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
            <div className="text-center max-w-4xl mx-auto">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
                className="mb-8"
              >
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-kaika-lavender-100 to-kaika-peach-100 text-kaika-lavender-700 text-sm font-medium border border-kaika-lavender-200/50">
                  <motion.span
                    animate={{ rotate: [0, 15, -15, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    🌸
                  </motion.span>
                  Écrire pour se révéler
              </span>
            </motion.div>

            <motion.h1
                className="text-4xl sm:text-5xl lg:text-6xl font-bold text-kaika-slate-800 mb-8 leading-[1.15] tracking-tight"
                initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
            >
                Écrivez. Ressentez.{" "}
                <br className="hidden sm:block" />
                <span className="text-gradient">Explorez votre monde intérieur.</span>
            </motion.h1>

            <motion.p
                className="text-lg sm:text-xl text-kaika-slate-500 mb-12 max-w-3xl mx-auto leading-relaxed font-light"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
                Kaika est l'application d'écriture émotionnelle qui vous aide à mieux vous comprendre, 
                à raconter votre histoire et à partager des moments qui comptent.
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Link href="/auth/register">
                  <Button variant="premium" size="xl" className="gap-3 group text-lg px-8 py-6 rounded-2xl shadow-kaika">
                  <PenLine className="w-5 h-5" />
                  Commencer gratuitement
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
                <a href="#features">
                  <Button variant="outline" size="xl" className="gap-2 text-lg px-8 py-6 rounded-2xl border-2">
                    Découvrir les fonctionnalités
                    <ChevronDown className="w-5 h-5" />
                  </Button>
                </a>
            </motion.div>

            {/* Stats */}
            <motion.div
                className="flex flex-wrap items-center justify-center gap-8 sm:gap-16 mt-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
                {[
                  { value: "∞", label: "Entrées illimitées" },
                  { value: "100%", label: "Privé & sécurisé" },
                  { value: "0€", label: "Pour commencer" },
                ].map((stat, i) => (
                  <motion.div 
                    key={stat.label}
                    className="text-center"
                    whileHover={{ scale: 1.05 }}
                  >
                    <p className="text-4xl sm:text-5xl font-bold text-gradient">{stat.value}</p>
                    <p className="text-sm text-kaika-slate-500 mt-1">{stat.label}</p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* Scroll indicator */}
          <motion.div 
            className="pb-8 flex justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <motion.a 
              href="#about"
              className="flex flex-col items-center gap-2 text-kaika-slate-400 hover:text-kaika-lavender-500 transition-colors"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="text-xs uppercase tracking-widest">Découvrir</span>
              <ChevronDown className="w-5 h-5" />
            </motion.a>
          </motion.div>
        </motion.div>
      </section>

      {/* Section 2 — Ce qu'est Kaika */}
      <section id="about" className="py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-kaika-lavender-50/30 to-transparent -z-10" />
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-kaika-lavender-600 font-medium mb-4 block">🌿 Découvrez Kaika</span>
            <h2 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-6">
              Un espace intime et sécurisé
            </h2>
            <p className="text-xl text-kaika-slate-500 max-w-2xl mx-auto leading-relaxed">
              Kaika est un espace conçu pour vous permettre de vous reconnecter à vous-même.
              <br className="hidden sm:block" />
              <span className="text-kaika-lavender-600 font-medium">Écrivez, relisez, partagez — à votre rythme.</span>
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {kaikaFeatures.map((feature, index) => (
              <motion.div
                key={feature.text}
                className="group relative bg-white/80 backdrop-blur-sm rounded-3xl p-6 border border-kaika-slate-100 shadow-soft hover:shadow-premium transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-kaika-lavender-100 to-kaika-peach-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-kaika-lavender-600" />
                </div>
                <p className="text-kaika-slate-700 font-medium leading-relaxed">
                  {feature.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3 — Les 4 fonctionnalités principales */}
      <section id="features" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-kaika-peach-600 font-medium mb-4 block">🌟 Fonctionnalités</span>
            <h2 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-6">
              Quatre façons de vous exprimer
            </h2>
            <p className="text-xl text-kaika-slate-500 max-w-2xl mx-auto">
              Des outils puissants pour explorer votre monde intérieur
            </p>
          </motion.div>

          <div className="space-y-24">
            {mainFeatures.map((feature, index) => (
              <motion.div
                key={feature.id}
                className={`flex flex-col ${index % 2 === 1 ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-12 lg:gap-20`}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
              >
                {/* Content */}
                <div className="flex-1 max-w-xl">
                  <motion.div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-lg`}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                  >
                    <feature.icon className="w-8 h-8 text-white" />
                  </motion.div>
                  
                  <h3 className="text-3xl sm:text-4xl font-bold text-kaika-slate-800 mb-4">
                    {feature.title}
                  </h3>
                  
                  <p className="text-lg text-kaika-slate-500 mb-8 leading-relaxed">
                    {feature.description}
                  </p>
                  
                  <div className="grid sm:grid-cols-2 gap-4">
                    {feature.features.map((item, i) => (
                      <motion.div
                        key={item.text}
                        className="flex items-center gap-3 p-3 rounded-xl bg-white/60 border border-kaika-slate-100"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                      >
                        <div className={`w-8 h-8 rounded-lg ${feature.iconBg} flex items-center justify-center flex-shrink-0`}>
                          <item.icon className="w-4 h-4" />
                        </div>
                        <span className="text-sm text-kaika-slate-700 font-medium">{item.text}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Visual Card */}
                <div className="flex-1 w-full max-w-lg">
                  <motion.div
                    className={`relative bg-gradient-to-br ${feature.bgGradient} rounded-3xl p-8 border border-white/40 shadow-premium overflow-hidden`}
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Decorative elements */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/30 rounded-full blur-xl" />
                    
                    {/* Mock UI */}
                    <div className="relative space-y-4">
                      <div className="flex items-center gap-3 mb-6">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center`}>
                          <feature.icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="h-3 w-24 bg-kaika-slate-300/50 rounded-full" />
                          <div className="h-2 w-16 bg-kaika-slate-200/50 rounded-full mt-2" />
                        </div>
                      </div>
                      
                      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-white/40">
                        <div className="h-2 w-full bg-kaika-slate-200/60 rounded-full mb-3" />
                        <div className="h-2 w-4/5 bg-kaika-slate-200/60 rounded-full mb-3" />
                        <div className="h-2 w-3/5 bg-kaika-slate-200/60 rounded-full" />
                      </div>
                      
                      <div className="flex gap-2">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="h-8 flex-1 bg-white/40 rounded-lg" />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4 — Pourquoi Kaika */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-kaika-lavender-50 via-white to-kaika-peach-50 -z-10" />
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-kaika-mint-600 font-medium mb-4 block">💎 Avantages</span>
            <h2 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-6">
              Pourquoi choisir Kaika ?
            </h2>
            <p className="text-xl text-kaika-slate-500 max-w-2xl mx-auto">
              Une expérience simple, belle et humaine.
              <br />
              Chaque détail a été créé pour vous aider à écrire plus souvent et avec plus de plaisir.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyKaika.map((item, index) => (
              <motion.div
                key={item.title}
                className="group relative bg-white rounded-3xl p-8 border border-kaika-slate-100 shadow-soft hover:shadow-premium transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -5 }}
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-kaika-lavender-100/50 to-transparent rounded-bl-[100px] -z-10" />
                
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-kaika-lavender-100 via-kaika-peach-100 to-kaika-mint-100 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <item.icon className="w-7 h-7 text-kaika-lavender-600" />
                </div>
                
                <h3 className="text-xl font-bold text-kaika-slate-800 mb-2">
                  {item.title}
                </h3>
                <p className="text-kaika-slate-500">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5 — Sécurité */}
      <section id="security" className="py-32 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-kaika-lavender-600 font-medium mb-4 block">🔐 Sécurité</span>
              <h2 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-6">
                Votre vie privée est notre priorité
              </h2>
              <p className="text-xl text-kaika-slate-500 mb-10 leading-relaxed">
                Nous croyons que vos pensées les plus intimes méritent la plus grande protection. 
                C'est pourquoi nous avons conçu Kaika avec la confidentialité au cœur de tout.
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                {securityFeatures.map((feature, index) => (
                  <motion.div
                    key={feature.title}
                    className="flex gap-4 p-4 rounded-2xl bg-kaika-slate-50 border border-kaika-slate-100"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-kaika-lavender-100 flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-6 h-6 text-kaika-lavender-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-kaika-slate-800 mb-1">{feature.title}</h4>
                      <p className="text-sm text-kaika-slate-500">{feature.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              className="relative"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="relative bg-gradient-to-br from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 rounded-3xl p-1">
                <div className="bg-white rounded-[22px] p-8 sm:p-12">
              <div className="text-center">
                    <motion.div
                      className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-kaika-lavender-100 to-kaika-mint-100 flex items-center justify-center mb-6"
                      animate={{ 
                        boxShadow: [
                          "0 0 0 0 rgba(161, 123, 255, 0)",
                          "0 0 0 20px rgba(161, 123, 255, 0.1)",
                          "0 0 0 0 rgba(161, 123, 255, 0)"
                        ]
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Shield className="w-12 h-12 text-kaika-lavender-600" />
                    </motion.div>
                    <h3 className="text-2xl font-bold text-kaika-slate-800 mb-3">
                      Protection totale
                    </h3>
                    <p className="text-kaika-slate-500 mb-6">
                      Vos données sont chiffrées et ne sont jamais vendues ou partagées
                    </p>
                    <div className="flex items-center justify-center gap-2 text-kaika-mint-600 font-medium">
                      <Check className="w-5 h-5" />
                      Conforme RGPD
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Decorative */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-kaika-lavender-200/50 rounded-full blur-2xl -z-10" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-kaika-mint-200/50 rounded-full blur-2xl -z-10" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 6 — App Preview */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-kaika-slate-50 to-white -z-10" />
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-kaika-peach-600 font-medium mb-4 block">📱 Aperçu</span>
            <h2 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-6">
              Une interface pensée pour vous
            </h2>
            <p className="text-xl text-kaika-slate-500 max-w-2xl mx-auto">
              Simple, élégante et intuitive — concentrez-vous sur l'essentiel : écrire.
            </p>
          </motion.div>

          {/* Mockup showcase */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="bg-gradient-to-br from-kaika-lavender-100 via-kaika-peach-50 to-kaika-mint-100 rounded-3xl p-8 sm:p-12 border border-white/60 shadow-premium">
              <div className="grid md:grid-cols-3 gap-6">
                {/* Phone mockup 1 */}
                <motion.div 
                  className="bg-white rounded-3xl p-4 shadow-soft border border-kaika-slate-100"
                  whileHover={{ y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="bg-kaika-slate-50 rounded-2xl p-4 mb-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-kaika-lavender-200" />
                      <div>
                        <div className="h-3 w-20 bg-kaika-slate-200 rounded-full" />
                        <div className="h-2 w-14 bg-kaika-slate-100 rounded-full mt-1" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 w-full bg-kaika-slate-200 rounded-full" />
                      <div className="h-2 w-4/5 bg-kaika-slate-200 rounded-full" />
                      <div className="h-2 w-3/5 bg-kaika-slate-200 rounded-full" />
                    </div>
                  </div>
                  <div className="text-center text-sm text-kaika-slate-500 font-medium">Journal</div>
                </motion.div>

                {/* Phone mockup 2 - Main */}
                <motion.div 
                  className="bg-white rounded-3xl p-4 shadow-premium border border-kaika-slate-100 md:-mt-4 md:mb-4"
                  whileHover={{ y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="bg-gradient-to-br from-kaika-lavender-100 to-kaika-peach-100 rounded-2xl p-6 mb-4">
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <span className="text-3xl">✨</span>
                    </div>
                    <div className="text-center mb-4">
                      <div className="h-4 w-32 bg-kaika-slate-300/50 rounded-full mx-auto mb-2" />
                      <div className="h-3 w-24 bg-kaika-slate-200/50 rounded-full mx-auto" />
                    </div>
                    <div className="grid grid-cols-5 gap-2 mt-6">
                      {["😊", "😢", "😡", "😰", "🥰"].map((emoji) => (
                        <div key={emoji} className="aspect-square rounded-xl bg-white/60 flex items-center justify-center text-xl">
                          {emoji}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-center text-sm text-kaika-slate-500 font-medium">Humeur</div>
                </motion.div>

                {/* Phone mockup 3 */}
                <motion.div 
                  className="bg-white rounded-3xl p-4 shadow-soft border border-kaika-slate-100"
                  whileHover={{ y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="bg-kaika-slate-50 rounded-2xl p-4 mb-4">
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-3 p-2 rounded-xl bg-white">
                          <div className={`w-8 h-8 rounded-lg ${
                            i === 1 ? 'bg-kaika-lavender-200' : 
                            i === 2 ? 'bg-kaika-peach-200' : 'bg-kaika-mint-200'
                          }`} />
                          <div className="flex-1">
                            <div className="h-2 w-16 bg-kaika-slate-200 rounded-full" />
                            <div className="h-1.5 w-10 bg-kaika-slate-100 rounded-full mt-1" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-center text-sm text-kaika-slate-500 font-medium">Chapitres</div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section — Téléchargez l'app */}
      <section id="download" className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-kaika-lavender-600 via-kaika-peach-500 to-kaika-mint-500 -z-10" />
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <motion.div
              className="text-center lg:text-left"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <motion.div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-medium mb-6"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
              >
                <Smartphone className="w-4 h-4" />
                Disponible sur mobile
              </motion.div>
              
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                Emportez Kaika partout avec vous
              </h2>
              
              <p className="text-xl text-white/90 mb-8 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Écrivez où que vous soyez. Capturez vos pensées au moment où elles surgissent. 
                Synchronisation automatique entre tous vos appareils.
              </p>
              
              {/* App Store Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                <motion.a
                  href="#"
                  className="group flex items-center gap-3 bg-black hover:bg-gray-900 text-white px-6 py-4 rounded-xl transition-all shadow-lg hover:shadow-xl"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  <div className="text-left">
                    <div className="text-xs text-gray-300">Télécharger sur</div>
                    <div className="text-lg font-semibold">App Store</div>
                  </div>
                </motion.a>
                
                <motion.a
                  href="#"
                  className="group flex items-center gap-3 bg-black hover:bg-gray-900 text-white px-6 py-4 rounded-xl transition-all shadow-lg hover:shadow-xl"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                  </svg>
                  <div className="text-left">
                    <div className="text-xs text-gray-300">Disponible sur</div>
                    <div className="text-lg font-semibold">Google Play</div>
                  </div>
                </motion.a>
              </div>
              
              {/* Features list */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-white/80 text-sm">
                <span className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-kaika-mint-300" />
                  Gratuit
                </span>
                <span className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-kaika-mint-300" />
                  Synchronisation cloud
                </span>
                <span className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-kaika-mint-300" />
                  Mode hors-ligne
                </span>
              </div>
            </motion.div>

            {/* Phone Mockup */}
            <motion.div
              className="relative flex justify-center lg:justify-end"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="relative">
                {/* Phone frame */}
                <motion.div 
                  className="relative w-64 sm:w-72 bg-gray-900 rounded-[3rem] p-3 shadow-2xl"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  {/* Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-gray-900 rounded-b-2xl z-10" />
                  
                  {/* Screen */}
                  <div className="bg-gradient-to-br from-kaika-lavender-100 via-white to-kaika-peach-50 rounded-[2.5rem] overflow-hidden aspect-[9/19]">
                    {/* App content mockup */}
                    <div className="p-6 pt-10 h-full flex flex-col">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-kaika-lavender-400 to-kaika-peach-400 flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-semibold text-kaika-slate-800 text-sm">Kaika</span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-kaika-lavender-100" />
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 space-y-4">
                        <div className="bg-white/80 rounded-2xl p-4 shadow-soft">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xl">✨</span>
                            <span className="text-xs text-kaika-slate-500">Aujourd'hui</span>
                          </div>
                          <div className="h-2 w-4/5 bg-kaika-slate-200 rounded-full mb-2" />
                          <div className="h-2 w-3/5 bg-kaika-slate-100 rounded-full" />
                        </div>
                        
                        <div className="bg-white/60 rounded-2xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xl">🌸</span>
                            <span className="text-xs text-kaika-slate-500">Hier</span>
                          </div>
                          <div className="h-2 w-3/4 bg-kaika-slate-100 rounded-full" />
                        </div>
                        
                        <div className="bg-white/40 rounded-2xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xl">🌿</span>
                            <span className="text-xs text-kaika-slate-400">Lundi</span>
                          </div>
                          <div className="h-2 w-2/3 bg-kaika-slate-100 rounded-full" />
                        </div>
                      </div>
                      
                      {/* Bottom nav */}
                      <div className="flex justify-around pt-4 border-t border-kaika-slate-100">
                        <div className="w-10 h-10 rounded-xl bg-kaika-lavender-100 flex items-center justify-center">
                          <BookOpen className="w-5 h-5 text-kaika-lavender-600" />
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-kaika-lavender-500 to-kaika-peach-400 flex items-center justify-center shadow-lg">
                          <PenLine className="w-5 h-5 text-white" />
                        </div>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center">
                          <Heart className="w-5 h-5 text-kaika-slate-400" />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
                
                {/* Floating badges */}
                <motion.div
                  className="absolute -left-8 top-1/4 bg-white rounded-2xl p-3 shadow-premium"
                  animate={{ y: [0, -5, 0], rotate: [-2, 2, -2] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-kaika-mint-100 flex items-center justify-center">
                      <Cloud className="w-4 h-4 text-kaika-mint-600" />
                    </div>
                    <span className="text-xs font-medium text-kaika-slate-700">Sync</span>
                  </div>
                </motion.div>
                
                <motion.div
                  className="absolute -right-4 bottom-1/3 bg-white rounded-2xl p-3 shadow-premium"
                  animate={{ y: [0, 5, 0], rotate: [2, -2, 2] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-kaika-peach-100 flex items-center justify-center">
                      <Heart className="w-4 h-4 text-kaika-peach-600" />
                    </div>
                    <span className="text-xs font-medium text-kaika-slate-700">😊</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 7 — Témoignages */}
      <section className="py-32 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-kaika-lavender-600 font-medium mb-4 block">💬 Témoignages</span>
            <h2 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-6">
              Ce qu'ils disent de Kaika
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.author}
                className="relative bg-white rounded-3xl p-8 border border-kaika-slate-100 shadow-soft"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <Quote className="w-10 h-10 text-kaika-lavender-200 mb-4" />
                
                <p className="text-lg text-kaika-slate-700 mb-6 leading-relaxed italic">
                  "{testimonial.quote}"
                </p>
                
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-kaika-lavender-100 to-kaika-peach-100 flex items-center justify-center text-2xl">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-kaika-slate-800">{testimonial.author}</p>
                    <p className="text-sm text-kaika-slate-500">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8 — Offre / Pricing */}
      <section id="pricing" className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-kaika-lavender-50 via-white to-kaika-mint-50 -z-10" />
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-kaika-peach-600 font-medium mb-4 block">💸 Tarifs</span>
            <h2 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-6">
              Commencez gratuitement
            </h2>
            <p className="text-xl text-kaika-slate-500 max-w-2xl mx-auto">
              Écrivez sans limite. Évoluez quand vous êtes prêt.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <motion.div
              className="bg-white rounded-3xl p-8 border border-kaika-slate-200 shadow-soft"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -5 }}
            >
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-kaika-slate-800 mb-2">Gratuit</h3>
                <p className="text-kaika-slate-500">Pour commencer votre voyage</p>
              </div>
              
              <div className="mb-8">
                <span className="text-5xl font-bold text-kaika-slate-800">0€</span>
                <span className="text-kaika-slate-500">/mois</span>
              </div>
              
              <ul className="space-y-4 mb-8">
                {[
                  "Écriture illimitée",
                  "Journal personnel",
                  "Suivi d'humeur basique",
                  "Synchronisation cloud",
                  "Application mobile",
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-kaika-mint-100 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-kaika-mint-600" />
                    </div>
                    <span className="text-kaika-slate-600">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Link href="/auth/register" className="block">
                <Button variant="outline" size="lg" className="w-full rounded-xl">
                  Commencer gratuitement
                </Button>
              </Link>
            </motion.div>

            {/* Premium Plan */}
            <motion.div
              className="relative bg-gradient-to-br from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 rounded-3xl p-1"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -5 }}
            >
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-kaika-lavender-600 text-white text-sm font-medium shadow-lg">
                  <Zap className="w-4 h-4" />
                  Populaire
                </span>
              </div>
              
              <div className="bg-white rounded-[22px] p-8">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-kaika-slate-800 mb-2">Premium</h3>
                  <p className="text-kaika-slate-500">Pour aller plus loin</p>
                </div>
                
                <div className="mb-8">
                  <span className="text-5xl font-bold text-gradient">9€</span>
                  <span className="text-kaika-slate-500">/mois</span>
                </div>
                
                <ul className="space-y-4 mb-8">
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
                      <div className="w-5 h-5 rounded-full bg-kaika-lavender-100 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-kaika-lavender-600" />
                      </div>
                      <span className="text-kaika-slate-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Link href="/auth/register" className="block">
                  <Button variant="premium" size="lg" className="w-full rounded-xl gap-2">
                    <Star className="w-4 h-4" />
                    Explorer la version premium
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 9 — Final CTA */}
      <section className="py-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <motion.div
            className="relative bg-gradient-to-br from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 rounded-[2.5rem] p-12 sm:p-16 text-center shadow-kaika overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-60 h-60 bg-white/10 rounded-full blur-3xl" />
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <span className="text-5xl mb-6 block">📩</span>
              
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                Prêt à transformer votre façon d'écrire ?
            </h2>
              
              <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto leading-relaxed">
                Kaika vous accompagne à chaque étape de votre histoire.
                <br className="hidden sm:block" />
                Commencez votre voyage d'écriture dès aujourd'hui.
              </p>
              
            <Link href="/auth/register">
              <Button
                size="xl"
                  className="bg-white text-kaika-lavender-600 hover:bg-white/90 gap-3 group text-lg px-10 py-7 rounded-2xl shadow-premium font-semibold"
                >
                  <PenLine className="w-6 h-6" />
                  Créer mon espace d'écriture
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 border-t border-kaika-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div className="md:col-span-2">
              <Link href="/" className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-lavender-400 via-kaika-peach-300 to-kaika-mint-400 flex items-center justify-center shadow-soft">
                  <Sparkles className="w-5 h-5 text-white" />
              </div>
                <span className="text-xl font-bold text-kaika-slate-800">
                Kaika
              </span>
              </Link>
              <p className="text-kaika-slate-500 max-w-sm leading-relaxed">
                L'application d'écriture émotionnelle qui vous aide à mieux vous comprendre et à raconter votre histoire.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="font-semibold text-kaika-slate-800 mb-4">Produit</h4>
              <ul className="space-y-3">
                <li><a href="#features" className="text-kaika-slate-500 hover:text-kaika-lavender-600 transition-colors">Fonctionnalités</a></li>
                <li><a href="#pricing" className="text-kaika-slate-500 hover:text-kaika-lavender-600 transition-colors">Tarifs</a></li>
                <li><a href="#security" className="text-kaika-slate-500 hover:text-kaika-lavender-600 transition-colors">Sécurité</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-kaika-slate-800 mb-4">Légal</h4>
              <ul className="space-y-3">
                <li><Link href="/legal" className="text-kaika-slate-500 hover:text-kaika-lavender-600 transition-colors">Mentions légales</Link></li>
                <li><Link href="/privacy" className="text-kaika-slate-500 hover:text-kaika-lavender-600 transition-colors">Confidentialité</Link></li>
                <li><Link href="/terms" className="text-kaika-slate-500 hover:text-kaika-lavender-600 transition-colors">CGU</Link></li>
                <li><Link href="/contact" className="text-kaika-slate-500 hover:text-kaika-lavender-600 transition-colors">Contact</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-kaika-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-kaika-slate-400">
              © {new Date().getFullYear()} Kaika. Fait avec 💜 pour votre bien-être.
            </p>
            <div className="flex items-center gap-4">
              <span className="text-sm text-kaika-slate-400">🌸 Écrire pour se révéler</span>
            </div>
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
            className="fixed bottom-24 right-4 z-40 w-12 h-12 rounded-full bg-white shadow-premium border border-kaika-slate-100 flex items-center justify-center text-kaika-lavender-600 hover:bg-kaika-lavender-50 hover:border-kaika-lavender-200 transition-all group"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Retour en haut"
          >
            <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Cookie Consent Banner */}
      <AnimatePresence>
      {showCookieBanner && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-4 right-4 z-50 max-w-sm"
        >
          <div className="bg-white rounded-2xl shadow-premium border border-kaika-slate-100 overflow-hidden">
            {/* Header with gradient */}
            <div className="bg-gradient-to-r from-kaika-lavender-500 via-kaika-peach-400 to-kaika-mint-400 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-white">
                  <Cookie className="w-5 h-5" />
                  <span className="font-semibold">Cookies & Confidentialité</span>
                </div>
                <button
                  onClick={() => setShowCookieBanner(false)}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {/* Content */}
            <div className="p-4">
              <p className="text-sm text-kaika-slate-600 mb-4 leading-relaxed">
                Nous utilisons des cookies pour améliorer votre expérience sur Kaika. 
                Ils nous aident à comprendre comment vous utilisez notre application et à la rendre meilleure.
              </p>
              
              {/* Buttons */}
              <div className="flex flex-col gap-2">
                <Button
                  onClick={handleCookieAccept}
                  variant="premium"
                  className="w-full rounded-xl"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Accepter tous les cookies
                </Button>
                
                <div className="flex gap-2">
                  <Button
                    onClick={handleCookieDecline}
                    variant="outline"
                    className="flex-1 rounded-xl text-sm"
                  >
                    Refuser
                  </Button>
                  <Button
                    variant="ghost"
                    className="flex-1 rounded-xl text-sm"
                    onClick={() => setShowCookieBanner(false)}
                  >
                    <Settings className="w-4 h-4 mr-1" />
                    Personnaliser
                  </Button>
                </div>
              </div>
              
              {/* Privacy link */}
              <p className="text-xs text-kaika-slate-400 mt-3 text-center">
                En savoir plus sur notre{" "}
                <Link href="/privacy" className="text-kaika-lavender-600 hover:underline">
                  politique de confidentialité
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
