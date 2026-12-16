// Vérifie l'anonymat du SOS côté site (src/lib/sos/types.ts, src/lib/stores/sos.ts,
// src/components/sos/). Après la migration 20261217110000_sos_anonymity_lockdown,
// lire owner_id ou listener_id dans sos_rooms / sos_messages renvoie 42501.
// Lancer : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  SOS_MESSAGE_COLUMNS,
  SOS_ROOM_COLUMNS,
  iAmRequester,
  inheritRole,
  parseRole,
  roomWasOpened,
  toSOSMessage,
  toSOSRoom,
} from "../../src/lib/sos/types.ts";

const ROOT = new URL("../../", import.meta.url).pathname;

const columns = (list) => list.split(",").map((c) => c.trim());

// Droits accordés à `authenticated` par 20261217110000_sos_anonymity_lockdown.sql.
const GRANTED_ROOM_COLUMNS = ["id", "intent", "status", "created_at", "opened_at", "closed_at"];
const GRANTED_MESSAGE_COLUMNS = ["id", "room_id", "content", "created_at", "author_role"];

const roomRow = {
  id: "room-1",
  intent: "calm",
  status: "active",
  created_at: "2026-12-16T10:00:00Z",
  opened_at: "2026-12-16T10:02:00Z",
  closed_at: null,
};

test("colonnes lues : seulement celles que le verrouillage laisse lisibles", () => {
  for (const c of columns(SOS_ROOM_COLUMNS)) assert.ok(GRANTED_ROOM_COLUMNS.includes(c), c);
  for (const c of columns(SOS_MESSAGE_COLUMNS)) assert.ok(GRANTED_MESSAGE_COLUMNS.includes(c), c);
  assert.ok(columns(SOS_MESSAGE_COLUMNS).includes("author_role"));
});

test("parseRole : deux rôles, rien d'autre", () => {
  assert.equal(parseRole("requester"), "requester");
  assert.equal(parseRole("listener"), "listener");
  assert.equal(parseRole("owner"), null);
  assert.equal(parseRole(null), null);
});

test("toSOSRoom : lit my_role, ne garde aucun identifiant de personne", () => {
  const room = toSOSRoom({ ...roomRow, my_role: "listener", owner_id: "u-1", listener_id: "u-2" });
  assert.deepEqual(room, { ...roomRow, my_role: "listener" });
  assert.equal("owner_id" in room, false);
  assert.equal("listener_id" in room, false);
});

test("toSOSRoom : rôle par défaut (insertion), valeurs inconnues, ligne illisible", () => {
  assert.equal(toSOSRoom({ ...roomRow, status: "waiting", opened_at: null }, "requester").my_role, "requester");
  // sos_waiting_requests rend my_role null : l'écoutant n'a pas encore de rôle.
  assert.equal(toSOSRoom({ ...roomRow, my_role: null }).my_role, null);
  const odd = toSOSRoom({ ...roomRow, intent: "autre", status: "bizarre" });
  assert.equal(odd.intent, null);
  assert.equal(odd.status, "waiting");
  assert.equal(toSOSRoom(null), null);
  assert.equal(toSOSRoom({ status: "active" }), null);
});

test("inheritRole : une mise à jour du temps réel garde le rôle connu", () => {
  const known = toSOSRoom({ ...roomRow, status: "waiting", my_role: "requester" });
  const realtime = toSOSRoom({ ...roomRow, status: "closed", closed_at: "2026-12-16T10:30:00Z" });
  assert.equal(realtime.my_role, null);
  const merged = inheritRole(realtime, known);
  assert.equal(merged.my_role, "requester");
  assert.equal(merged.status, "closed");
  // Autre salon : rien n'est hérité.
  assert.equal(inheritRole(realtime, { ...known, id: "room-2" }).my_role, null);
  assert.equal(inheritRole(realtime, null).my_role, null);
  // Un rôle déjà présent n'est pas remplacé.
  const own = toSOSRoom({ ...roomRow, my_role: "listener" });
  assert.equal(inheritRole(own, known).my_role, "listener");
});

test("toSOSMessage : is_mine du serveur (sos_room_messages)", () => {
  const row = { id: "m1", room_id: "room-1", content: "Bonjour", created_at: roomRow.created_at, author_role: "listener" };
  assert.equal(toSOSMessage({ ...row, is_mine: true }, "requester").is_mine, true);
  assert.equal(toSOSMessage({ ...row, is_mine: false }, "listener").is_mine, false);
});

test("toSOSMessage : temps réel, is_mine déduit de author_role et my_role", () => {
  const row = { id: "m1", room_id: "room-1", content: "Bonjour", created_at: roomRow.created_at, owner_id: "u-9" };
  assert.equal(toSOSMessage({ ...row, author_role: "requester" }, "requester").is_mine, true);
  assert.equal(toSOSMessage({ ...row, author_role: "listener" }, "requester").is_mine, false);
  // Rôle inconnu : jamais « à moi » par défaut.
  assert.equal(toSOSMessage({ ...row, author_role: "listener" }, null).is_mine, false);
  const message = toSOSMessage({ ...row, author_role: "listener" }, "listener");
  assert.equal("owner_id" in message, false);
  // Sans author_role lisible, le message est écarté.
  assert.equal(toSOSMessage(row, "requester"), null);
  assert.equal(toSOSMessage({ ...row, author_role: "admin" }, "requester"), null);
});

test("iAmRequester / roomWasOpened : textes et notation de l'écran de fin", () => {
  assert.equal(iAmRequester({ my_role: "requester" }), true);
  assert.equal(iAmRequester({ my_role: "listener" }), false);
  assert.equal(iAmRequester({ my_role: null }), false);
  // Demande annulée avant toute prise en charge : personne à noter ni à signaler.
  assert.equal(roomWasOpened({ opened_at: null }), false);
  assert.equal(roomWasOpened({ opened_at: roomRow.opened_at }), true);
});

// --- Garde-fou sur le code : aucun accès SOS à owner_id / listener_id -------

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

/** Retire les commentaires, qui peuvent nommer ces colonnes pour l'expliquer. */
function code(path) {
  return readFileSync(path, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

const sources = walk(join(ROOT, "src")).filter((p) => /\.(ts|tsx)$/.test(p));
const sosFiles = sources.filter((p) => {
  const text = code(p);
  return /["'`]sos_(rooms|messages)["'`]/.test(text) || p.includes("/components/sos/") || p.endsWith("/lib/sos/types.ts");
});

test("garde-fou : les fichiers SOS existent et sont bien trouvés", () => {
  const rel = sosFiles.map((p) => p.slice(ROOT.length));
  assert.ok(rel.includes("src/lib/stores/sos.ts"), rel.join(", "));
  assert.ok(rel.includes("src/components/sos/SOSChat.tsx"));
  assert.ok(rel.includes("src/components/sos/SOSEndedScreen.tsx"));
});

test("garde-fou : aucun fichier SOS ne lit ni n'envoie owner_id ou listener_id", () => {
  for (const path of sosFiles) {
    const text = code(path);
    assert.doesNotMatch(text, /owner_id|listener_id/, path.slice(ROOT.length));
  }
});

test("garde-fou : salons et messages se lisent par les fonctions anonymes", () => {
  const store = code(join(ROOT, "src/lib/stores/sos.ts"));
  for (const fn of ["sos_my_room", "sos_waiting_requests", "sos_room_messages"]) {
    assert.match(store, new RegExp(`rpc\\("${fn}"`), fn);
  }
  // Plus de lecture directe d'une liste de salons ou de messages.
  assert.doesNotMatch(store, /from\("sos_(rooms|messages)"\)\s*\.select/);
  // Pas de select("*") qui ramènerait les colonnes interdites.
  assert.doesNotMatch(store, /select\(\s*["'`]\*/);
});
