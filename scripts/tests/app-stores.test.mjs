// Vérifie les liens de téléchargement des apps (src/lib/shared/app-stores.ts).
// Lancer : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStoreButtonsVisible, parseStoreUrl } from "../../src/lib/shared/app-stores.ts";

test("sans lien, le bouton reste en « Bientôt »", () => {
  assert.equal(parseStoreUrl("apple", undefined), null);
  assert.equal(parseStoreUrl("apple", ""), null);
  assert.equal(parseStoreUrl("google", "   "), null);
  assert.equal(parseStoreUrl("google", "pas une url"), null);
});

test("un lien App Store ou TestFlight est accepté pour Apple", () => {
  assert.equal(
    parseStoreUrl("apple", " https://apps.apple.com/fr/app/kaika/id1234567890 "),
    "https://apps.apple.com/fr/app/kaika/id1234567890",
  );
  assert.equal(
    parseStoreUrl("apple", "https://testflight.apple.com/join/AbCdEf"),
    "https://testflight.apple.com/join/AbCdEf",
  );
});

test("un lien Google Play est accepté pour Android", () => {
  assert.equal(
    parseStoreUrl("google", "https://play.google.com/store/apps/details?id=io.kaika.app"),
    "https://play.google.com/store/apps/details?id=io.kaika.app",
  );
});

test("un lien vers la mauvaise boutique, un autre site ou en http est refusé", () => {
  assert.equal(parseStoreUrl("apple", "https://play.google.com/store/apps/details?id=io.kaika.app"), null);
  assert.equal(parseStoreUrl("google", "https://apps.apple.com/fr/app/kaika/id1234567890"), null);
  assert.equal(parseStoreUrl("apple", "https://apps.apple.com.example.com/x"), null);
  assert.equal(parseStoreUrl("google", "http://play.google.com/store/apps/details?id=io.kaika.app"), null);
  assert.equal(parseStoreUrl("apple", "javascript:alert(1)"), null);
});

test("les boutons sont masqués en production, visibles ailleurs", () => {
  // www.kaika.fr
  assert.equal(parseStoreButtonsVisible("production", undefined), false);
  // v1.kaika.fr (preview) et local
  assert.equal(parseStoreButtonsVisible("preview", undefined), true);
  assert.equal(parseStoreButtonsVisible(undefined, undefined), true);
  // Forçage explicite
  assert.equal(parseStoreButtonsVisible("production", "true"), true);
  assert.equal(parseStoreButtonsVisible("preview", "false"), false);
});
