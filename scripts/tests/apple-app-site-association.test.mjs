import { test } from "node:test";
import assert from "node:assert/strict";

import { GET } from "../../src/app/.well-known/apple-app-site-association/route.ts";

// Liens universels iOS : Apple lit ce fichier en JSON, sans redirection.
// Sans identifiant d'équipe, mieux vaut un 404 net qu'un fichier faux.

test("sans identifiant d'équipe : 404", async () => {
  delete process.env.KAIKA_IOS_APP_ID_PREFIX;
  assert.equal(GET().status, 404);
});

test("identifiant invalide : 404", async () => {
  process.env.KAIKA_IOS_APP_ID_PREFIX = "pas-un-id";
  assert.equal(GET().status, 404);
});

test("avec l'identifiant d'équipe : JSON pour la coédition et les profils", async () => {
  process.env.KAIKA_IOS_APP_ID_PREFIX = "ABCDE12345";
  const res = GET();
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") ?? "", /application\/json/);
  const body = await res.json();
  const [detail] = body.applinks.details;
  assert.deepEqual(detail.appIDs, ["ABCDE12345.io.kaika.app"]);
  assert.deepEqual(detail.components, [
    { "/": "/u/*" },
    { "/": "/coedition/join/*" },
  ]);
});
