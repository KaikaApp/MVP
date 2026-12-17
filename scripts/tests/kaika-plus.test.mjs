// Vérifie l'interrupteur Kaika+ du site (src/lib/shared/premium-status.ts).
// Lancer : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  KAIKA_PLUS_OFFERED,
  isContentUnlocked,
  isEntitlementActive,
  parseKaikaPlusOffered,
} from "../../src/lib/shared/premium-status.ts";

test("Kaika+ n'est proposé que si NEXT_PUBLIC_KAIKA_PLUS vaut « true »", () => {
  assert.equal(parseKaikaPlusOffered(undefined), false);
  assert.equal(parseKaikaPlusOffered(""), false);
  assert.equal(parseKaikaPlusOffered("1"), false);
  assert.equal(parseKaikaPlusOffered("false"), false);
  assert.equal(parseKaikaPlusOffered("true"), true);
  // Sans variable (cas des tests et du site tant que rien n'est vendu).
  assert.equal(KAIKA_PLUS_OFFERED, process.env.NEXT_PUBLIC_KAIKA_PLUS === "true");
});

test("offre absente : tout le contenu est ouvert, abonné ou non", () => {
  assert.equal(isContentUnlocked(false, false), true);
  assert.equal(isContentUnlocked(false, true), true);
});

test("offre proposée : le contenu suit l'abonnement", () => {
  assert.equal(isContentUnlocked(true, false), false);
  assert.equal(isContentUnlocked(true, true), true);
  const now = new Date("2026-12-16T12:00:00Z");
  const active = isEntitlementActive({ product_id: "p", store: "apple", expires_at: "2027-01-01T00:00:00Z" }, now);
  const expired = isEntitlementActive({ product_id: "p", store: "apple", expires_at: "2026-12-01T00:00:00Z" }, now);
  assert.equal(isContentUnlocked(true, active), true);
  assert.equal(isContentUnlocked(true, expired), false);
});
