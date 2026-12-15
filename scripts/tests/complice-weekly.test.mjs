// Vérifie les calculs du récap Complice du dimanche et les liens de
// désabonnement signés. Lancer : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addDays,
  mondayOf,
  weekGrid,
  countDays,
  sharedDays,
  streakWeeks,
  inactiveWeeks,
  shouldSendRecap,
  ideaForWeek,
  WEEKLY_IDEAS,
  countWords,
} from "../../src/lib/complice/weekly-recap.ts";
import { signUnsubscribe, verifyUnsubscribe, unsubscribeUrl } from "../../src/lib/email/unsubscribe.ts";

// Semaine du lundi 7 au dimanche 13 décembre 2026.
const WEEK = "2026-12-07";

test("dates : lundi de la semaine et passage de mois", () => {
  assert.equal(mondayOf("2026-12-13"), WEEK);
  assert.equal(mondayOf(WEEK), WEEK);
  assert.equal(addDays("2026-11-30", 6), "2026-12-06");
  assert.equal(addDays(WEEK, -7), "2026-11-30");
});

test("grille de la semaine et jours en commun", () => {
  const me = weekGrid(new Set(["2026-12-07", "2026-12-09", "2026-12-13", "2026-12-14"]), WEEK);
  const partner = weekGrid(new Set(["2026-12-07", "2026-12-08", "2026-12-13"]), WEEK);
  assert.deepEqual(me, [true, false, true, false, false, false, true]);
  assert.equal(countDays(me), 3);
  assert.equal(sharedDays(me, partner), 2);
});

test("série : semaines d'affilée avec au moins un jour écrit", () => {
  const written = new Set(["2026-12-08", "2026-12-01", "2026-11-23", "2026-11-09"]);
  assert.equal(streakWeeks(written, WEEK), 3);
  assert.equal(streakWeeks(new Set(["2026-12-01"]), WEEK), 0);
});

test("semaines sans écriture", () => {
  assert.equal(inactiveWeeks("2026-12-10", WEEK, "2026-01-01"), 0);
  assert.equal(inactiveWeeks("2026-12-06", WEEK, "2026-01-01"), 1);
  assert.equal(inactiveWeeks("2026-11-30", WEEK, "2026-01-01"), 1);
  assert.equal(inactiveWeeks("2026-10-12", WEEK, "2026-01-01"), 8);
  // Jamais écrit : on compte depuis l'arrivée, semaine d'arrivée comprise.
  assert.equal(inactiveWeeks(null, WEEK, "2026-12-09T18:00:00"), 1);
  assert.equal(inactiveWeeks(null, WEEK, "2026-11-25"), 3);
});

test("cadence : 1re semaine sans écriture, puis toutes les 4 semaines, 3 fois", () => {
  const sent = Array.from({ length: 16 }, (_, i) => i).filter(shouldSendRecap);
  assert.deepEqual(sent, [0, 1, 5, 9]);
});

test("idée de la semaine : stable dans la semaine, change la suivante", () => {
  assert.equal(ideaForWeek(WEEK), ideaForWeek("2026-12-13"));
  assert.notEqual(ideaForWeek(WEEK), ideaForWeek("2026-12-14"));
  const seen = new Set(Array.from({ length: WEEKLY_IDEAS.length }, (_, i) => ideaForWeek(addDays(WEEK, 7 * i))));
  assert.equal(seen.size, WEEKLY_IDEAS.length);
});

test("mots comptés", () => {
  assert.equal(countWords("  Une   belle\njournée "), 3);
  assert.equal(countWords("   "), 0);
});

test("désabonnement : signature vérifiée, falsification refusée", () => {
  const user = "3f2a1c9e-8b7d-4e6f-9a0b-1c2d3e4f5a6b";
  const other = "00000000-0000-4000-8000-000000000000";
  const sig = signUnsubscribe("complice-weekly", user, "secret");
  assert.ok(verifyUnsubscribe("complice-weekly", user, sig, "secret"));
  assert.ok(!verifyUnsubscribe("complice-weekly", other, sig, "secret"));
  assert.ok(!verifyUnsubscribe("complice-weekly", user, sig, "autre-secret"));
  assert.ok(!verifyUnsubscribe("autre-liste", user, sig, "secret"));
  assert.ok(!verifyUnsubscribe("complice-weekly", user, "", "secret"));
  const url = new URL(unsubscribeUrl("https://www.kaika.fr", "complice-weekly", user, "secret"));
  assert.equal(url.pathname, "/api/email/unsubscribe");
  assert.equal(url.searchParams.get("s"), sig);
});
