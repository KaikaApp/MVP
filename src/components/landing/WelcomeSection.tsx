"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sun, Flame, Zap, PenLine, Calendar, Award } from "lucide-react";
import { FloatingBlobs } from "./illustrations/FloatingBlobs";
import { FadeInWhenVisible, StaggerItem, StaggerWhenVisible } from "./illustrations/LandingMotion";

function MorningDeskIllustration() {
  return (
    <svg
      viewBox="0 0 480 360"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-full h-full"
    >
      <defs>
        {/* Background gradient */}
        <linearGradient id="wBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fdf4f5" />
          <stop offset="60%" stopColor="#f5eef8" />
          <stop offset="100%" stopColor="#fef0ec" />
        </linearGradient>
        {/* Wall gradient */}
        <linearGradient id="wWall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde8ee" />
          <stop offset="100%" stopColor="#f8dfe9" />
        </linearGradient>
        {/* Window sky */}
        <linearGradient id="wSky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#dde9f8" />
          <stop offset="100%" stopColor="#f5e8f6" />
        </linearGradient>
        {/* Sun glow */}
        <radialGradient id="wSun" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#fde68a" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        {/* Desk surface */}
        <linearGradient id="wDesk" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f5ede5" />
          <stop offset="100%" stopColor="#edddd2" />
        </linearGradient>
        {/* Journal cover */}
        <linearGradient id="wJournal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8c5cd" />
          <stop offset="100%" stopColor="#d4a0ad" />
        </linearGradient>
        {/* Journal pages */}
        <linearGradient id="wPages" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fdfaf7" />
          <stop offset="100%" stopColor="#f5ede5" />
        </linearGradient>
        {/* Cup */}
        <linearGradient id="wCup" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f0d9df" />
          <stop offset="100%" stopColor="#e0b8c3" />
        </linearGradient>
        {/* Plant pot */}
        <linearGradient id="wPot" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8c49a" />
          <stop offset="100%" stopColor="#d4a87a" />
        </linearGradient>
        {/* Light ray */}
        <linearGradient id="wRay" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9e7" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#fef9e7" stopOpacity="0" />
        </linearGradient>
        <filter id="wShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#c4849033" />
        </filter>
        <filter id="wSoftBlur">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* Background */}
      <rect width="480" height="360" fill="url(#wBg)" rx="24" />

      {/* Wall */}
      <rect x="0" y="0" width="480" height="220" fill="url(#wWall)" rx="24" />

      {/* Window frame */}
      <rect x="150" y="18" width="180" height="145" rx="10" fill="#f8e8f0" stroke="#e8c8d8" strokeWidth="3" />
      {/* Window sky */}
      <rect x="156" y="24" width="168" height="133" rx="7" fill="url(#wSky)" />
      {/* Sun glow inside window */}
      <ellipse cx="240" cy="65" rx="80" ry="60" fill="url(#wSun)" />
      {/* Sun circle */}
      <circle cx="240" cy="58" r="20" fill="#fef08a" opacity="0.85" />
      <circle cx="240" cy="58" r="13" fill="#fde047" opacity="0.9" />
      {/* Sun rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        const x1 = 240 + Math.cos(rad) * 22;
        const y1 = 58 + Math.sin(rad) * 22;
        const x2 = 240 + Math.cos(rad) * 32;
        const y2 = 58 + Math.sin(rad) * 32;
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="#fde047" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        );
      })}
      {/* Small clouds */}
      <ellipse cx="178" cy="110" rx="18" ry="10" fill="white" opacity="0.7" />
      <ellipse cx="192" cy="105" rx="14" ry="8" fill="white" opacity="0.7" />
      <ellipse cx="298" cy="100" rx="16" ry="9" fill="white" opacity="0.6" />
      <ellipse cx="310" cy="96" rx="11" ry="7" fill="white" opacity="0.6" />
      {/* Window cross bar */}
      <line x1="156" y1="90" x2="324" y2="90" stroke="#e0c8d4" strokeWidth="2" opacity="0.6" />
      <line x1="240" y1="24" x2="240" y2="157" stroke="#e0c8d4" strokeWidth="2" opacity="0.6" />

      {/* Light ray from window onto desk */}
      <polygon points="175,162 305,162 340,360 140,360" fill="url(#wRay)" opacity="0.35" />

      {/* Desk */}
      <rect x="0" y="216" width="480" height="144" fill="url(#wDesk)" rx="0" />
      {/* Desk edge highlight */}
      <rect x="0" y="216" width="480" height="6" fill="#e8d4c4" />
      {/* Desk front face */}
      <rect x="0" y="322" width="480" height="38" fill="#ddc8b4" />

      {/* ---- Plant (left) ---- */}
      {/* Pot */}
      <rect x="52" y="255" width="38" height="34" rx="5" fill="url(#wPot)" />
      <rect x="48" y="252" width="46" height="8" rx="3" fill="#dba87a" />
      {/* Soil */}
      <ellipse cx="71" cy="256" rx="19" ry="5" fill="#b8876a" opacity="0.6" />
      {/* Stems */}
      <path d="M71 252 Q66 235 58 218" stroke="#7bae70" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M71 252 Q76 230 82 210" stroke="#7bae70" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M71 250 Q72 238 71 225" stroke="#7bae70" strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* Leaves */}
      <ellipse cx="57" cy="216" rx="12" ry="6" fill="#8ec985" transform="rotate(-30 57 216)" />
      <ellipse cx="83" cy="208" rx="13" ry="6" fill="#a0d494" transform="rotate(25 83 208)" />
      <ellipse cx="71" cy="222" rx="10" ry="5" fill="#8ec985" />
      {/* Small flower */}
      <circle cx="57" cy="214" r="5" fill="#f9a8c4" opacity="0.85" />
      <circle cx="57" cy="214" r="2.5" fill="#fde68a" />

      {/* ---- Open Journal (center) ---- */}
      <g filter="url(#wShadow)">
        {/* Left page (cover side) */}
        <path d="M148 238 Q185 232 225 236 L225 318 Q185 322 148 318 Z" fill="url(#wJournal)" />
        {/* Right page */}
        <path d="M225 236 Q262 232 298 238 L298 318 Q262 322 225 318 Z" fill="url(#wPages)" />
        {/* Spine */}
        <rect x="222" y="234" width="6" height="86" rx="3" fill="#c48090" />
      </g>
      {/* Lines on right page */}
      {[258, 268, 278, 288, 298, 308].map((y, i) => (
        <line key={i} x1="233" y1={y} x2="290" y2={y}
          stroke="#e8d0d6" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
      ))}
      {/* Short last line */}
      <line x1="233" y1="308" x2="265" y2="308" stroke="#e8d0d6" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
      {/* Writing text (simulated) */}
      <rect x="233" y="255" width="42" height="5" rx="2" fill="#c8a4ac" opacity="0.5" />
      <rect x="233" y="265" width="55" height="5" rx="2" fill="#c8a4ac" opacity="0.4" />
      <rect x="233" y="275" width="35" height="5" rx="2" fill="#c8a4ac" opacity="0.35" />
      {/* Left page decoration */}
      <circle cx="183" cy="262" r="20" fill="white" opacity="0.35" />
      <text x="183" y="267" textAnchor="middle" fontSize="20" fill="#d4909e">🌸</text>
      <line x1="155" y1="280" x2="215" y2="280" stroke="#d4a4b0" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.5" />
      <line x1="155" y1="292" x2="215" y2="292" stroke="#d4a4b0" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.5" />
      <line x1="155" y1="304" x2="215" y2="304" stroke="#d4a4b0" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.5" />
      {/* Pen on journal */}
      <rect x="290" y="230" width="5" height="68" rx="2.5" fill="#c4849a" transform="rotate(8 295 265)" />
      <polygon points="290,296 295,296 292,310" fill="#a86878" transform="rotate(8 295 265)" />

      {/* ---- Cup of tea (right) ---- */}
      {/* Saucer */}
      <ellipse cx="380" cy="307" rx="28" ry="7" fill="#e8c8d4" />
      {/* Cup body */}
      <path d="M357 270 Q356 307 352 307 L408 307 Q404 307 403 270 Z" fill="url(#wCup)" />
      {/* Cup top ellipse */}
      <ellipse cx="380" cy="270" rx="23" ry="7" fill="#f4dce4" />
      {/* Tea surface */}
      <ellipse cx="380" cy="270" rx="20" ry="6" fill="#d4956a" opacity="0.5" />
      {/* Handle */}
      <path d="M403 278 Q420 278 420 290 Q420 302 403 302" stroke="#e0b8c4" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {/* Steam */}
      <path d="M370 262 Q367 252 370 244" stroke="#e8d4dc" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M380 260 Q377 248 380 238" stroke="#e8d4dc" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
      <path d="M390 262 Q387 251 390 243" stroke="#e8d4dc" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.5" />
      {/* Small heart on cup */}
      <text x="374" y="292" fontSize="14" fill="#c8849a" opacity="0.8">♡</text>

      {/* ---- Small flowers scattered ---- */}
      <circle cx="320" cy="224" r="4" fill="#f9c4d4" opacity="0.7" />
      <circle cx="320" cy="224" r="1.8" fill="#fde68a" opacity="0.8" />
      <circle cx="330" cy="230" r="3" fill="#f0b4c8" opacity="0.6" />

      {/* ---- Decorative sparkles ---- */}
      <text x="108" y="200" fontSize="14" opacity="0.5">✨</text>
      <text x="348" y="195" fontSize="11" opacity="0.4">✦</text>
      <text x="428" y="238" fontSize="10" opacity="0.4">✦</text>
    </svg>
  );
}

const features = [
  {
    icon: Sun,
    title: "Message de bienvenue",
    description: "Chaque jour, un mot doux et personnalisé pour vous accueillir et vous inspirer.",
    color: "text-gold-500",
    bgColor: "bg-gold-200/50",
  },
  {
    icon: Flame,
    title: "Jauge d'élan",
    description: "Visualisez votre momentum d'écriture avec une jauge douce qui célèbre votre régularité.",
    color: "text-rose-500",
    bgColor: "bg-rose-100",
  },
  {
    icon: Zap,
    title: "Raccourcis rapides",
    description: "Accédez en un clic à vos espaces préférés : journal, classeurs, complice...",
    color: "text-lilas-500",
    bgColor: "bg-lilas-100",
  },
  {
    icon: PenLine,
    title: "Rituel du jour",
    description: "Une suggestion d'écriture quotidienne pour nourrir votre pratique et votre créativité.",
    color: "text-peach-400",
    bgColor: "bg-peach-100",
  },
  {
    icon: Calendar,
    title: "Suivi bienveillant",
    description: "Pas de pression, juste de la douceur. Votre streak célèbre vos efforts sans culpabiliser.",
    color: "text-dusty",
    bgColor: "bg-rose-50",
  },
  {
    icon: Award,
    title: "Petites victoires",
    description: "Des badges discrets qui reconnaissent votre cheminement et vos moments de courage.",
    color: "text-gold-400",
    bgColor: "bg-gold-200/30",
  },
];

const easeOut = [0.22, 1, 0.36, 1] as const;

export function WelcomeSection() {
  const reduce = useReducedMotion();

  return (
    <section
      id="welcome"
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-lilas-50/30 to-white" />
      <FloatingBlobs variant="section" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <FadeInWhenVisible>
            <span className="inline-block px-4 py-1.5 rounded-full bg-lilas-100 text-lilas-500 text-xs uppercase tracking-[0.15em] font-medium mb-4">
              Accueil personnalisé
            </span>
          </FadeInWhenVisible>
          <FadeInWhenVisible delay={0.06}>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
              Un accueil pensé pour vous
            </h2>
          </FadeInWhenVisible>
          <FadeInWhenVisible delay={0.1}>
            <p className="text-lg text-text-secondary max-w-lg mx-auto">
              Dès votre arrivée, Kaika vous enveloppe de douceur et vous guide vers l&apos;écriture
            </p>
          </FadeInWhenVisible>
        </div>

        {/* Photo + jauge */}
        <div className="grid md:grid-cols-2 gap-10 items-center max-w-4xl mx-auto mb-16">
          <FadeInWhenVisible className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-card border border-white/80">
            <MorningDeskIllustration />
          </FadeInWhenVisible>

          <FadeInWhenVisible delay={0.12}>
            <div className="relative p-8 rounded-3xl bg-white/80 backdrop-blur-sm border border-rose-100/50 shadow-soft">
              <div className="text-center mb-6">
                <p className="text-sm text-text-muted mb-2">Votre élan d&apos;écriture</p>
                <div className="flex items-center justify-center gap-2">
                  <Flame className="w-5 h-5 text-rose-500" />
                  <span className="text-2xl font-display text-text-primary">7 jours</span>
                </div>
              </div>

              <div className="relative h-4 rounded-full bg-cream-200 overflow-hidden mb-4">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full w-[70%] origin-left"
                  style={{
                    background: "linear-gradient(90deg, #fbb6c4 0%, #bfa3e6 100%)",
                  }}
                  initial={reduce ? false : { scaleX: 0 }}
                  whileInView={reduce ? undefined : { scaleX: 1 }}
                  viewport={{ once: true, margin: "-20px" }}
                  transition={{ duration: 1, ease: easeOut, delay: 0.15 }}
                />
              </div>
            
            {/* Week dots */}
            <div className="flex justify-between px-2">
              {["L", "M", "M", "J", "V", "S", "D"].map((day, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      i < 5 
                        ? "bg-gradient-to-br from-rose-400 to-lilas-400" 
                        : "bg-cream-200"
                    }`}
                  />
                  <span className="text-[10px] text-text-muted">{day}</span>
                </div>
              ))}
            </div>
            </div>
          </FadeInWhenVisible>
        </div>

        {/* Features Grid */}
        <StaggerWhenVisible className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature) => {
            const IconComponent = feature.icon;
            return (
              <StaggerItem key={feature.title}>
                <div className="flex items-start gap-4 p-5 rounded-2xl bg-white/60 backdrop-blur-sm border border-rose-100/30 hover:border-rose-200/50 transition-all duration-300 hover:-translate-y-1">
                  <div
                    className={`w-12 h-12 rounded-xl ${feature.bgColor} flex items-center justify-center shrink-0`}
                  >
                    <IconComponent className={`w-5 h-5 ${feature.color}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerWhenVisible>
      </div>
    </section>
  );
}
