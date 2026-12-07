// Récap, album, mot du jour, ambiances, Kaika+.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { computeWeeklyRecap, computeWeeklyAlbum, progressPercent, recapHeadline, buildInsightsExcerpt, parseInsights, estimatedMinutes } from "../../src/lib/home/weekly.ts";
import { parseMysteryWords, wordForDay, dayNumber, textContainsWord, computeMysteryStatus } from "../../src/lib/games/mystery-word.ts";
import { AMBIANCES, fadeCurve, ambianceIdFromPreset, sleepTimerLabel } from "../../src/lib/ambiance/catalog.ts";
import { isEntitlementActive } from "../../src/lib/shared/premium-status.ts";

const NOW = new Date(2026, 10, 9, 15, 0, 0);
const at = (daysAgo, hour = 10) => {
  const d = new Date(NOW);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour);
  return d.toISOString();
};
const n = (id, daysAgo, content, extra = {}) => ({ id, title: "", content, createdAt: at(daysAgo), deletedAt: null, isArchived: false, emotion: null, media: [], ...extra });

test("récap : 7 jours glissants, semaine précédente, humeur, meilleur jour", () => {
  const notes = [
    n("a", 0, "un deux trois", { emotion: "good" }),
    n("b", 2, "un deux", { emotion: "sad" }),
    n("c", 2, "un", { emotion: "good" }),
    n("d", 6, "a b c d"),
    n("e", 7, "x y"), // semaine précédente
    n("f", 13, "x y z w"),
    n("g", 1, "supprimée", { deletedAt: at(0) }),
    n("h", 1, "archivée", { isArchived: true }),
  ];
  const r = computeWeeklyRecap(notes, NOW);
  assert.equal(r.notesWritten, 4);
  assert.equal(r.wordsWritten, 10);
  assert.equal(r.daysWritten, 3);
  assert.equal(r.previousWeekWords, 6);
  assert.equal(r.dominantMood, "good");
  // Égalité 4 mots (jour -6) vs 3 (jour -2) vs 3 (aujourd'hui) : le plus de mots.
  assert.equal(r.bestDayWords, 4);
  assert.equal(progressPercent(r), 67);
  assert.equal(recapHeadline(r), "Vous avez pris le temps, cette semaine.");
  assert.equal(estimatedMinutes(10), 1);
  assert.equal(progressPercent({ ...r, previousWeekWords: 0 }), null);
});

test("album : photos du bucket, groupées du plus récent au plus ancien", () => {
  const album = computeWeeklyAlbum(
    [
      n("a", 1, "texte", { media: [{ id: "m1", type: "image", storagePath: "u/a/m1.jpg" }, { id: "m2", type: "audio", storagePath: "u/a/m2.m4a" }] }),
      n("b", 0, ""),
      n("c", 8, "trop vieux", { media: [{ id: "m3", type: "image", storagePath: "u/c/m3.jpg" }] }),
      n("d", 0, "aujourd'hui"),
    ],
    NOW
  );
  assert.equal(album.photoCount, 1);
  assert.deepEqual(album.moments.map((m) => m.noteId), ["d", "a"]);
  assert.deepEqual(album.moments[1].imagePaths, ["u/a/m1.jpg"]);
});

test("relecture : extraits sur 30 jours, du plus ancien au plus récent", () => {
  const ex = buildInsightsExcerpt([n("a", 1, "récent", { title: "T" }), n("b", 40, "trop vieux"), n("c", 3, "plus ancien")], NOW);
  assert.ok(ex.indexOf("plus ancien") < ex.indexOf("récent"));
  assert.ok(!ex.includes("trop vieux"));
  assert.ok(ex.includes(" — T\nrécent"));
  assert.deepEqual(parseInsights({ needsSupport: true, movement: "x" }).needsSupport, true);
  assert.deepEqual(parseInsights({ themes: ["a", 3, " b ", "c", "d", "e"] }).themes, ["a", "b", "c", "d"]);
});

test("mot du jour : même dérivation que le mobile", () => {
  const words = parseMysteryWords(JSON.parse(readFileSync(new URL("../../src/lib/games/mystery_words.json", import.meta.url), "utf8")));
  assert.equal(words.length, 30);
  // Minuit local en ms UTC, division entière (comme Dart ~/).
  const d = new Date(2026, 10, 9);
  assert.equal(dayNumber(d), Math.trunc(d.getTime() / 86_400_000));
  assert.equal(wordForDay(words, d), words[dayNumber(d) % words.length]);
  assert.equal(wordForDay(words, new Date(2026, 10, 9, 23, 59)), wordForDay(words, new Date(2026, 10, 9, 0, 1)));
});

test("mot du jour : mot entier, accents, série", () => {
  assert.equal(textContainsWord("Une ÉLAN soudain", "élan"), true);
  assert.equal(textContainsWord("aubergine", "aube"), false);
  assert.equal(textContainsWord("l'aube, enfin", "aube"), true);
  const words = [{ word: "alpha", hint: "" }, { word: "beta", hint: "" }, { word: "gamma", hint: "" }];
  const today = wordForDay(words, NOW).word;
  const yesterday = wordForDay(words, new Date(2026, 10, 8)).word;
  const before = wordForDay(words, new Date(2026, 10, 7)).word;
  const notes = [
    { title: "", content: `j'écris ${yesterday}`, createdAt: at(1), deletedAt: null, isArchived: false },
    { title: before, content: "", createdAt: at(2), deletedAt: null, isArchived: false },
  ];
  // Pas encore employé aujourd'hui : la série part d'hier.
  assert.deepEqual(computeMysteryStatus(words, notes, NOW), { word: { word: today, hint: "" }, isUsed: false, streak: 2 });
  const withToday = [...notes, { title: "", content: today, createdAt: at(0), deletedAt: null, isArchived: false }];
  assert.equal(computeMysteryStatus(words, withToday, NOW).streak, 3);
  assert.equal(computeMysteryStatus(words, withToday, NOW).isUsed, true);
  // Une note en corbeille ne compte pas.
  const trashed = [{ ...withToday[2], deletedAt: at(0) }, ...notes];
  assert.equal(computeMysteryStatus(words, trashed, NOW).isUsed, false);
});

test("ambiances : 8 pistes, 3 gratuites, fondu, préréglages hérités", () => {
  assert.equal(AMBIANCES.length, 8);
  assert.deepEqual(AMBIANCES.filter((a) => !a.isPremium).map((a) => a.id), ["rain", "fireplace", "forest"]);
  for (const a of AMBIANCES) {
    const path = new URL(`../../public${a.src}`, import.meta.url);
    assert.ok(readFileSync(path).length > 100_000, `${a.src} présent`);
  }
  assert.equal(fadeCurve(0, 1, 0.5), 0.25);
  assert.equal(fadeCurve(1, 0, 0.5), 0.25);
  assert.equal(fadeCurve(0, 0.8, 2), 0.8);
  assert.equal(ambianceIdFromPreset("pluie"), "rain");
  assert.equal(ambianceIdFromPreset("vent"), "mountain_wind");
  assert.equal(ambianceIdFromPreset("forest"), "forest");
  assert.equal(ambianceIdFromPreset("inconnu"), null);
  assert.equal(sleepTimerLabel(30_000), "S'arrête bientôt");
  assert.equal(sleepTimerLabel(14 * 60_000 + 1), "Arrêt dans 15 min");
});

test("Kaika+ : actif si ligne et expiration nulle ou future", () => {
  const now = new Date("2026-11-09T12:00:00Z");
  assert.equal(isEntitlementActive(null, now), false);
  assert.equal(isEntitlementActive({ product_id: "p", store: "promo", expires_at: null }, now), true);
  assert.equal(isEntitlementActive({ product_id: "p", store: "apple", expires_at: "2026-12-01T00:00:00Z" }, now), true);
  assert.equal(isEntitlementActive({ product_id: "p", store: "apple", expires_at: "2026-11-01T00:00:00Z" }, now), false);
  assert.equal(isEntitlementActive({ product_id: "p", store: "apple", expires_at: "n'importe quoi" }, now), false);
});
