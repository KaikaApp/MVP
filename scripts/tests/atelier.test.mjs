// Vérifie le catalogue Atelier et la correspondance des papiers (src/lib/atelier/catalog.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MOBILE_PAPERS,
  ALL_PAPERS,
  ATELIER_PACKS,
  STICKERS,
  notePaperId,
  canonicalPaperId,
  atelierPaperId,
  effectivePaper,
  packIsPremium,
  editorStickerGroups,
  stickerIsPremium,
} from "../../src/lib/atelier/catalog.ts";

test("9 papiers mobiles, 3 gratuits, mêmes ids", () => {
  assert.deepEqual(MOBILE_PAPERS.map((p) => p.id), ["creme", "rose_poudre", "lavande", "nuit", "brume", "mousse", "ambre", "encre", "minuit"]);
  assert.deepEqual(MOBILE_PAPERS.filter((p) => !p.isPremium).map((p) => p.id), ["creme", "rose_poudre", "lavande"]);
  assert.equal(new Set(ALL_PAPERS.map((p) => p.id)).size, ALL_PAPERS.length);
});

test("papier propre d'une note : anciens ids web, inconnus, défaut", () => {
  assert.equal(notePaperId("papier-rose"), "rose_poudre");
  assert.equal(notePaperId("papier-lilas"), "lavande");
  assert.equal(notePaperId("papier-cream"), undefined); // ancien défaut → suit l'Atelier
  assert.equal(notePaperId("encre"), "encre");
  assert.equal(notePaperId("kraft-naturel"), "kraft-naturel");
  assert.equal(notePaperId("papier-du-futur"), undefined);
  assert.equal(notePaperId(null), undefined);
});

test("papier de l'Atelier et papier effectif", () => {
  assert.equal(atelierPaperId(undefined), "creme");
  assert.equal(atelierPaperId("inconnu"), "creme");
  assert.equal(atelierPaperId("minuit"), "minuit");
  assert.equal(effectivePaper(undefined, "mousse").id, "mousse");
  assert.equal(effectivePaper("papier-cream", "mousse").id, "mousse");
  assert.equal(effectivePaper("lavande", "mousse").id, "lavande");
  assert.equal(effectivePaper("xxx", "yyy").id, "creme");
});

test("packs : premium déduit des papiers", () => {
  assert.deepEqual(ATELIER_PACKS.map((p) => [p.id, packIsPremium(p)]), [["essentiel", false], ["saisons", true], ["nuit-etoilee", true]]);
});

test("stickers : catalogue mobile, verrous, pas de doublon", () => {
  assert.equal(STICKERS.length, 8);
  assert.equal(STICKERS.filter((s) => s.isPremium).length, 4);
  const all = editorStickerGroups().flatMap((g) => g.stickers.map((s) => s.emoji));
  assert.equal(new Set(all).size, all.length);
  assert.equal(stickerIsPremium("🌙"), true);
  assert.equal(stickerIsPremium("🌿"), false); // pack « essentiel » gratuit
  assert.equal(stickerIsPremium("🍂"), true); // pack « saisons »
  assert.equal(stickerIsPremium("📝"), false); // ancien sticker web
});

test("écriture de meta.paperThemeId : ancien défaut retiré, inconnu conservé", () => {
  assert.equal(canonicalPaperId("papier-cream"), undefined);
  assert.equal(canonicalPaperId(undefined), undefined);
  assert.equal(canonicalPaperId("papier-lilas"), "lavande");
  assert.equal(canonicalPaperId("mousse"), "mousse");
  // Papier d'un client plus récent : on ne l'efface pas en réenregistrant.
  assert.equal(canonicalPaperId("aquarelle"), "aquarelle");
});
