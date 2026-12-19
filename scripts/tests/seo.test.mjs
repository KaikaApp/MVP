// Vérifie la règle d'indexation du site (src/lib/seo/site.ts) : seule la
// production va dans Google, la préprod v1.kaika.fr non.
// Lancer : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseIndexable } from "../../src/lib/seo/site.ts";

test("la production est indexée", () => {
  assert.equal(parseIndexable("production"), true);
  assert.equal(parseIndexable(" production "), true);
});

test("sans variable (hors Vercel), on indexe par sécurité", () => {
  assert.equal(parseIndexable(undefined), true);
  assert.equal(parseIndexable(""), true);
});

test("la préprod et le dev ne sont pas indexés", () => {
  assert.equal(parseIndexable("preview"), false);
  assert.equal(parseIndexable("development"), false);
});

test("les données structurées ne contiennent ni note ni prix inventés", () => {
  const src = readFileSync(new URL("../../src/components/seo/json-ld.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(src, /aggregateRating|ratingValue/);
  assert.doesNotMatch(src, /price: "(?!0")/);
  assert.doesNotMatch(src, /bout en bout/);
});

test("le sitemap ne liste pas les pages en noindex", () => {
  const src = readFileSync(new URL("../../src/app/sitemap.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /\/auth\//);
});
