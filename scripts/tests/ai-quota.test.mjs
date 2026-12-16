// Vérifie le plafond d'usage de l'IA côté site (src/lib/ai/quota.ts), branché
// sur consume_ai_quota (migration 20261217100400) pour /api/story/gemini.
// Lancer : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  DEFAULT_AI_DAILY_LIMIT,
  DEFAULT_STORY_HOURLY_LIMIT,
  intFromEnv,
  parseQuotaRow,
  quotaRefusal,
} from "../../src/lib/ai/quota.ts";

const row = (extra = {}) => ({
  allowed: true,
  used_today: 3,
  daily_limit: 150,
  used_this_hour: 2,
  hourly_limit: 30,
  ...extra,
});

test("intFromEnv : entier positif, sinon la valeur par défaut", () => {
  assert.equal(intFromEnv("40", 30), 40);
  assert.equal(intFromEnv("12.7", 30), 12);
  assert.equal(intFromEnv(undefined, 30), 30);
  assert.equal(intFromEnv("", 30), 30);
  assert.equal(intFromEnv("0", 30), 30);
  assert.equal(intFromEnv("-5", 30), 30);
  assert.equal(intFromEnv("beaucoup", 30), 30);
  assert.equal(DEFAULT_AI_DAILY_LIMIT, 150); // même plafond du jour que l'app
  assert.equal(DEFAULT_STORY_HOURLY_LIMIT, 30);
});

test("parseQuotaRow : ligne de consume_ai_quota (tableau ou objet)", () => {
  const q = parseQuotaRow([row()], null, 150, 30);
  assert.deepEqual(q, { allowed: true, usedToday: 3, dailyLimit: 150, usedThisHour: 2, hourlyLimit: 30 });
  assert.equal(parseQuotaRow(row({ allowed: false }), null, 150, 30).allowed, false);
  assert.equal(parseQuotaRow([row({ used_this_hour: null, hourly_limit: null })], null, 150, null).usedThisHour, null);
});

test("parseQuotaRow : erreur ou réponse vide → refus, compteur indisponible", () => {
  for (const [data, error] of [
    [null, { code: "42883" }],
    [[], null],
    [null, null],
    [[row()], { code: "PGRST202" }],
  ]) {
    const q = parseQuotaRow(data, error, 150, 30);
    assert.equal(q.allowed, false);
    assert.equal(q.unavailable, true);
  }
});

test("quotaRefusal : rien à refuser sous le plafond", () => {
  assert.equal(quotaRefusal(parseQuotaRow([row()], null, 150, 30)), null);
});

test("quotaRefusal : plafond du jour, de l'heure, compteur indisponible", () => {
  const daily = quotaRefusal(parseQuotaRow([row({ allowed: false, used_today: 150 })], null, 150, 30));
  assert.equal(daily.status, 429);
  assert.match(daily.error, /aujourd'hui/);

  const hourly = quotaRefusal(parseQuotaRow([row({ allowed: false, used_today: 40, used_this_hour: 30 })], null, 150, 30));
  assert.equal(hourly.status, 429);
  assert.match(hourly.error, /heure/);

  const down = quotaRefusal(parseQuotaRow(null, { code: "x" }, 150, 30));
  assert.equal(down.status, 503);
  assert.match(down.error, /pas disponible/);
});

test("route Gemini : le quota est consommé avant l'appel à Google", () => {
  const route = readFileSync(new URL("../../src/app/api/story/gemini/route.ts", import.meta.url), "utf8");
  const quota = route.indexOf("consumeAiQuota(");
  const refusal = route.indexOf("quotaRefusal(quota)");
  const google = route.indexOf("await fetch(");
  assert.ok(quota > 0 && refusal > quota && google > refusal, "ordre : quota, refus, puis Google");
  assert.match(route, /"story-gemini"/);
});
