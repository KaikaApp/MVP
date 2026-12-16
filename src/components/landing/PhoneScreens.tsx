"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  AlignLeft,
  ArrowUp,
  BarChart3,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Flame,
  Frown,
  GraduationCap,
  Headset,
  Heart,
  History,
  Lightbulb,
  Link2Off,
  Lock,
  Mail,
  MailOpen,
  MoreVertical,
  Music2,
  NotebookPen,
  Pencil,
  Plane,
  Plus,
  Search,
  Send,
  Share,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Type,
  User,
  Users,
  Wind,
  Baby,
  type LucideIcon,
} from "lucide-react";
import { MorphShape, effectsDefault, spatialDefault, spatialSlow, inViewOnce } from "./m3";
import { phoneReveal } from "./AppPhone";

/*
 * Miniatures des écrans de l'app mobile, pour les sections de la landing.
 * Chaque écran suit la page Flutter correspondante (Kaika/lib/features/...) :
 * mêmes textes, mêmes icônes, mêmes formes et tons. Les contenus d'exemple
 * (prénoms, titres, chiffres) sont fictifs.
 */

const serif = "font-serif";

/* ------------------------------------------------------------------ */
/* Accueil, plus bas : activité de la semaine, dernier écrit, idées    */
/* (features/home/presentation/pages/home_page.dart)                   */
/* ------------------------------------------------------------------ */

const WEEK = [
  { d: "Lu", w: 180 },
  { d: "Ma", w: 420 },
  { d: "Me", w: 610 },
  { d: "Je", w: 0 },
  { d: "Ve", w: 260 },
  { d: "Sa", w: 0 },
  { d: "Di", w: 0 },
];
const TODAY = 4;

export function HomeActivityScreen() {
  const max = Math.max(...WEEK.map((d) => d.w));
  return (
    <>
      {/* Activité d'écriture */}
      <motion.div {...phoneReveal(0)} className="rounded-[1.1rem] bg-m3-surface-container-low p-2.5">
        <div className="flex items-center gap-1.5">
          <MorphShape shape="cookie9" className="h-6 w-6 shrink-0 text-m3-primary-container">
            <BarChart3 className="h-3 w-3 text-m3-on-primary-container" />
          </MorphShape>
          <div className="min-w-0">
            <p className="text-[8.5px] font-semibold leading-tight text-m3-on-surface">Activité d&apos;écriture</p>
            <p className="text-[5.5px] leading-tight text-m3-on-surface-variant">Cette semaine (lun. → dim.)</p>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {[
            { icon: AlignLeft, ink: "text-m3-primary", v: "1 470", l: "mots saisis" },
            { icon: Type, ink: "text-m3-secondary", v: "8 310", l: "caractères" },
          ].map(({ icon: Icon, ink, v, l }) => (
            <div key={l} className="rounded-lg bg-m3-surface-container-lowest px-1.5 py-1">
              <Icon className={`h-2.5 w-2.5 ${ink}`} />
              <p className="text-[10px] font-semibold leading-tight text-m3-on-surface">{v}</p>
              <p className="text-[5.5px] leading-tight text-m3-on-surface-variant">{l}</p>
            </div>
          ))}
        </div>
        <p className="mt-1.5 text-[5.5px] leading-snug text-m3-on-surface-variant">
          Jour le plus riche : Me · Moyenne : 368 mots sur les jours actifs
        </p>
        <div className="mt-1.5 flex h-10 items-end gap-1">
          {WEEK.map(({ d, w }, i) => (
            <motion.span
              key={d}
              className={`block flex-1 rounded-full ${
                w === 0
                  ? "bg-m3-surface-container-highest"
                  : i === TODAY
                    ? "bg-m3-primary"
                    : "bg-m3-secondary-container"
              }`}
              style={{ height: w === 0 ? 4 : 6 + (w / max) * 30, originY: 1 }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={inViewOnce}
              transition={{ ...spatialDefault, delay: 0.5 + i * 0.05 }}
            />
          ))}
        </div>
        <div className="mt-1 flex gap-1">
          {WEEK.map(({ d }, i) => (
            <span
              key={d}
              className={`flex-1 rounded-full text-center text-[5.5px] leading-[9px] ${
                i === TODAY
                  ? "bg-m3-primary-container font-bold text-m3-on-primary-container"
                  : "text-m3-on-surface-variant"
              }`}
            >
              {d}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Dernier écrit */}
      <motion.div {...phoneReveal(1)} className="mt-2 rounded-[1.1rem] bg-m3-surface-container-low p-2.5">
        <div className="flex items-center gap-1.5">
          <MorphShape shape="puffy" className="h-6 w-6 shrink-0 text-m3-secondary-container">
            <NotebookPen className="h-3 w-3 text-m3-on-secondary-container" />
          </MorphShape>
          <div className="min-w-0 flex-1">
            <p className="text-[6px] font-medium leading-tight text-m3-primary">Dernier écrit</p>
            <p className="truncate text-[8px] font-semibold leading-tight text-m3-on-surface">
              Ce que la pluie m&apos;a appris
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-m3-secondary-container px-1.5 py-0.5 text-[5.5px] text-m3-on-secondary-container">
            Hier
          </span>
        </div>
        <p className="mt-1 pl-[1.9rem] text-[6px] leading-snug text-m3-on-surface-variant">
          J&apos;ai marché sans parapluie, et pour une fois je n&apos;ai pas couru…
        </p>
      </motion.div>

      {/* Idées d'écriture */}
      <motion.div {...phoneReveal(2)} className="mt-2.5">
        <div className="mb-1 flex items-center justify-between px-0.5">
          <p className="text-[7px] font-semibold text-m3-primary">Idées d&apos;écriture</p>
          <p className="text-[6px] font-medium text-m3-primary">Voir tout</p>
        </div>
        <div className="flex gap-1.5">
          {[
            { bg: "bg-m3-primary-container", ink: "text-m3-on-primary-container", t: "Qu'est-ce qui vous a fait sourire aujourd'hui, même brièvement ?" },
            { bg: "bg-m3-tertiary-container", ink: "text-m3-on-tertiary-container", t: "Décrivez un endroit où vous vous sentez complètement vous-même." },
          ].map(({ bg, ink, t }) => (
            <div key={t} className={`flex h-[4.2rem] w-[6.6rem] shrink-0 flex-col justify-between rounded-[0.9rem] p-2 ${bg} ${ink}`}>
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black/5">
                <Lightbulb className="h-2.5 w-2.5" />
              </span>
              <p className="text-[6px] leading-snug">{t}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Classeurs (features/binders/presentation/pages/binders_page.dart)   */
/* ------------------------------------------------------------------ */

const BINDERS: { title: string; sub: string; color: string; icon: LucideIcon; pale?: boolean }[] = [
  { title: "Journal intime", sub: "12 notes", color: "#B38B94", icon: Heart },
  { title: "Poèmes", sub: "7 notes", color: "#BFA3E6", icon: BookOpen },
  { title: "Voyages", sub: "5 notes", color: "#88C9A0", icon: Plane },
  { title: "Idées", sub: "9 notes", color: "#FFE5B4", icon: Lightbulb, pale: true },
];

/** Couverture de classeur fermé (widgets/binder_cover_thumbnail.dart), en miniature. */
function BinderCover({ title, sub, color, icon: Icon, pale }: (typeof BINDERS)[number]) {
  return (
    <div className="relative aspect-[0.68] pb-[3px] pr-[4px]">
      {/* Couverture arrière et tranche des feuilles */}
      <div
        className="absolute inset-0 left-[4px] top-[3px] rounded-[6px]"
        style={{ background: `color-mix(in srgb, ${color} 68%, black)` }}
      />
      <div className="absolute bottom-[1px] right-[2px] top-[4px] w-[2px] rounded-full bg-[#F7F1E5]" />
      {/* Face */}
      <div
        className="relative h-full w-full overflow-hidden rounded-[6px] shadow-[0_3px_6px_rgba(0,0,0,0.18)]"
        style={{
          background: `linear-gradient(135deg, color-mix(in srgb, ${color} 84%, white), ${color} 55%, color-mix(in srgb, ${color} 90%, black))`,
        }}
      >
        {/* Dos */}
        <div className="absolute inset-y-0 left-0 w-[12%] border-r border-black/10 bg-black/15" />
        <span className="absolute bottom-[18%] left-[3%] h-[3px] w-[3px] rounded-full bg-gradient-to-br from-[#F1E3C2] via-[#B8924A] to-[#7E6230]" />
        {/* Surpiqûre */}
        <div
          className={`absolute inset-[3px] left-[calc(12%+3px)] rounded-[4px] border border-dashed ${
            pale ? "border-black/20" : "border-white/45"
          }`}
        />
        {/* Icône gravée */}
        <Icon
          className="absolute left-[56%] top-[17%] h-4 w-4 -translate-x-1/2"
          style={{ color: `color-mix(in srgb, ${color} 58%, black)`, opacity: 0.7 }}
          strokeWidth={2.2}
        />
        {/* Étiquette */}
        <div className="absolute bottom-[9%] left-[20%] right-[8%] rounded-[3px] border border-white/45 bg-white/20 p-[2px]">
          <div className="rounded-[2px] bg-gradient-to-b from-[#FCF8F0] to-[#F2EADB] px-1 py-[3px]">
            <p className="truncate text-[6px] font-bold leading-tight text-[#2E2420]">{title}</p>
            <div className="my-[2px] h-px bg-[#CDBFA8]" />
            <p className="text-[5px] leading-none text-[#6E6058]">{sub}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BindersScreen() {
  return (
    <>
      <motion.div {...phoneReveal(0)} className="flex items-center gap-1.5">
        <ChevronLeft className="h-3 w-3 shrink-0 text-m3-on-surface" />
        <div className="min-w-0 flex-1">
          <p className={`${serif} text-[13px] leading-none text-m3-on-surface`}>Classeurs</p>
          <p className="mt-0.5 text-[6.5px] leading-none text-m3-on-surface-variant">4 classeurs</p>
        </div>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-m3-primary-container">
          <Plus className="h-3 w-3 text-m3-on-primary-container" />
        </span>
      </motion.div>
      <div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-2">
        {BINDERS.map((b, i) => (
          <motion.div key={b.title} {...phoneReveal(1 + i * 0.5)}>
            <BinderCover {...b} />
          </motion.div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Mode Story (features/story/presentation/pages/story_page.dart)      */
/* ------------------------------------------------------------------ */

const FIREFLIES = [
  [-40, -20],
  [45, -30],
  [-30, 10],
  [35, 20],
  [-50, -10],
  [25, -40],
  [-20, 30],
  [50, 10],
];
const LIT = 5;
const GOLD = "#C8954A";

export function StoryScreen() {
  return (
    <>
      <motion.div {...phoneReveal(0)} className="flex items-center gap-1.5">
        <ChevronLeft className="h-3 w-3 shrink-0" />
        <p className={`${serif} flex-1 text-[12px] leading-none`}>Mon histoire</p>
        <span className="flex h-4 items-center gap-0.5 rounded-full bg-m3-on-night/10 px-1.5 text-[5.5px]">
          <Music2 className="h-2 w-2" />
          Forêt
        </span>
        <Download className="h-3 w-3" />
      </motion.div>

      {/* Arbre de vie et lucioles */}
      <motion.div {...phoneReveal(1)} className="relative mt-1 flex h-[5.6rem] items-center justify-center">
        <MorphShape shape="cookie12" rotate={11} className="h-16 w-16 text-m3-on-night/10">
          <span className="text-[30px] leading-none text-m3-on-night">🌳</span>
        </MorphShape>
        {FIREFLIES.map(([x, y], i) => (
          <motion.span
            key={i}
            className="absolute h-[3px] w-[3px] rounded-full"
            style={{
              left: `calc(50% + ${x}px)`,
              top: `calc(50% + ${y}px)`,
              background: GOLD,
              boxShadow: i < LIT ? `0 0 5px 2px ${GOLD}99` : undefined,
              opacity: i < LIT ? 1 : 0.15,
            }}
            animate={i < LIT ? { opacity: [1, 0.45, 1] } : undefined}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.35, ease: "easeInOut" }}
          />
        ))}
      </motion.div>
      <p className="text-center text-[8.5px] font-medium text-m3-on-night/85">Votre arbre de vie</p>

      {/* Progression */}
      <motion.div {...phoneReveal(2)} className="mt-2">
        <div className="flex justify-between text-[6px] font-medium">
          <span className="text-m3-on-night/70">5 questions sur 24</span>
          <span style={{ color: GOLD }}>21%</span>
        </div>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-m3-on-night/15">
          <motion.div
            className="h-full rounded-full"
            style={{ background: GOLD, originX: 0, width: "21%" }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={inViewOnce}
            transition={{ ...spatialSlow, delay: 0.6 }}
          />
        </div>
      </motion.div>

      {/* Onglets par période */}
      <motion.div {...phoneReveal(3)} className="mt-2.5 flex gap-2.5 border-b border-m3-on-night/10 text-[6px]">
        <span className="flex items-center gap-0.5 border-b pb-1 font-semibold" style={{ borderColor: GOLD }}>
          <Baby className="h-2 w-2" /> Enfance · 2/6
        </span>
        <span className="flex items-center gap-0.5 pb-1 text-m3-on-night/60">
          <GraduationCap className="h-2 w-2" /> Adolescence · 3/6
        </span>
      </motion.div>

      <motion.div {...phoneReveal(4)}>
        <p className={`${serif} mt-2 text-[10px] leading-tight`}>Questions sur votre enfance</p>
        <div className="mt-1.5 space-y-1.5">
          <div className="flex items-start gap-1.5 rounded-xl bg-m3-on-night/[0.12] p-2">
            <MorphShape shape="cookie9" className="h-5 w-5 shrink-0 text-m3-success-container">
              <Check className="h-2.5 w-2.5 text-m3-on-success-container" strokeWidth={3} />
            </MorphShape>
            <div className="min-w-0 flex-1">
              <p className="text-[7px] font-semibold leading-tight">Quel est votre tout premier souvenir ?</p>
              <p className="mt-0.5 text-[5.5px] italic leading-snug text-m3-on-night/60">
                Une image, une odeur, une sensation — même floue.
              </p>
              <p className="mt-0.5 text-[5.5px] text-m3-on-night/60">142 mots</p>
            </div>
            <Sparkles className="h-2.5 w-2.5 shrink-0" style={{ color: GOLD }} />
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-m3-on-night/[0.07] p-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-m3-on-night/10">
              <Pencil className="h-2.5 w-2.5" />
            </span>
            <p className="text-[7px] font-semibold leading-tight">Où viviez-vous, enfant ?</p>
          </div>
        </div>
      </motion.div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Complice (features/complice/presentation/pages/complice_page.dart)  */
/* ------------------------------------------------------------------ */

const DUO_WEEK: { d: string; s: "both" | "me" | "none"; mood?: string }[] = [
  { d: "L", s: "both", mood: "😊" },
  { d: "M", s: "me", mood: "😐" },
  { d: "M", s: "both", mood: "😍" },
  { d: "J", s: "both", mood: "😊" },
  { d: "V", s: "none" },
  { d: "S", s: "none" },
  { d: "D", s: "none" },
];

export function CompliceScreen() {
  return (
    <>
      <motion.div {...phoneReveal(0)} className="flex items-center gap-1.5">
        <p className={`${serif} flex-1 text-[12px] leading-none text-m3-on-surface`}>Complice</p>
        <Share className="h-2.5 w-2.5 text-m3-on-surface-variant" />
        <Mail className="h-2.5 w-2.5 text-m3-on-surface-variant" />
        <Link2Off className="h-2.5 w-2.5 text-m3-on-surface-variant" />
      </motion.div>

      <motion.div {...phoneReveal(1)} className="mt-2.5 flex items-center gap-1.5">
        <MorphShape shape="clover4" className="h-6 w-6 shrink-0 text-m3-primary-container">
          <Users className="h-3 w-3 text-m3-on-primary-container" />
        </MorphShape>
        <p className={`${serif} text-[11px] leading-none text-m3-on-surface`}>Vous et Camille</p>
      </motion.div>

      {/* Carte du jour */}
      <motion.div {...phoneReveal(2)} className="mt-2 flex items-center gap-2 rounded-[1.1rem] bg-m3-surface-container-low p-2.5">
        <MorphShape shape="cookie9" className="h-7 w-7 shrink-0 text-m3-tertiary-container">
          <MailOpen className="h-3.5 w-3.5 text-m3-on-tertiary-container" />
        </MorphShape>
        <div className="min-w-0">
          <p className="text-[8px] font-semibold leading-tight text-m3-on-surface">Votre complice a écrit</p>
          <p className="mt-0.5 text-[6px] leading-snug text-m3-on-surface-variant">
            Écrivez à votre tour pour découvrir son texte.
          </p>
        </div>
      </motion.div>
      <motion.span
        {...phoneReveal(2.5)}
        className="mt-1.5 flex items-center justify-center gap-1 rounded-full bg-m3-primary py-1.5 text-[7px] font-semibold text-m3-on-primary"
      >
        <NotebookPen className="h-2.5 w-2.5" />
        Ouvrir le journal du jour
      </motion.span>

      {/* Statistiques du duo */}
      <motion.div {...phoneReveal(3)} className="mt-2.5 grid grid-cols-3 rounded-[1.1rem] bg-m3-surface-container-low px-1 py-2 text-center">
        {[
          { v: "18", l: "jours ensemble" },
          { v: "5", l: "jours de suite", fire: true },
          { v: "4 210", l: "mots" },
        ].map(({ v, l, fire }) => (
          <div key={l}>
            <p className={`${serif} flex items-center justify-center gap-0.5 text-[11px] leading-none text-m3-on-surface`}>
              {fire && <Flame className="h-2.5 w-2.5 text-m3-tertiary" />}
              {v}
            </p>
            <p className="mt-0.5 text-[5.5px] leading-tight text-m3-on-surface-variant">{l}</p>
          </div>
        ))}
      </motion.div>

      {/* Votre semaine */}
      <motion.div {...phoneReveal(4)} className="mt-2 rounded-[1.1rem] bg-m3-surface-container-low p-2.5">
        <div className="flex items-center justify-between">
          <p className="text-[8px] font-semibold text-m3-on-surface">Votre semaine</p>
          <span className="text-[10px] leading-none">😊</span>
        </div>
        <p className="text-[5.5px] text-m3-on-surface-variant">3 jours ensemble · 1 820 mots</p>
        <div className="mt-1.5 flex justify-between">
          {DUO_WEEK.map(({ d, s, mood }, i) => (
            <div key={i} className="flex flex-col items-center gap-0.5">
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full text-[7px] ${
                  s === "both"
                    ? "bg-m3-primary"
                    : s === "me"
                      ? "bg-m3-primary-container"
                      : "bg-m3-surface-container-highest"
                }`}
              >
                {mood}
              </span>
              <span className="text-[5px] text-m3-on-surface-variant">{d}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Salle SOS (features/sos/.../sos_room_page.dart)                     */
/* La conversation se joue quand l'écran entre dans le viewport.        */
/* ------------------------------------------------------------------ */

export function SosRoomScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const timers = [
      window.setTimeout(() => setStage(1), 300),
      window.setTimeout(() => setStage(2), 1100),
      window.setTimeout(() => setStage(3), 2500),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [inView]);

  const bubble = {
    initial: { opacity: 0, scale: 0.6, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.6 },
    transition: { ...spatialDefault, opacity: effectsDefault },
  };

  return (
    <div ref={ref} className="flex flex-1 flex-col">
      <div className="flex items-center gap-1.5">
        <ChevronLeft className="h-3 w-3 shrink-0 text-m3-on-surface" />
        <p className={`${serif} flex-1 truncate text-[11px] leading-none text-m3-on-surface`}>Échange de soutien</p>
        <Headset className="h-2.5 w-2.5 text-m3-on-surface-variant" />
        <MoreVertical className="h-2.5 w-2.5 text-m3-on-surface-variant" />
      </div>
      <div className="mt-2 flex items-center gap-1 rounded-lg bg-m3-secondary-container px-2 py-1.5 text-m3-on-secondary-container">
        <Clock className="h-2.5 w-2.5 shrink-0" />
        <span className="text-[6.5px] font-medium">Il reste 12 minutes d&apos;échange.</span>
      </div>
      <div className="mt-2.5 flex flex-col gap-1.5">
        <AnimatePresence>
          {stage >= 1 && (
            <motion.div key="q" className="flex justify-end" {...bubble} style={{ originX: 1, originY: 1 }}>
              <p className="max-w-[78%] rounded-[10px] rounded-br-[3px] bg-m3-primary-container px-2 py-1.5 text-[7px] leading-snug text-m3-on-primary-container">
                J&apos;ai besoin de parler à quelqu&apos;un…
              </p>
            </motion.div>
          )}
          {stage === 2 && (
            <motion.div key="typing" className="flex justify-start" {...bubble} style={{ originX: 0, originY: 1 }}>
              <span className="flex gap-0.5 rounded-[10px] rounded-bl-[3px] bg-m3-surface-container-high px-2 py-2">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="h-1 w-1 rounded-full bg-m3-on-surface-variant"
                    animate={{ y: [0, -2, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </span>
            </motion.div>
          )}
          {stage >= 3 && (
            <motion.div key="a" className="flex justify-start" {...bubble} style={{ originX: 0, originY: 1 }}>
              <p className="max-w-[78%] rounded-[10px] rounded-bl-[3px] bg-m3-surface-container-high px-2 py-1.5 text-[7px] leading-snug text-m3-on-surface">
                Je suis là. Prends ton temps, je t&apos;écoute.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-auto flex items-center gap-1 pb-2">
        <span className="flex-1 rounded-full border border-m3-outline-variant bg-m3-surface-container-lowest px-2 py-1.5 text-[6.5px] text-m3-on-surface-variant">
          Votre message…
        </span>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-m3-primary">
          <Send className="h-2.5 w-2.5 text-m3-on-primary" />
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Emma (features/emma/.../emma_page.dart)                             */
/* ------------------------------------------------------------------ */

/** Avatar d'Emma : cookie9 rose avec un petit visage (emma_avatar.dart). */
function EmmaAvatar({ className, dot = true }: { className: string; dot?: boolean }) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <MorphShape shape="cookie9" className="h-full w-full text-m3-primary-container">
        <svg viewBox="0 0 40 40" className="h-[62%] w-[62%]">
          <circle cx="13" cy="16" r="5" fill="#fff" />
          <circle cx="27" cy="16" r="5" fill="#fff" />
          <circle cx="13.6" cy="16.6" r="2.6" fill="#3B2660" />
          <circle cx="27.6" cy="16.6" r="2.6" fill="#3B2660" />
          <circle cx="8" cy="25" r="3.4" fill="#FF9EBA" opacity="0.45" />
          <circle cx="32" cy="25" r="3.4" fill="#FF9EBA" opacity="0.45" />
          <path d="M14 26 q6 6 12 0" fill="none" stroke="#713348" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </MorphShape>
      {dot && (
        <span className="absolute bottom-0 right-0 h-[28%] min-h-[5px] w-[28%] min-w-[5px] rounded-full border border-m3-surface bg-m3-success" />
      )}
    </span>
  );
}

export function EmmaScreen() {
  return (
    <>
      <motion.div {...phoneReveal(0)} className="flex items-center gap-1.5">
        <History className="h-2.5 w-2.5 shrink-0 text-m3-on-surface-variant" />
        <EmmaAvatar className="h-6 w-6" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[7.5px] font-bold leading-tight text-m3-on-surface">Nouvelle discussion</p>
          <p className="flex items-center gap-0.5 text-[5.5px] leading-tight text-m3-on-surface-variant">
            <span className="h-1 w-1 rounded-full bg-m3-success" />
            Emma · en ligne
          </p>
        </div>
        <Heart className="h-2.5 w-2.5 text-[#BA1A1A]" />
        <SlidersHorizontal className="h-2.5 w-2.5 text-m3-on-surface-variant" />
      </motion.div>

      <motion.p
        {...phoneReveal(1)}
        className="mx-auto mt-2 flex items-center gap-1 rounded-xl bg-m3-secondary-container px-2 py-1 text-center text-[5.5px] leading-snug text-m3-on-secondary-container"
      >
        <Lock className="h-2 w-2 shrink-0" />
        Conversation privée · Emma n&apos;est pas un·e professionnel·le de santé
      </motion.p>

      <motion.div {...phoneReveal(2)} className="mt-3 flex flex-col items-center text-center">
        <EmmaAvatar className="h-11 w-11" />
        <p className={`${serif} mt-2 text-[15px] leading-none text-m3-on-surface`}>Emma</p>
        <p className="mt-1 text-[7px] text-m3-on-surface-variant">Comment puis-je t&apos;aider aujourd&apos;hui ?</p>
      </motion.div>

      <motion.div {...phoneReveal(3)} className="mt-3 flex flex-wrap justify-center gap-1">
        {[
          { icon: Smile, l: "Je vais bien" },
          { icon: Frown, l: "Pas terrible" },
          { icon: Wind, l: "Respiration" },
          { icon: NotebookPen, l: "Écrire" },
        ].map(({ icon: Icon, l }) => (
          <span
            key={l}
            className="flex items-center gap-0.5 rounded-full border border-m3-outline-variant bg-m3-surface-container-low px-1.5 py-1 text-[6px] font-medium text-m3-on-surface-variant"
          >
            <Icon className="h-2 w-2 text-m3-primary" />
            {l}
          </span>
        ))}
      </motion.div>

      <motion.div {...phoneReveal(4)} className="mt-auto mb-9 flex items-center gap-1">
        <span className="flex-1 rounded-full bg-m3-surface-container-high px-2 py-1.5 text-[6.5px] text-m3-on-surface-variant">
          Message à Emma…
        </span>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-m3-primary">
          <ArrowUp className="h-3 w-3 text-m3-on-primary" />
        </span>
      </motion.div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Fables (features/fables/.../fables_page.dart)                       */
/* ------------------------------------------------------------------ */

const FABLES = [
  {
    title: "La lettre du mardi",
    excerpt: "Chaque mardi, elle glissait un mot sous ma porte. Je n'ai compris que bien plus tard…",
    time: "il y a 3 h",
    theme: "🌸 Souvenir",
    mood: "😊",
    likes: 24,
    tint: "#FFD6E0",
  },
  {
    title: "Le banc bleu",
    excerpt: "Il y avait des tomates trop mûres et un banc où l'on ne disait rien. C'était assez.",
    time: "hier",
    theme: "🌅 Espoir",
    mood: "😍",
    likes: 57,
    tint: "#E8E0F5",
  },
  {
    title: "Ce que j'ai laissé partir",
    excerpt: "J'ai rangé ses pulls dans un carton, puis je les ai ressortis. Puis rangés encore.",
    time: "il y a 2 j",
    theme: "🦋 Transformation",
    mood: "😔",
    likes: 41,
    tint: "#B4E5D4",
  },
];

function Chip({ children, on }: { children: ReactNode; on?: boolean }) {
  return (
    <span
      className={`flex h-4 shrink-0 items-center gap-0.5 rounded-md px-1.5 text-[5.5px] font-medium ${
        on
          ? "bg-m3-secondary-container text-m3-on-secondary-container"
          : "bg-m3-surface-container-low text-m3-on-surface-variant"
      }`}
    >
      {children}
    </span>
  );
}

export function FablesScreen() {
  return (
    <>
      <motion.div {...phoneReveal(0)} className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <p className={`${serif} text-[15px] leading-none text-m3-on-surface`}>Fables</p>
          <p className="mt-0.5 text-[5.5px] leading-tight text-m3-on-surface-variant">
            Histoires partagées de la communauté
          </p>
        </div>
        {[Search, User, Plus].map((Icon, i) => (
          <span key={i} className="flex h-4 w-4 items-center justify-center rounded-full bg-m3-surface-container-high">
            <Icon className="h-2.5 w-2.5 text-m3-on-surface-variant" />
          </span>
        ))}
      </motion.div>

      <motion.div {...phoneReveal(1)} className="mt-2 grid grid-cols-3 gap-1 text-[6px] font-medium">
        <span className="flex h-4 items-center justify-center gap-0.5 rounded-full bg-m3-secondary-container text-m3-on-secondary-container">
          <Check className="h-2 w-2" strokeWidth={3} /> Découvrir
        </span>
        <span className="flex h-4 items-center justify-center rounded-md border border-m3-outline-variant text-m3-on-surface-variant">
          Favoris
        </span>
        <span className="flex h-4 items-center justify-center rounded-md border border-m3-outline-variant text-m3-on-surface-variant">
          Écrire
        </span>
      </motion.div>

      <motion.div {...phoneReveal(2)} className="mt-1.5 space-y-1 overflow-hidden">
        <div className="flex gap-1">
          <Chip on>
            <Clock className="h-2 w-2" /> Récentes
          </Chip>
          <Chip>
            <Heart className="h-2 w-2" /> Plus aimées
          </Chip>
          <Chip>🌸 Souvenir</Chip>
          <Chip>🌙 Rêve</Chip>
        </div>
        <div className="flex gap-1">
          <Chip>😊 Bien</Chip>
          <Chip>😐 Neutre</Chip>
          <Chip>😔 Triste</Chip>
          <Chip>😍 Inspiré</Chip>
        </div>
      </motion.div>

      <div className="mt-2 space-y-1.5">
        {FABLES.map((f, i) => (
          <motion.div
            key={f.title}
            {...phoneReveal(3 + i * 0.5)}
            className="flex gap-1.5 rounded-[0.9rem] bg-m3-surface-container-low p-2"
          >
            <MorphShape shape="cookie9" className="h-6 w-6 shrink-0" style={{ color: f.tint }}>
              <span className="text-[8px] font-bold text-[#22191C]">{f.title[0]}</span>
            </MorphShape>
            <div className="min-w-0 flex-1">
              <p className="flex items-center text-[7px] font-semibold leading-tight text-m3-on-surface">
                <span className="truncate">{f.title}</span>
                <ChevronRight className="h-2.5 w-2.5 shrink-0 text-m3-on-surface-variant" />
              </p>
              <p className="mt-0.5 line-clamp-2 text-[5.5px] leading-snug text-m3-on-surface-variant">{f.excerpt}</p>
              <p className="mt-1 flex items-center gap-1 whitespace-nowrap text-[5px] text-m3-on-surface-variant">
                <Clock className="h-1.5 w-1.5 shrink-0" />
                {f.time}
                <span>·</span>
                <span className="min-w-0 truncate">{f.theme}</span>
                <span>{f.mood}</span>
                <span className="ml-auto flex shrink-0 items-center gap-0.5">
                  <Heart className="h-2 w-2" />
                  {f.likes}
                </span>
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </>
  );
}
