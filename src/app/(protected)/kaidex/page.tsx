"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cat, HelpCircle, Lock, Search, Filter, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { KaidexCreatureIllustration } from "@/components/kaidex";

// Types simples
type AnimalRarity = "common" | "rare" | "epic" | "legendary";

interface Animal {
  name: string;
  slug: string;
  rarity: AnimalRarity;
  symbolism: string;
  story: string;
}

// Donnees des animaux (simplifie pour eviter problemes d'encodage)
const ANIMALS: Animal[] = [
  // COMMUNS
  { name: "Moineau", slug: "moineau", rarity: "common", symbolism: "Simplicite et joie des petits bonheurs", story: "Le moineau veille sur ceux qui commencent leur voyage." },
  { name: "Papillon", slug: "papillon", rarity: "common", symbolism: "Transformation et legerete", story: "Nee chenille, elle s'eveilla paree d'ailes arc-en-ciel." },
  { name: "Lapin", slug: "lapin", rarity: "common", symbolism: "Douceur et fertilite des idees", story: "Dans les prairies, le lapin dessine des chemins invisibles." },
  { name: "Ecureuil", slug: "ecureuil", rarity: "common", symbolism: "Prevoyance et energie joyeuse", story: "Chaque gland enterre est un souvenir plante." },
  { name: "Coccinelle", slug: "coccinelle", rarity: "common", symbolism: "Chance et protection", story: "Messagere entre les mondes, elle depose des voeux." },
  { name: "Rouge-gorge", slug: "rouge-gorge", rarity: "common", symbolism: "Courage discret et perseverance", story: "Il chante pour ceux qui gardent espoir." },
  { name: "Herisson", slug: "herisson", rarity: "common", symbolism: "Douceur interieure et protection", story: "Sous ses piquants, il cache un coeur tendre." },
  { name: "Grenouille", slug: "grenouille", rarity: "common", symbolism: "Transitions et purification", story: "Son chant est une berceuse pour les passages difficiles." },
  { name: "Abeille", slug: "abeille", rarity: "common", symbolism: "Travail et communaute", story: "Chaque fleur visitee est un pont entre les mondes." },
  { name: "Libellule", slug: "libellule", rarity: "common", symbolism: "Illusion et transformation", story: "Elle danse entre deux mondes avec grace." },
  // RARES
  { name: "Renard", slug: "renard", rarity: "rare", symbolism: "Ruse et adaptabilite", story: "Le renard connait mille chemins dans la foret." },
  { name: "Cerf", slug: "cerf", rarity: "rare", symbolism: "Noblesse et regeneration", story: "Ses bois portent les secrets des forets anciennes." },
  { name: "Hibou", slug: "hibou", rarity: "rare", symbolism: "Sagesse et vision nocturne", story: "Il voit ce que les autres ne percoivent pas." },
  { name: "Loup", slug: "loup", rarity: "rare", symbolism: "Instinct et loyaute", story: "Sa meute est sa force, son hurlement sa priere." },
  { name: "Colibri", slug: "colibri", rarity: "rare", symbolism: "Joie et legerete", story: "Ses ailes battent plus vite que le coeur amoureux." },
  // EPIQUES
  { name: "Aigle", slug: "aigle", rarity: "epic", symbolism: "Vision et liberte", story: "Du haut des cieux, il embrasse l'horizon infini." },
  { name: "Tigre", slug: "tigre", rarity: "epic", symbolism: "Force et passion", story: "Ses rayures racontent l'histoire du soleil et de l'ombre." },
  { name: "Dauphin", slug: "dauphin", rarity: "epic", symbolism: "Intelligence et harmonie", story: "Il navigue entre les vagues avec grace eternelle." },
  // LEGENDAIRES
  { name: "Phoenix", slug: "phoenix", rarity: "legendary", symbolism: "Renaissance et immortalite", story: "Des cendres il renait, plus brillant que jamais." },
  { name: "Dragon", slug: "dragon", rarity: "legendary", symbolism: "Puissance et sagesse ancienne", story: "Gardien des tresors et des secrets du monde." },
];

// Couleurs par rarete
const RARITY_STYLES = {
  common: {
    gradient: "from-emerald-50 to-emerald-100",
    border: "border-emerald-200",
    badge: "bg-emerald-100 text-emerald-700",
    color: "#059669",
    label: "Commun",
  },
  rare: {
    gradient: "from-blue-50 to-blue-100",
    border: "border-blue-200",
    badge: "bg-blue-100 text-blue-700",
    color: "#2563eb",
    label: "Rare",
  },
  epic: {
    gradient: "from-purple-50 to-purple-100",
    border: "border-purple-200",
    badge: "bg-purple-100 text-purple-700",
    color: "#7c3aed",
    label: "Epique",
  },
  legendary: {
    gradient: "from-amber-50 to-amber-100",
    border: "border-amber-200",
    badge: "bg-amber-100 text-amber-700",
    color: "#d97706",
    label: "Legendaire",
  },
};

type SortOption = "order" | "rarity" | "name";

export default function KaidexPage() {
  const [showHelp, setShowHelp] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [rarityFilter, setRarityFilter] = useState<AnimalRarity | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("order");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);

  // Simuler quelques animaux decouverts (les 5 premiers communs)
  const discoveredSlugs = useMemo(() => new Set([
    "moineau", "papillon", "lapin", "ecureuil", "coccinelle"
  ]), []);

  // Filtrer et trier les animaux
  const filteredAnimals = useMemo(() => {
    let animals = [...ANIMALS];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      animals = animals.filter(
        (a) =>
          a.name.toLowerCase().includes(query) ||
          a.symbolism.toLowerCase().includes(query)
      );
    }

    if (rarityFilter) {
      animals = animals.filter((a) => a.rarity === rarityFilter);
    }

    switch (sortBy) {
      case "rarity":
        const rarityOrder = { legendary: 0, epic: 1, rare: 2, common: 3 };
        animals.sort((a, b) => rarityOrder[a.rarity] - rarityOrder[b.rarity]);
        break;
      case "name":
        animals.sort((a, b) => a.name.localeCompare(b.name, "fr"));
        break;
    }

    return animals;
  }, [searchQuery, rarityFilter, sortBy]);

  // Statistiques
  const stats = useMemo(() => {
    const discovered = ANIMALS.filter((a) => discoveredSlugs.has(a.slug)).length;
    return {
      total: ANIMALS.length,
      discovered,
      percentage: Math.round((discovered / ANIMALS.length) * 100),
    };
  }, [discoveredSlugs]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl bg-gradient-to-br from-lilas-100 to-dusty-light/30">
              <Cat className="w-6 h-6 text-lilas-500" />
            </div>
            <h1 className="page-title">
              Kaidex
            </h1>
          </div>
          <p className="text-text-muted max-w-md">
            Votre bestiaire personnel. Chaque animal symbolise une part de votre voyage interieur.
          </p>
        </div>

        <button
          onClick={() => setShowHelp(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cream-100 text-text-secondary hover:bg-cream-200 transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
          <span className="text-sm">Comment ca marche ?</span>
        </button>
      </motion.div>

      {/* Barre de progression */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-5 rounded-2xl bg-white/80 backdrop-blur-sm border border-cream-200"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-medium text-text-primary">Progression</span>
          <span className="text-sm text-text-muted">
            {stats.discovered} / {stats.total} animaux decouverts
          </span>
        </div>
        <div className="h-3 rounded-full bg-cream-100 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-lilas-400 to-dusty"
          />
        </div>
        <p className="text-xs text-text-muted mt-2">{stats.percentage}% complete</p>
      </motion.div>

      {/* Recherche et filtres */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Rechercher un animal..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/80 border border-cream-200 text-text-primary placeholder:text-text-light focus:outline-none focus:ring-2 focus:ring-dusty/20"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all",
              showFilters || rarityFilter
                ? "bg-dusty-light/20 border-dusty text-dusty-dark"
                : "bg-white/80 border-cream-200 text-text-secondary hover:bg-cream-50"
            )}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filtres</span>
          </button>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="appearance-none pl-4 pr-10 py-2.5 rounded-xl bg-white/80 border border-cream-200 text-text-secondary focus:outline-none cursor-pointer"
            >
              <option value="order">Par defaut</option>
              <option value="rarity">Par rarete</option>
              <option value="name">Alphabetique</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
          </div>
        </div>
      </motion.div>

      {/* Panneau de filtres */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 rounded-2xl bg-white/80 border border-cream-200 space-y-3">
              <p className="text-sm font-medium text-text-secondary">Rarete</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setRarityFilter(null)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                    !rarityFilter ? "bg-dusty text-white" : "bg-cream-100 text-text-secondary"
                  )}
                >
                  Tous
                </button>
                {(["common", "rare", "epic", "legendary"] as AnimalRarity[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRarityFilter(rarityFilter === r ? null : r)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                      rarityFilter === r ? "bg-dusty text-white" : RARITY_STYLES[r].badge
                    )}
                  >
                    {RARITY_STYLES[r].label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compteur */}
      <p className="text-sm text-text-muted">
        {filteredAnimals.length} animal{filteredAnimals.length > 1 ? "x" : ""} trouve{filteredAnimals.length > 1 ? "s" : ""}
      </p>

      {/* Grille d'animaux */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
      >
        {filteredAnimals.map((animal, index) => {
          const isDiscovered = discoveredSlugs.has(animal.slug);
          const styles = RARITY_STYLES[animal.rarity];

          return (
            <motion.div
              key={animal.slug}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.02 }}
              whileHover={{ y: -4 }}
              onClick={() => setSelectedAnimal(animal)}
              className={cn(
                "relative cursor-pointer rounded-2xl overflow-hidden transition-all duration-300",
                isDiscovered
                  ? `bg-gradient-to-br ${styles.gradient} border ${styles.border} shadow-soft hover:shadow-lg`
                  : "bg-gradient-to-br from-gray-100 to-gray-200 border border-gray-200"
              )}
            >
              <div className="p-4 flex flex-col items-center">
                {/* Illustration / Placeholder */}
                <div className="relative w-20 h-20 mb-3 flex items-center justify-center">
                  {isDiscovered ? (
                    <div
                      className={cn(
                        "w-full h-full rounded-2xl bg-white/60 flex items-center justify-center border",
                        styles.border
                      )}
                    >
                      <KaidexCreatureIllustration
                        slug={animal.slug}
                        className="w-[4.5rem] h-[4.5rem]"
                        showStars={animal.rarity !== "common"}
                      />
                    </div>
                  ) : (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <KaidexCreatureIllustration
                        slug={animal.slug}
                        className="w-[4.5rem] h-[4.5rem]"
                        locked
                        showStars={false}
                      />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="p-1.5 rounded-full bg-white/70 shadow-sm">
                          <Lock className="w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Nom */}
                <h3 className={cn(
                  "font-serif text-center mb-2",
                  isDiscovered ? "text-text-primary text-lg" : "text-gray-400"
                )}>
                  {isDiscovered ? animal.name : "???"}
                </h3>

                {/* Badge de rarete */}
                {isDiscovered && (
                  <span className={cn(
                    "px-2 py-0.5 rounded-full text-xs font-medium",
                    styles.badge
                  )}>
                    {styles.label}
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Modal de detail */}
      <AnimatePresence>
        {selectedAnimal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedAnimal(null)}
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md p-6 rounded-3xl bg-white shadow-premium max-h-[85vh] overflow-y-auto"
            >
              {discoveredSlugs.has(selectedAnimal.slug) ? (
                <>
                  <div className="text-center mb-6">
                    <div
                      className={cn(
                        "w-24 h-24 mx-auto mb-4 rounded-2xl flex items-center justify-center",
                        `bg-gradient-to-br ${RARITY_STYLES[selectedAnimal.rarity].gradient}`,
                        `border ${RARITY_STYLES[selectedAnimal.rarity].border}`
                      )}
                    >
                      <KaidexCreatureIllustration
                        slug={selectedAnimal.slug}
                        className="w-24 h-24"
                        showStars={selectedAnimal.rarity !== "common"}
                      />
                    </div>
                    <h2 className="font-serif text-2xl text-text-primary mb-2">{selectedAnimal.name}</h2>
                    <span className={cn("px-3 py-1 rounded-full text-sm font-medium", RARITY_STYLES[selectedAnimal.rarity].badge)}>
                      {RARITY_STYLES[selectedAnimal.rarity].label}
                    </span>
                  </div>

                  <div className="space-y-4 text-text-secondary">
                    <div>
                      <h3 className="font-medium text-text-primary mb-1">Symbolique</h3>
                      <p className="text-sm">{selectedAnimal.symbolism}</p>
                    </div>
                    <div>
                      <h3 className="font-medium text-text-primary mb-1">Histoire</h3>
                      <p className="text-sm italic">{selectedAnimal.story}</p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <div className="relative w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                    <KaidexCreatureIllustration
                      slug={selectedAnimal.slug}
                      className="w-24 h-24"
                      locked
                      showStars={false}
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="p-2 rounded-full bg-white/80 shadow-sm">
                        <Lock className="w-8 h-8 text-gray-400" />
                      </div>
                    </div>
                  </div>
                  <h2 className="font-serif text-2xl text-text-primary mb-2">Animal mysterieux</h2>
                  <p className="text-text-muted mb-4">
                    Cet animal n'a pas encore ete decouvert. Continuez a ecrire dans votre journal pour le debloquer...
                  </p>
                  <span className={cn("px-3 py-1 rounded-full text-sm font-medium", RARITY_STYLES[selectedAnimal.rarity].badge)}>
                    {RARITY_STYLES[selectedAnimal.rarity].label}
                  </span>
                </div>
              )}

              <button
                onClick={() => setSelectedAnimal(null)}
                className="w-full mt-6 btn-secondary"
              >
                Fermer
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal d'aide */}
      <AnimatePresence>
        {showHelp && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHelp(false)}
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md p-6 rounded-3xl bg-white shadow-premium max-h-[85vh] overflow-y-auto"
            >
              <h2 className="font-serif text-2xl text-text-primary mb-4">
                Le Kaidex, c'est quoi ?
              </h2>

              <div className="space-y-4 text-text-secondary">
                <p>
                  Le Kaidex est votre <strong>bestiaire personnel</strong>. Chaque animal symbolise une part de votre voyage interieur.
                </p>

                <div className="space-y-3">
                  <div className="flex gap-3">
                    <span className="text-2xl flex-shrink-0">&#x270D;&#xFE0F;</span>
                    <p><strong>Ecrivez</strong> dans votre journal pour decouvrir de nouveaux animaux.</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-2xl flex-shrink-0">&#x1F52E;</span>
                    <p><strong>Explorez vos emotions</strong> pour debloquer des creatures rares.</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-2xl flex-shrink-0">&#x1F517;</span>
                    <p><strong>Associez</strong> vos animaux a vos notes pour creer des liens symboliques.</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-2xl flex-shrink-0">&#x2B50;</span>
                    <p><strong>Collectionnez</strong> les animaux legendaires en perseverant.</p>
                  </div>
                </div>

                <p className="text-sm text-text-muted italic">
                  Chaque animal a une histoire et une symbolique unique a decouvrir...
                </p>
              </div>

              <button
                onClick={() => setShowHelp(false)}
                className="w-full mt-6 btn-primary"
              >
                J'ai compris
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
