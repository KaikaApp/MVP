"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import {
  Home,
  CalendarDays,
  FolderOpen,
  Heart,
  BookOpen,
  Cat,
  Palette,
  PenLine,
  Plus,
  Sparkles,
  Lock,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import type { MomentumData, WritingRitual } from "@/lib/types";
import {
  WelcomeHeader,
  MomentumGauge,
  DailyRitual,
  QuickActionCard,
  SoftStreak,
} from "@/components/dashboard";
import { FadeInWhenVisible } from "./illustrations/LandingMotion";

// ----- Mock data -----

const mockUser = {
  id: "demo-user",
  email: "emma@kaika.app",
  user_metadata: { name: "Emma", full_name: "Emma" },
  app_metadata: {},
  aud: "authenticated",
  created_at: new Date().toISOString(),
} as unknown as User;

const mockMomentum: MomentumData = {
  score: 72,
  daysWrittenThisWeek: 5,
  streak: 5,
  trend: "up",
  lastWrittenAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
};

const mockRitual: WritingRitual = {
  id: "demo-ritual",
  type: "question",
  category: "reflection",
  difficulty: 2,
  emoji: "🌸",
  content: "Qu'est-ce qui, aujourd'hui, mérite d'être écrit noir sur blanc ?",
  tags: ["introspection"],
  usage_count: 0,
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

type ViewKey = "home" | "daily" | "binders" | "complice" | "fables" | "kaidex" | "atelier";

const sidebarItems: Array<{
  key: ViewKey;
  icon: React.ElementType;
  color: string;
  label: string;
}> = [
  { key: "home", icon: Home, color: "text-dusty", label: "Accueil" },
  { key: "daily", icon: CalendarDays, color: "text-lilas-500", label: "Quotidien" },
  { key: "binders", icon: FolderOpen, color: "text-gold-500", label: "Classeurs" },
  { key: "complice", icon: Heart, color: "text-dusty", label: "Complice" },
  { key: "fables", icon: BookOpen, color: "text-coral-400", label: "Fables" },
  { key: "kaidex", icon: Cat, color: "text-lilas-500", label: "Kaidex" },
  { key: "atelier", icon: Palette, color: "text-amber-500", label: "Atelier" },
];

const REGISTER_HREF = "/auth/register";

// ----- Views -----

function ViewHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl md:text-3xl font-display text-text-primary">{title}</h2>
      <p className="text-sm text-text-muted mt-1">{subtitle}</p>
    </div>
  );
}

function HomeView() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <WelcomeHeader
          user={mockUser}
          activityState="active"
          daysSinceLastEntry={0}
          className="!mb-0 flex-1 min-w-[200px]"
        />
        <div className="hidden sm:block">
          <SoftStreak
            streak={mockMomentum.streak}
            daysWrittenThisWeek={mockMomentum.daysWrittenThisWeek}
            activityState="active"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-[auto_1fr] gap-5 items-center">
        <div className="flex justify-center md:justify-start">
          <MomentumGauge momentum={mockMomentum} size="sm" />
        </div>
        <DailyRitual ritual={mockRitual} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickActionCard
          href={REGISTER_HREF}
          icon={<PenLine className="w-5 h-5" />}
          title="Écrire"
          description="Déposer une pensée"
          variant="primary"
          className="col-span-2 md:col-span-1"
        />
        <QuickActionCard
          href={REGISTER_HREF}
          icon={<CalendarDays className="w-5 h-5" />}
          title="Quotidien"
          description="Jour par jour"
          color="lavender"
        />
        <QuickActionCard
          href={REGISTER_HREF}
          icon={<FolderOpen className="w-5 h-5" />}
          title="Classeurs"
          description="Organiser tes écrits"
          color="gold"
        />
        <QuickActionCard
          href={REGISTER_HREF}
          icon={<Cat className="w-5 h-5" />}
          title="Kaidex"
          description="Ton bestiaire"
          color="peach"
        />
      </div>
    </div>
  );
}

function DailyView() {
  const days = ["L", "M", "M", "J", "V", "S", "D"];
  const moods = ["🌸", "✨", "🌿", "💕", "🌙", null, null, "🌸", "🦋", "✨", "🌸", "🌿", null, null, null, "💕", "🌸", "✨", "🌸", "🌙", "🌿", "🌸", "💕", "🌸"];
  return (
    <div>
      <ViewHeader title="Journal quotidien" subtitle="Chaque jour, un mot pour soi" />
      <div className="grid grid-cols-7 gap-2 mb-6">
        {days.map((d) => (
          <div key={d + Math.random()} className="text-center text-[11px] text-text-muted font-medium">
            {d}
          </div>
        ))}
        {moods.map((m, i) => (
          <button
            key={i}
            type="button"
            className={`aspect-square rounded-xl flex items-center justify-center text-xl transition-colors ${
              m ? "bg-gradient-to-br from-rose-100 to-lilas-100 hover:from-rose-200 hover:to-lilas-200" : "bg-cream-50 hover:bg-cream-100"
            } ${i === 22 ? "ring-2 ring-dusty" : ""}`}
            aria-label={`Jour ${i + 1}`}
          >
            {m || <span className="text-text-light text-xs">{i + 1}</span>}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-50 to-lilas-50 border border-rose-100">
        <div className="flex items-center gap-2 text-xs text-dusty font-medium mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Aujourd'hui
        </div>
        <p className="font-serif text-text-primary text-lg">Un moment suspendu, plein de lumière…</p>
      </div>
    </div>
  );
}

function BindersView() {
  const binders = [
    { name: "Mon carnet intime", count: 42, color: "from-rose-300 to-dusty", icon: "🌸" },
    { name: "Gratitude", count: 18, color: "from-gold-300 to-gold-400", icon: "✨" },
    { name: "Voyages", count: 12, color: "from-lilas-300 to-plum-400", icon: "🌿" },
    { name: "Lettres à moi", count: 7, color: "from-peach-300 to-coral-400", icon: "💌" },
  ];
  return (
    <div>
      <ViewHeader title="Classeurs" subtitle="Organisez vos écrits par thème" />
      <div className="grid sm:grid-cols-2 gap-4">
        {binders.map((b) => (
          <button
            key={b.name}
            type="button"
            className="group relative p-5 rounded-2xl bg-white border border-rose-100 text-left hover:shadow-card-hover transition-all hover:-translate-y-0.5"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${b.color} flex items-center justify-center text-2xl mb-3 shadow-soft`}>
              {b.icon}
            </div>
            <h3 className="font-semibold text-text-primary">{b.name}</h3>
            <p className="text-xs text-text-muted mt-1">{b.count} entrées</p>
          </button>
        ))}
        <button
          type="button"
          className="flex items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed border-rose-200 text-text-muted hover:border-dusty hover:text-dusty transition-colors sm:col-span-2"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-medium">Créer un classeur</span>
        </button>
      </div>
    </div>
  );
}

function CompliceView() {
  return (
    <div>
      <ViewHeader title="Complice" subtitle="Écrire à deux, sans jamais lire l'autre" />
      <div className="p-6 rounded-2xl bg-gradient-to-br from-rose-50 via-white to-lilas-50 border border-rose-100 mb-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-lilas-300 to-plum-400 flex items-center justify-center text-white font-semibold shadow-soft">
            LA
          </div>
          <div className="flex-1">
            <p className="font-semibold text-text-primary">Léa</p>
            <p className="text-xs text-text-muted flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400" />
              En train d'écrire…
            </p>
          </div>
          <Heart className="w-5 h-5 text-dusty fill-dusty" />
        </div>
        <div className="space-y-2">
          <div className="h-2 rounded-full bg-rose-100 w-5/6" />
          <div className="h-2 rounded-full bg-rose-100 w-full" />
          <div className="h-2 rounded-full bg-rose-100 w-3/4" />
        </div>
        <p className="text-xs text-text-muted mt-3 italic">Ses mots restent entre elle et son carnet.</p>
      </div>
      <button
        type="button"
        className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-gradient-to-r from-dusty to-plum-400 text-white font-medium text-sm shadow-rose"
      >
        <PenLine className="w-4 h-4" />
        Écrire ma page
      </button>
    </div>
  );
}

function FablesView() {
  const fables = [
    { author: "Anonyme", title: "La fenêtre ouverte", excerpt: "Il y a des matins où le monde respire avec nous…", hearts: 47 },
    { author: "Camille", title: "Petite lumière", excerpt: "Elle ne cherche plus à briller, elle se contente d'être chaude…", hearts: 128 },
    { author: "Anonyme", title: "Sous la pluie", excerpt: "Je me suis laissée mouiller. Et ça m'a lavée de l'intérieur.", hearts: 83 },
  ];
  return (
    <div>
      <ViewHeader title="Fables" subtitle="Des histoires partagées avec douceur" />
      <div className="space-y-3">
        {fables.map((f) => (
          <button
            key={f.title}
            type="button"
            className="w-full text-left p-5 rounded-2xl bg-white border border-rose-100 hover:shadow-card-hover transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-text-muted">par {f.author}</span>
              <span className="flex items-center gap-1 text-xs text-dusty">
                <Heart className="w-3 h-3 fill-dusty" />
                {f.hearts}
              </span>
            </div>
            <h3 className="font-display text-lg text-text-primary mb-1">{f.title}</h3>
            <p className="text-sm text-text-secondary italic">« {f.excerpt} »</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function KaidexView() {
  const creatures = [
    { emoji: "🦋", name: "Papillon", rarity: "Commun", unlocked: true, color: "from-rose-200 to-rose-300" },
    { emoji: "🦊", name: "Renard", rarity: "Rare", unlocked: true, color: "from-peach-200 to-peach-300" },
    { emoji: "🦉", name: "Hibou", rarity: "Épique", unlocked: true, color: "from-lilas-200 to-lilas-300" },
    { emoji: "🦢", name: "Cygne", rarity: "Rare", unlocked: true, color: "from-cream-200 to-cream-300" },
    { emoji: "🦄", name: "Licorne", rarity: "Légendaire", unlocked: false, color: "from-gold-200 to-gold-300" },
    { emoji: "🐉", name: "Dragon", rarity: "Légendaire", unlocked: false, color: "from-lavender-200 to-lavender-300" },
  ];
  return (
    <div>
      <ViewHeader title="Kaidex" subtitle="4 créatures sur 24 débloquées" />
      <div className="mb-5 h-2 rounded-full bg-cream-200 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-rose-300 to-lilas-400" style={{ width: "17%" }} />
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {creatures.map((c) => (
          <button
            key={c.name}
            type="button"
            className={`relative p-3 rounded-xl bg-gradient-to-br ${c.color} text-center transition-transform hover:scale-105 ${
              !c.unlocked ? "opacity-50 grayscale" : ""
            }`}
          >
            {!c.unlocked && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/10 rounded-xl">
                <Lock className="w-4 h-4 text-white/80" />
              </div>
            )}
            <span className="text-3xl block mb-1">{c.emoji}</span>
            <span className="text-[11px] font-medium text-text-primary">{c.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function AtelierView() {
  const themes = [
    { name: "Papier Crème", swatch: "bg-gradient-to-br from-cream-50 to-cream-200", border: "border-cream-300", active: true },
    { name: "Rose Poudré", swatch: "bg-gradient-to-br from-rose-100 to-rose-300", border: "border-rose-300" },
    { name: "Lilas Doux", swatch: "bg-gradient-to-br from-lilas-100 to-plum-300", border: "border-lilas-300" },
    { name: "Pêche", swatch: "bg-gradient-to-br from-peach-100 to-coral-300", border: "border-peach-300" },
    { name: "Aurore", swatch: "bg-gradient-to-br from-rose-200 via-peach-200 to-gold-200", border: "border-gold-300" },
    { name: "Nocturne", swatch: "bg-gradient-to-br from-slate-700 to-plum-900", border: "border-slate-600", locked: true },
    { name: "Brume", swatch: "bg-gradient-to-br from-lilas-50 via-white to-cream-100", border: "border-lilas-200" },
  ];
  const stickers = ["🌸", "✨", "🦋", "🌙", "💫", "🌿", "🎀", "💕", "☁️", "🌷", "🍃", "⭐", "🕊️", "🌼"];
  const totems = [
    { emoji: "🌸", name: "Fleur", unlocked: true },
    { emoji: "🦋", name: "Papillon", unlocked: true },
    { emoji: "🌙", name: "Lune", unlocked: true },
    { emoji: "✨", name: "Étoile", unlocked: false },
    { emoji: "🔮", name: "Oracle", unlocked: false },
  ];
  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-display text-text-primary">Atelier</h2>
          <p className="text-sm text-text-muted mt-1">Personnalisez votre espace Kaika</p>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gold-100 text-gold-600 text-[10px] font-semibold uppercase tracking-wider">
          <Sparkles className="w-3 h-3" />
          Inventaire
        </span>
      </div>

      {/* Themes */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Thèmes</p>
          <span className="text-[11px] text-text-light">6 / 12</span>
        </div>
        <div className="grid grid-cols-4 md:grid-cols-7 gap-2.5">
          {themes.map((t) => (
            <button
              key={t.name}
              type="button"
              aria-label={t.name}
              className={`group relative aspect-[3/4] rounded-xl ${t.swatch} border-2 ${t.border} transition-transform hover:scale-105 hover:-rotate-1 ${
                t.active ? "ring-2 ring-dusty ring-offset-2" : ""
              } ${t.locked ? "opacity-60" : ""}`}
            >
              {t.locked && (
                <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/20">
                  <Lock className="w-3.5 h-3.5 text-white/90" />
                </div>
              )}
              {t.active && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-dusty flex items-center justify-center text-[9px] text-white">
                  ✓
                </span>
              )}
              <span className="absolute inset-x-0 bottom-1 text-[9px] text-center font-medium text-text-primary/80 truncate px-1">
                {t.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Stickers */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Stickers</p>
          <span className="text-[11px] text-text-light">{stickers.length} / 32</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {stickers.map((s, i) => (
            <button
              key={i}
              type="button"
              className="text-xl p-2 rounded-xl bg-gradient-to-br from-cream-50 to-rose-50 border border-rose-100/60 hover:from-rose-50 hover:to-lilas-50 transition-all hover:scale-110 hover:-rotate-6"
            >
              {s}
            </button>
          ))}
          <button
            type="button"
            className="p-2 w-10 h-10 rounded-xl border-2 border-dashed border-rose-200 text-text-muted hover:border-dusty hover:text-dusty transition-colors flex items-center justify-center"
            aria-label="Débloquer plus de stickers"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Totems */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Totems</p>
          <span className="text-[11px] text-text-light">3 / 5 débloqués</span>
        </div>
        <div className="grid grid-cols-5 gap-2.5">
          {totems.map((t) => (
            <div
              key={t.name}
              className={`relative aspect-square rounded-xl flex flex-col items-center justify-center gap-0.5 border transition-transform hover:scale-105 ${
                t.unlocked
                  ? "bg-gradient-to-br from-gold-50 to-rose-50 border-gold-200"
                  : "bg-cream-50 border-rose-100 opacity-60 grayscale"
              }`}
            >
              {!t.unlocked && (
                <Lock className="absolute top-1 right-1 w-3 h-3 text-text-light" />
              )}
              <span className="text-2xl">{t.emoji}</span>
              <span className="text-[10px] font-medium text-text-primary">{t.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Kaika+ teaser */}
      <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-gold-100 via-rose-50 to-lilas-100 border border-gold-200">
        <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-gold-300/30 blur-2xl" aria-hidden />
        <div className="relative flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 flex items-center justify-center text-white shadow-soft">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-base text-text-primary">Passez à Kaika+</p>
            <p className="text-xs text-text-secondary">
              Thèmes exclusifs, totems rares et stickers illimités.
            </p>
          </div>
          <button
            type="button"
            className="shrink-0 px-3 py-1.5 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 text-white text-xs font-semibold shadow-soft"
          >
            Découvrir
          </button>
        </div>
      </div>
    </div>
  );
}

const views: Record<ViewKey, () => React.ReactElement> = {
  home: HomeView,
  daily: DailyView,
  binders: BindersView,
  complice: CompliceView,
  fables: FablesView,
  kaidex: KaidexView,
  atelier: AtelierView,
};

const viewUrls: Record<ViewKey, string> = {
  home: "kaika.app/dashboard",
  daily: "kaika.app/daily",
  binders: "kaika.app/binders",
  complice: "kaika.app/complice",
  fables: "kaika.app/fables",
  kaidex: "kaika.app/kaidex",
  atelier: "kaika.app/atelier",
};

export function DashboardPreviewSection() {
  const router = useRouter();
  const [activeView, setActiveView] = useState<ViewKey>("home");

  // Clic hors sidebar → inscription (sidebar gère sa propre nav)
  const handleContentClickCapture = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (target.closest("a, button")) {
        e.preventDefault();
        e.stopPropagation();
        router.push(REGISTER_HREF);
      }
    },
    [router],
  );

  const CurrentView = views[activeView];

  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-white via-rose-50/30 to-cream-50" />
      <div className="absolute top-1/3 -left-20 w-60 h-60 rounded-full bg-rose-200/25 blur-3xl" />
      <div className="absolute bottom-1/3 -right-20 w-60 h-60 rounded-full bg-lilas-200/25 blur-3xl" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <FadeInWhenVisible>
            <span className="inline-block px-4 py-1.5 rounded-full bg-rose-100 text-dusty text-xs uppercase tracking-[0.15em] font-medium mb-4">
              Aperçu
            </span>
          </FadeInWhenVisible>
          <FadeInWhenVisible delay={0.05}>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-5">
              Explorez Kaika, <span className="text-gradient-rose">comme si vous y étiez</span>
            </h2>
          </FadeInWhenVisible>
          <FadeInWhenVisible delay={0.1}>
            <p className="text-lg text-text-secondary max-w-xl mx-auto">
              Cliquez dans le menu pour naviguer entre les sections.
            </p>
          </FadeInWhenVisible>
        </div>

        <FadeInWhenVisible delay={0.15}>
          <div className="relative">
            <div
              className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-rose-200/30 via-lilas-200/20 to-peach-200/20 blur-2xl opacity-70"
              aria-hidden
            />

            <div className="relative rounded-2xl md:rounded-3xl bg-white shadow-premium ring-1 ring-rose-100/60 overflow-hidden">
              {/* Browser bar */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-rose-100/70 bg-gradient-to-b from-cream-50 to-white">
                <div className="flex gap-1.5" aria-hidden>
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-gold-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-lilas-300" />
                </div>
                <div className="mx-auto px-3 py-1 rounded-md bg-white border border-rose-100 text-[10px] text-text-muted font-mono">
                  {viewUrls[activeView]}
                </div>
              </div>

              <div className="grid grid-cols-[56px_1fr] md:grid-cols-[72px_1fr]">
                {/* Sidebar — interactive */}
                <div className="border-r border-rose-100/70 bg-gradient-to-b from-white to-cream-50/60 p-3 md:p-4 space-y-2">
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-rose-300 to-lilas-300 shadow-soft" />
                  <div className="h-px bg-rose-100/70 my-2" />
                  {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.key === activeView;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setActiveView(item.key)}
                        aria-label={item.label}
                        aria-current={isActive ? "page" : undefined}
                        className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center transition-colors ${
                          isActive ? "bg-rose-100" : "hover:bg-rose-50"
                        }`}
                      >
                        <Icon className={`w-4 h-4 md:w-[18px] md:h-[18px] ${item.color}`} />
                      </button>
                    );
                  })}
                </div>

                {/* Content — clics internes → inscription */}
                <div
                  className="p-5 md:p-8 min-h-[540px] max-h-[640px] overflow-hidden"
                  onClickCapture={handleContentClickCapture}
                >
                  <CurrentView />
                </div>
              </div>
            </div>
          </div>
        </FadeInWhenVisible>

        <FadeInWhenVisible delay={0.25}>
          <p className="text-center text-sm text-text-muted mt-6 md:mt-8 italic">
            Aperçu interactif — vos vraies données apparaissent une fois connectée.
          </p>
        </FadeInWhenVisible>
      </div>
    </section>
  );
}
