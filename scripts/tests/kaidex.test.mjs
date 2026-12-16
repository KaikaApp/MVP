// Vérifie la logique du Kaidex portée du mobile (src/lib/kaidex/unlock.ts).
// Lancer : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  parseKaidexCatalog,
  kaidexStatsFromNotes,
  isUnlockedByRules,
  buildCollection,
  collectionProgress,
  resolveTotem,
  totemFromCollection,
  animalerieExport,
  milestoneSatisfied,
} from "../../src/lib/kaidex/unlock.ts";

const raw = JSON.parse(readFileSync(new URL("../../src/lib/kaidex/kaidex_animals.json", import.meta.url), "utf8"));
const animals = parseKaidexCatalog(raw);
const NOW = new Date(2026, 10, 9, 15, 0, 0); // 9 novembre 2026, 15 h (local)

const note = (daysAgo, emotion = null, extra = {}) => {
  const d = new Date(NOW);
  d.setDate(d.getDate() - daysAgo);
  return { createdAt: d.toISOString(), emotion, deletedAt: null, isArchived: false, ...extra };
};

test("catalogue : 23 créatures, mêmes slugs que le mobile, 4 Kaika+", () => {
  assert.equal(animals.length, 23);
  assert.equal(animals[0].slug, "abeille");
  assert.deepEqual(
    animals.filter((a) => a.premium).map((a) => a.slug),
    ["hibou-lunaire", "cerf-de-brume", "cygne-d-encre", "baleine-des-songes"]
  );
  assert.ok(animals.every((a) => a.rules.length > 0));
});

test("catalogue : « available » lu, faux seulement pour les 4 Kaika+", () => {
  assert.deepEqual(
    animals.filter((a) => !a.available).map((a) => a.slug),
    ["hibou-lunaire", "cerf-de-brume", "cygne-d-encre", "baleine-des-songes"]
  );
  const visible = animals.filter((a) => a.available);
  assert.equal(visible.length, 19);
  assert.ok(visible.every((a) => !a.premium));
  assert.equal(parseKaidexCatalog([{ slug: "x", name: "X" }])[0].available, true);
});

test("stats : corbeille et archives exclues, affinités projetées", () => {
  const s = kaidexStatsFromNotes(
    [note(0, "good"), note(1, "sad"), note(2, null, { deletedAt: NOW.toISOString() }), note(3, "good", { isArchived: true })],
    NOW
  );
  assert.equal(s.totalNotes, 2);
  assert.equal(s.emotionCounts.joy, 1);
  assert.equal(s.emotionCounts.hope, 1);
  assert.equal(s.emotionCounts.resilience, 1);
  assert.equal(s.emotionCounts.transformation, 1);
  assert.equal(s.emotionCounts.peace, undefined);
});

test("série : part d'aujourd'hui (sans note aujourd'hui → 0)", () => {
  assert.equal(kaidexStatsFromNotes([note(0), note(1), note(2), note(4)], NOW).currentStreak, 3);
  assert.equal(kaidexStatsFromNotes([note(1), note(2)], NOW).currentStreak, 0);
});

test("règles : nombre de notes", () => {
  const s = kaidexStatsFromNotes([note(0), note(1)], NOW);
  const bySlug = Object.fromEntries(animals.map((a) => [a.slug, a]));
  assert.equal(isUnlockedByRules(bySlug.abeille, s, NOW), true);
  assert.equal(isUnlockedByRules(bySlug.tortue, s, NOW), true);
  assert.equal(isUnlockedByRules(bySlug["chats-complices"], s, NOW), false);
});

test("règles : série de 7 jours, émotion, jalons", () => {
  const bySlug = Object.fromEntries(animals.map((a) => [a.slug, a]));
  const week = [0, 1, 2, 3, 4, 5, 6].map((d) => note(d));
  assert.equal(isUnlockedByRules(bySlug["hibou-lunaire"], kaidexStatsFromNotes(week, NOW), NOW), true);
  assert.equal(isUnlockedByRules(bySlug["hibou-lunaire"], kaidexStatsFromNotes(week.slice(0, 6), NOW), NOW), false);

  const sad = Array.from({ length: 12 }, (_, i) => note(i * 2, i % 2 ? "sad" : "stressed"));
  assert.equal(isUnlockedByRules(bySlug["cygne-d-encre"], kaidexStatsFromNotes(sad, NOW), NOW), true);
  assert.equal(isUnlockedByRules(bySlug["cygne-d-encre"], kaidexStatsFromNotes(sad.slice(1), NOW), NOW), false);

  assert.equal(isUnlockedByRules(bySlug["cerf-de-brume"], kaidexStatsFromNotes([note(30)], NOW), NOW), true);
  assert.equal(isUnlockedByRules(bySlug["cerf-de-brume"], kaidexStatsFromNotes([note(29)], NOW), NOW), false);
  const hundred = Array.from({ length: 100 }, () => note(0));
  assert.equal(milestoneSatisfied("hundred_notes", kaidexStatsFromNotes(hundred, NOW), NOW), true);
});

test("collection : le déblocage mémorisé reste acquis, Kaika+ garde close", () => {
  const s = kaidexStatsFromNotes([note(0)], NOW);
  const stored = [
    { slug: "tortue", unlockedAt: "2026-01-01T00:00:00Z", noteId: null, isFavorite: false },
    { slug: "hibou-lunaire", unlockedAt: "2026-02-01T00:00:00Z", noteId: null, isFavorite: true },
  ];
  const free = buildCollection(animals, s, stored, { isPremium: false, now: NOW });
  const get = (list, slug) => list.find((i) => i.animal.slug === slug);
  assert.equal(get(free, "abeille").unlocked, true);
  assert.equal(get(free, "abeille").isNew, true);
  assert.equal(get(free, "tortue").unlocked, true);
  assert.equal(get(free, "tortue").isNew, false);
  assert.equal(get(free, "hibou-lunaire").unlocked, true);
  assert.equal(get(free, "hibou-lunaire").revealed, false);
  assert.equal(get(free, "hibou-lunaire").premiumLocked, true);
  // Dénominateur sans les 4 Kaika+ : 2 / 19.
  assert.deepEqual(collectionProgress(free), { unlocked: 2, total: 19, ratio: 2 / 19 });

  const plus = buildCollection(animals, s, stored, { isPremium: true, now: NOW });
  assert.equal(get(plus, "hibou-lunaire").revealed, true);
  assert.equal(collectionProgress(plus).total, 23);
});

test("totem : affinité dominante, puis rareté, jamais une créature close", () => {
  const def = (slug) => animals.find((a) => a.slug === slug);
  // abeille (creativity, commun) vs tortue (wisdom, commun)
  const t1 = resolveTotem({ animals, unlockedSlugs: new Set(["abeille", "tortue"]), emotionCounts: { wisdom: 2, creativity: 1 } });
  assert.equal(t1.slug, "tortue");
  // Égalité de score : la plus rare l'emporte (narval légendaire).
  const t2 = resolveTotem({ animals, unlockedSlugs: new Set(["abeille", "narval"]), emotionCounts: {} });
  assert.equal(t2.slug, "narval");
  // Égalité totale : la première du catalogue.
  const t3 = resolveTotem({ animals, unlockedSlugs: new Set(["tortue", "abeille"]), emotionCounts: {} });
  assert.equal(t3.slug, "abeille");
  // Choix explicite prioritaire s'il est débloqué.
  assert.equal(resolveTotem({ animals, unlockedSlugs: new Set(["abeille", "tortue"]), emotionCounts: {}, pinnedSlug: "tortue" }).slug, "tortue");
  assert.equal(resolveTotem({ animals, unlockedSlugs: new Set(), emotionCounts: {} }), null);
  assert.ok(def("narval"));

  const s = kaidexStatsFromNotes([note(0, "sad")], NOW);
  const items = buildCollection(animals, s, [{ slug: "cygne-d-encre", unlockedAt: "2026-01-01T00:00:00Z", noteId: null, isFavorite: false }], { isPremium: false, now: NOW });
  // Le cygne (resilience) serait le meilleur score, mais il est clos sans Kaika+.
  assert.equal(totemFromCollection(items, s).slug, "abeille");
});

test("export : format DataExportService du mobile", () => {
  const s = kaidexStatsFromNotes([note(0)], NOW);
  const items = buildCollection(animals, s, [{ slug: "abeille", unlockedAt: "2026-01-01T00:00:00.000Z", noteId: "n1", isFavorite: false }], { isPremium: false, now: NOW });
  const out = animalerieExport("u1", items);
  assert.equal(out.length, 23);
  assert.deepEqual(out[0], {
    id: "kaidex::u1::abeille",
    nom: "Abeille",
    rarete: "common",
    debloque: true,
    debloque_le: "2026-01-01T00:00:00.000Z",
    emotion: "creativity",
    note_associee: "n1",
  });
  assert.equal(out[1].debloque, false);
});
