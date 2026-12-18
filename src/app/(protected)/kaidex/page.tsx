"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useIsPresent } from "framer-motion";
import { toast } from "sonner";
import {
  Cat,
  HelpCircle,
  Lock,
  Search,
  Filter,
  ChevronDown,
  Check,
  PenLine,
  Heart,
  Link2,
  Trophy,
  Crown,
  ArrowRight,
  PawPrint,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DiscoveryAnimation, KaidexPortrait, LinkToNoteModal, RarityPill } from "@/components/kaidex";
import { RARITY_TONES } from "@/components/kaidex/rarity-tones";
import { Button } from "@/components/m3/ui/button";
import {
  PageHeader,
  ShapeBadge,
  Skeleton,
  WavyProgress,
  enterUp,
  spatialDefault,
  spatialFast,
  effectsDefault,
} from "@/components/m3";
import { useEscapeKey } from "@/lib/hooks/use-escape-key";
import { normalizeSearch } from "@/lib/notes/search";
import { AFFINITY_LABELS, KAIDEX_ANIMALS, RARITY_LABELS, RARITY_ORDER } from "@/lib/kaidex/catalog";
import { KAIKA_PLUS_OFFERED } from "@/lib/shared/premium-status";
import { useKaidex, useKaidexCompanions, useKaidexStats } from "@/lib/kaidex/use-kaidex";
import { ruleProgress, type KaidexAnimalDef, type KaidexCreatureState, type KaidexRarity } from "@/lib/kaidex/unlock";

type SortOption = "order" | "rarity" | "discovered" | "name" | "favorite";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "order", label: "Par défaut" },
  { value: "rarity", label: "Par rareté" },
  { value: "discovered", label: "Découverts en premier" },
  { value: "name", label: "Alphabétique" },
  { value: "favorite", label: "Favoris en premier" },
];

/** Nombre maximal de cartes de célébration d'affilée (le reste est mémorisé sans fanfare). */
const MAX_CELEBRATIONS = 5;
const PREMIUM_COUNT = KAIDEX_ANIMALS.filter((a) => a.premium).length;

export default function KaidexPage() {
  const router = useRouter();
  const view = useKaidex();
  const remember = useKaidexCompanions((s) => s.remember);
  const setNote = useKaidexCompanions((s) => s.setNote);
  const setFavorite = useKaidexCompanions((s) => s.setFavorite);

  const [showHelp, setShowHelp] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [rarityFilter, setRarityFilter] = useState<KaidexRarity | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("order");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [linkSlug, setLinkSlug] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState<KaidexAnimalDef[]>([]);
  const celebrated = useRef(new Set<string>());

  // Nouvelles découvertes : on célèbre celles qui sont visibles, puis on
  // mémorise tout (y compris les créatures Kaika+, dont le mérite compte).
  const { loaded, fresh } = view;
  useEffect(() => {
    if (!loaded) return;
    const todo = fresh.filter((i) => !celebrated.current.has(i.animal.slug));
    if (todo.length === 0) return;
    todo.forEach((i) => celebrated.current.add(i.animal.slug));
    const visible = todo.filter((i) => i.revealed).map((i) => i.animal);
    if (visible.length > 0) setCelebrating((prev) => [...prev, ...visible].slice(0, MAX_CELEBRATIONS));
    void remember(todo.map((i) => i.animal.slug));
  }, [loaded, fresh, remember]);

  const filtered = useMemo(() => {
    let items = [...view.items];
    const q = normalizeSearch(searchQuery);
    if (q) {
      // On ne cherche que dans ce qui est révélé : pas d'indice sur les créatures closes.
      items = items.filter(
        (i) => i.revealed && normalizeSearch(`${i.animal.name} ${i.animal.symbolism}`).includes(q)
      );
    }
    if (rarityFilter) items = items.filter((i) => i.animal.rarity === rarityFilter);
    const rank = (r: KaidexRarity) => RARITY_ORDER.indexOf(r);
    switch (sortBy) {
      case "rarity":
        items.sort((a, b) => rank(b.animal.rarity) - rank(a.animal.rarity));
        break;
      case "discovered":
        items.sort((a, b) => Number(b.revealed) - Number(a.revealed));
        break;
      case "name":
        items.sort((a, b) => {
          if (a.revealed !== b.revealed) return Number(b.revealed) - Number(a.revealed);
          return a.animal.name.localeCompare(b.animal.name, "fr");
        });
        break;
      case "favorite":
        items.sort((a, b) => Number(b.isFavorite && b.revealed) - Number(a.isFavorite && a.revealed));
        break;
    }
    return items;
  }, [view.items, searchQuery, rarityFilter, sortBy]);

  const selected = view.items.find((i) => i.animal.slug === selectedSlug) ?? null;
  const linking = view.items.find((i) => i.animal.slug === linkSlug) ?? null;
  const percent = Math.round(view.progress.ratio * 100);

  const openCard = (item: KaidexCreatureState) => {
    if (item.premiumLocked) {
      toast("Créature Kaika+", {
        description: item.unlocked
          ? "Vous l'avez déjà méritée : Kaika+ la révèle."
          : "Cette créature rejoint l'animalerie avec Kaika+.",
        action: { label: "Découvrir", onClick: () => router.push("/kaika-plus") },
      });
      return;
    }
    setSelectedSlug(item.animal.slug);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        className="mb-2"
        icon={<Cat className="h-6 w-6" aria-hidden="true" />}
        shape="cookie9"
        tone="secondary"
        title="Kaidex"
        subtitle="Votre animalerie. Chaque créature éclot au fil de vos notes et symbolise une part de votre voyage intérieur."
        actions={
          <Button variant="secondary" onClick={() => setShowHelp(true)}>
            <HelpCircle aria-hidden="true" />
            Comment ça marche ?
          </Button>
        }
      />

      {!view.loaded ? (
        <KaidexSkeleton />
      ) : (
        <>
          {/* Totem + progression */}
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <TotemBanner totem={view.totem} onOpen={(slug) => setSelectedSlug(slug)} />

            <motion.section
              {...enterUp(0.1)}
              className="rounded-[28px] bg-m3-surface-container-low p-5 text-m3-on-surface sm:p-6"
              aria-labelledby="kaidex-progress-title"
            >
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="kaidex-progress-title" className="type-title-m">
                  Progression
                </h2>
                <span className="type-body-m text-m3-on-surface-variant">
                  {view.progress.unlocked} / {view.progress.total} créatures écloses
                </span>
              </div>
              <WavyProgress value={view.progress.ratio} label={`${percent} % de l'animalerie découverte`} />
              <p className="mt-2 type-label-m text-m3-on-surface-variant">{percent} % complété</p>
              {!view.isPremium && PREMIUM_COUNT > 0 && (
                <Link
                  href="/kaika-plus"
                  className="state-layer mt-3 inline-flex h-9 items-center gap-2 rounded-full bg-m3-tertiary-container px-4 type-label-l text-m3-on-tertiary-container"
                >
                  <Crown className="h-4 w-4" aria-hidden="true" />
                  {PREMIUM_COUNT} créatures de plus avec Kaika+
                </Link>
              )}
            </motion.section>
          </div>

          {/* Recherche et filtres */}
          <motion.div {...enterUp(0.15)} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-m3-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Rechercher une créature…"
                aria-label="Rechercher une créature"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12 w-full rounded-full bg-m3-surface-container-high pl-12 pr-4 type-body-l text-m3-on-surface placeholder:text-m3-on-surface-variant/70 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-m3-primary"
              />
            </div>

            <div className="flex gap-2">
              <motion.button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                aria-expanded={showFilters}
                aria-controls="kaidex-filters"
                className={cn(
                  "state-layer flex h-12 items-center gap-2 px-5 type-label-l transition-colors",
                  showFilters || rarityFilter
                    ? "bg-m3-secondary-container text-m3-on-secondary-container"
                    : "bg-m3-surface-container-high text-m3-on-surface-variant"
                )}
                animate={{ borderRadius: showFilters ? 16 : 24 }}
                transition={spatialFast}
              >
                <Filter className="h-[18px] w-[18px]" aria-hidden="true" />
                <span className="hidden sm:inline">Filtres</span>
                {rarityFilter && <span className="h-2 w-2 rounded-full bg-m3-primary" aria-hidden="true" />}
              </motion.button>

              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Trier"
                  className="state-layer h-12 cursor-pointer appearance-none rounded-full bg-m3-surface-container-high pl-5 pr-11 type-label-l text-m3-on-surface focus:outline-none focus-visible:outline-2 focus-visible:outline-m3-primary"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-m3-on-surface-variant"
                  aria-hidden="true"
                />
              </div>
            </div>
          </motion.div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                id="kaidex-filters"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ height: spatialFast, opacity: effectsDefault }}
                className="overflow-hidden"
              >
                <div className="space-y-3 rounded-[24px] bg-m3-surface-container-low p-4">
                  <p className="type-label-l text-m3-on-surface-variant">Rareté</p>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par rareté">
                    <FilterChip selected={!rarityFilter} onClick={() => setRarityFilter(null)}>
                      Toutes
                    </FilterChip>
                    {RARITY_ORDER.map((r) => (
                      <FilterChip
                        key={r}
                        selected={rarityFilter === r}
                        toneClass={cn(RARITY_TONES[r].container, RARITY_TONES[r].on)}
                        onClick={() => setRarityFilter(rarityFilter === r ? null : r)}
                      >
                        {RARITY_LABELS[r]}
                      </FilterChip>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="type-body-m text-m3-on-surface-variant" aria-live="polite">
            {filtered.length} créature{filtered.length > 1 ? "s" : ""}
          </p>

          {/* Grille */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((item, index) => (
              <CreatureCard key={item.animal.slug} item={item} index={index} onOpen={() => openCard(item)} />
            ))}
          </div>
        </>
      )}

      {/* Détail */}
      <AnimatePresence>
        {selected && (
          <KaidexModal labelId="kaidex-animal-title" onClose={() => setSelectedSlug(null)}>
            <CreatureDetail
              item={selected}
              onLink={() => setLinkSlug(selected.animal.slug)}
              onFavorite={async () => {
                const ok = await setFavorite(selected.animal.slug, !selected.isFavorite);
                if (!ok) toast.error("Impossible d'enregistrer le favori.");
              }}
            />
            <Button variant="secondary" size="lg" onClick={() => setSelectedSlug(null)} className="mt-6 w-full">
              Fermer
            </Button>
          </KaidexModal>
        )}
      </AnimatePresence>

      <LinkToNoteModal
        isOpen={!!linking}
        creature={linking}
        onClose={() => setLinkSlug(null)}
        onLink={async (noteId) => {
          if (!linking) return false;
          const ok = await setNote(linking.animal.slug, noteId);
          if (ok) toast.success(noteId ? `${linking.animal.name} veille sur cette note.` : "Note dissociée.");
          else toast.error("Association impossible pour le moment.");
          return ok;
        }}
      />

      {/* Aide */}
      <AnimatePresence>
        {showHelp && (
          <KaidexModal labelId="kaidex-help-title" onClose={() => setShowHelp(false)} zClass="z-[60]">
            <h2 id="kaidex-help-title" className="mb-4 type-headline-s text-m3-on-surface">
              Le Kaidex, c&apos;est quoi ?
            </h2>
            <div className="space-y-4 type-body-m text-m3-on-surface-variant">
              <p>
                Le Kaidex est votre <strong className="text-m3-on-surface">animalerie</strong>. Les créatures éclosent
                d&apos;elles-mêmes au fil de vos notes, sur le web comme sur mobile.
              </p>
              <ul className="space-y-2">
                {[
                  { icon: PenLine, tone: "primary" as const, title: "Écrivez", text: "régulièrement : chaque note et chaque série comptent." },
                  { icon: Heart, tone: "secondary" as const, title: "Nommez vos humeurs", text: "pour faire éclore les créatures qui leur ressemblent." },
                  { icon: Link2, tone: "tertiary" as const, title: "Associez", text: "une créature à une note qui lui ressemble." },
                  { icon: Trophy, tone: "success" as const, title: "Votre totem", text: "est la créature éclose la plus proche de vos humeurs." },
                ].map(({ icon: Icon, tone, title, text }, i) => (
                  <motion.li
                    key={title}
                    className="flex items-center gap-3 rounded-[20px] bg-m3-surface-container p-3"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ x: { ...spatialFast, delay: 0.08 + i * 0.05 }, opacity: { ...effectsDefault, delay: 0.08 + i * 0.05 } }}
                  >
                    <ShapeBadge shape={(["cookie6", "clover4", "cookie9", "circle"] as const)[i]} tone={tone} className="h-10 w-10">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </ShapeBadge>
                    <p>
                      <strong className="text-m3-on-surface">{title}</strong> {text}
                    </p>
                  </motion.li>
                ))}
              </ul>
              {KAIKA_PLUS_OFFERED && PREMIUM_COUNT > 0 && (
                <p className="type-body-s italic">
                  Les créatures Kaika+ s&apos;enregistrent pour tout le monde : l&apos;abonnement les révèle.
                </p>
              )}
            </div>
            <Button size="lg" onClick={() => setShowHelp(false)} className="mt-6 w-full">
              J&apos;ai compris
            </Button>
          </KaidexModal>
        )}
      </AnimatePresence>

      {celebrating.length > 0 && (
        <DiscoveryAnimation
          creatures={celebrating}
          onComplete={() => setCelebrating([])}
          onView={(slug) => setSelectedSlug(slug)}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------ */

function TotemBanner({ totem, onOpen }: { totem: KaidexCreatureState | null; onOpen: (slug: string) => void }) {
  if (!totem) {
    return (
      <motion.section
        {...enterUp(0.05)}
        className="flex items-center gap-4 rounded-[28px] bg-m3-surface-container p-5 text-m3-on-surface"
      >
        <ShapeBadge shape="cookie9" tone="secondary" className="h-14 w-14 shrink-0">
          <PawPrint className="h-6 w-6" aria-hidden="true" />
        </ShapeBadge>
        <div>
          <h2 className="type-title-m">Votre totem vous attend</h2>
          <p className="type-body-m text-m3-on-surface-variant">Écrivez une première note pour faire éclore votre premier compagnon.</p>
        </div>
      </motion.section>
    );
  }
  const tone = RARITY_TONES[totem.animal.rarity];
  const affinity = AFFINITY_LABELS[totem.animal.emotionAffinity];
  return (
    <motion.button
      type="button"
      {...enterUp(0.05)}
      onClick={() => onOpen(totem.animal.slug)}
      className={cn("state-layer flex items-center gap-4 rounded-[28px] p-5 text-left", tone.container, tone.on)}
      aria-label={`Votre totem : ${totem.animal.name}`}
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[24px] bg-m3-surface/55">
        <KaidexPortrait animal={totem.animal} className="h-full w-full" emojiClassName="h-full w-full text-5xl" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="type-label-l opacity-80">Votre totem</p>
        <h2 className="truncate type-title-l">{totem.animal.name}</h2>
        <p className="line-clamp-2 type-body-m opacity-90">
          {affinity ? `${affinity.emoji} ${affinity.label} · ` : ""}
          {totem.animal.symbolism}
        </p>
      </div>
      <ArrowRight className="h-5 w-5 shrink-0 opacity-70" aria-hidden="true" />
    </motion.button>
  );
}

function CreatureCard({ item, index, onOpen }: { item: KaidexCreatureState; index: number; onOpen: () => void }) {
  const { animal, revealed, premiumLocked } = item;
  const tone = RARITY_TONES[animal.rarity];
  const label = premiumLocked
    ? "Créature Kaika+"
    : revealed
      ? `${animal.name}, ${RARITY_LABELS[animal.rarity]}`
      : "Créature à éclore";
  return (
    <motion.button
      type="button"
      layout
      onClick={onOpen}
      aria-label={label}
      custom={Math.min(index, 12) * 0.025}
      variants={cardVariants}
      initial="hidden"
      animate="shown"
      whileHover="hover"
      whileTap="press"
      className={cn(
        "state-layer group relative overflow-hidden rounded-[24px] text-left transition-[border-radius] duration-500 hover:rounded-[32px]",
        revealed ? cn(tone.container, tone.on) : "bg-m3-surface-container-highest text-m3-on-surface-variant"
      )}
    >
      {item.isFavorite && revealed && (
        <Heart className="absolute right-3 top-3 h-4 w-4 fill-current" aria-label="Favori" />
      )}
      <div className="flex flex-col items-center p-4">
        <motion.div
          className={cn("relative mb-3 flex h-20 w-20 items-center justify-center overflow-hidden", revealed && "bg-m3-surface/55")}
          variants={medallionVariants}
        >
          <KaidexPortrait
            animal={animal}
            locked={!revealed}
            className="h-full w-full"
            emojiClassName="h-full w-full text-5xl"
          />
          {!revealed && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full elev-1",
                  premiumLocked ? "bg-m3-tertiary-container text-m3-on-tertiary-container" : "bg-m3-surface-container-high/90"
                )}
              >
                {premiumLocked ? <Crown className="h-[18px] w-[18px]" aria-hidden="true" /> : <Lock className="h-[18px] w-[18px]" aria-hidden="true" />}
              </div>
            </div>
          )}
        </motion.div>
        <h3 className={cn("mb-2 text-center", revealed ? "type-title-m" : "type-title-s opacity-60")}>
          {revealed ? animal.name : premiumLocked ? "Kaika+" : "???"}
        </h3>
        <span className={cn("rounded-full px-2.5 py-0.5 type-label-s", revealed ? "bg-m3-surface/55" : "opacity-70")}>
          {revealed ? RARITY_LABELS[animal.rarity] : premiumLocked ? (item.unlocked ? "Méritée" : "Réservée") : "À éclore"}
        </span>
      </div>
    </motion.button>
  );
}

/** Contenu de la fiche (modale de la grille). */
function CreatureDetail({
  item,
  onLink,
  onFavorite,
}: {
  item: KaidexCreatureState;
  onLink: () => void;
  onFavorite: () => void;
}) {
  const stats = useKaidexStats();
  const { animal } = item;
  const tone = RARITY_TONES[animal.rarity];

  if (!item.revealed) {
    return (
      <div className="text-center">
        <div className="relative mx-auto mb-4 flex h-28 w-28 items-center justify-center overflow-hidden rounded-[32px] bg-m3-surface-container-highest">
          <KaidexPortrait animal={animal} locked className="h-full w-full" emojiClassName="text-6xl" />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-m3-surface-container-high/90 text-m3-on-surface-variant elev-1">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
          </div>
        </div>
        <h2 id="kaidex-animal-title" className="mb-2 type-headline-m text-m3-on-surface">
          Créature à éclore
        </h2>
        <p className="mb-4 type-body-l text-m3-on-surface-variant">Continuez d&apos;écrire : elle viendra à vous.</p>
        <RarityPill rarity={animal.rarity} />
        <ul className="mt-5 space-y-3 text-left">
          {animal.rules.map((rule, i) => {
            const p = ruleProgress(rule, stats);
            return (
              <li key={i} className="rounded-[20px] bg-m3-surface-container p-4">
                <p className="mb-2 type-label-l text-m3-on-surface">{p.label}</p>
                <WavyProgress value={p.value} label={p.label} />
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  const affinity = AFFINITY_LABELS[animal.emotionAffinity];
  return (
    <>
      <div className="mb-6 text-center">
        <div className={cn("mx-auto mb-4 h-28 w-28 overflow-hidden rounded-[32px]", tone.container)}>
          <KaidexPortrait animal={animal} className="h-full w-full" emojiClassName="h-full w-full text-6xl" />
        </div>
        <h2 id="kaidex-animal-title" className="mb-2 type-headline-m text-m3-on-surface">
          {animal.name}
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <RarityPill rarity={animal.rarity} />
          {affinity && (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-m3-secondary-container px-3.5 type-label-l text-m3-on-secondary-container">
              <span aria-hidden="true">{affinity.emoji}</span>
              {affinity.label}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4 text-m3-on-surface-variant">
        <div className="rounded-[20px] bg-m3-surface-container p-4">
          <h3 className="mb-1 type-title-s text-m3-on-surface">Symbolique</h3>
          <p className="type-body-m">{animal.symbolism}</p>
        </div>
        <div className="rounded-[20px] bg-m3-surface-container p-4">
          <h3 className="mb-1 type-title-s text-m3-on-surface">Histoire</h3>
          <p className="type-body-m italic">{animal.story}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <Button onClick={onLink}>
          <Link2 aria-hidden="true" />
          {item.noteId ? "Changer de note" : "Associer à une note"}
        </Button>
        <Button variant="outline" onClick={onFavorite} aria-pressed={item.isFavorite}>
          <Heart className={cn(item.isFavorite && "fill-current")} aria-hidden="true" />
          {item.isFavorite ? "Retirer des favoris" : "Favori"}
        </Button>
      </div>
      <Link
        href={`/kaidex/${animal.slug}`}
        className="mt-3 inline-flex w-full items-center justify-center gap-1 type-label-l text-m3-primary hover:underline"
      >
        Voir la fiche complète
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </>
  );
}

function KaidexSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement de l'animalerie">
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-32 rounded-[28px]" />
        <Skeleton className="h-32 rounded-[28px]" />
      </div>
      <Skeleton className="h-12 rounded-full" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <Skeleton key={i} className="h-44 rounded-[24px]" />
        ))}
      </div>
    </div>
  );
}

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.96 },
  shown: (delay: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { y: { ...spatialDefault, delay }, scale: { ...spatialDefault, delay }, opacity: { ...effectsDefault, delay } },
  }),
  hover: { y: -4, scale: 1, transition: spatialFast },
  press: { y: 0, scale: 0.97, transition: spatialFast },
};

const medallionVariants = {
  hidden: { borderRadius: 20, rotate: 0, scale: 1 },
  shown: { borderRadius: 20, rotate: 0, scale: 1, transition: spatialDefault },
  hover: { borderRadius: 40, rotate: -4, scale: 1.05, transition: spatialFast },
  press: { borderRadius: 40, rotate: 0, scale: 0.95, transition: spatialFast },
};

function FilterChip({
  selected,
  onClick,
  toneClass,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  toneClass?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "state-layer flex h-8 items-center gap-1.5 border px-3 type-label-l",
        selected
          ? cn("border-transparent", toneClass ?? "bg-m3-secondary-container text-m3-on-secondary-container")
          : "border-m3-outline-variant text-m3-on-surface-variant"
      )}
      animate={{ borderRadius: selected ? 10 : 16 }}
      transition={spatialFast}
    >
      <AnimatePresence initial={false}>
        {selected && (
          <motion.span
            className="flex overflow-hidden"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "auto", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ width: spatialFast, opacity: effectsDefault }}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
      {children}
    </motion.button>
  );
}

/** Fenêtre modale M3 (voile + surface 28 px), centrée sans transform CSS. */
function KaidexModal({
  labelId,
  onClose,
  zClass = "z-50",
  children,
}: {
  labelId: string;
  onClose: () => void;
  zClass?: string;
  children: React.ReactNode;
}) {
  // Pendant l'animation de sortie, la modale ne doit plus capter Échap
  const isPresent = useIsPresent();
  useEscapeKey(isPresent, onClose);

  return (
    <div className={cn("fixed inset-0 flex items-center justify-center p-4", zClass)}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={effectsDefault}
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
        aria-hidden="true"
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ scale: spatialFast, y: spatialFast, opacity: effectsDefault }}
        className="relative max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-[28px] bg-m3-surface-container-high p-6 text-m3-on-surface elev-3"
      >
        {children}
      </motion.div>
    </div>
  );
}
