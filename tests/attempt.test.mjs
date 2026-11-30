import test from "node:test";
import assert from "node:assert/strict";
import handler, { cleanLog } from "../api/attempt.mjs";
import { attemptTally } from "../dist/capture.js";

const tally = () => {
  const t = attemptTally();
  t.frame("none"); t.face({ pitch: -10, fill: 0.3 }); t.frame("far"); t.face({ pitch: -6, fill: 0.34 }); t.frame(null);
  t.set.stage = "front";
  return { ...t.summary("left", 21.26), screen: "pc", appVersion: "x" };
};

test("an attempt is counted and passes the server as it is", () => {
  const log = tally();
  assert.deepEqual(log.reasons, { none: 1, far: 1 });
  assert.equal(log.pitch, -8);
  const row = cleanLog(log);
  assert.equal(row.outcome, "left");
  assert.deepEqual([row.data.frames, row.data.found, row.data.seconds, row.data.stage], [3, 2, 21.3, "front"]);
});

test("nothing but the known numbers and codes is kept", () => {
  const row = cleanLog({ ...tally(), name: "kim", photo: "data:", gender: "male", error: "Not Allowed <x>", reasons: { far: 1, "a b": 2, near: "x" } });
  assert.ok(!("name" in row.data) && !("photo" in row.data) && !("gender" in row.data) && !("error" in row.data));
  assert.deepEqual(row.data.reasons, { far: 1 });
  assert.equal(cleanLog({ screen: "pc", outcome: "maybe" }), null);
});

test("only the exhibition pages may add a log, and only known columns are sent", async () => {
  const call = async (origin, body) => { const r = {}; const res = { setHeader() {}, status(c) { r.status = c; return res; }, json() { return res; }, end() { return res; } }; await handler({ method: "POST", headers: { origin }, body }, res); return r.status; };
  assert.equal(await call("https://evil.example", { log: tally() }), 403);
  process.env.SUPABASE_URL = "https://db.example/"; process.env.SUPABASE_SERVICE_KEY = "k";
  const sent = []; const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => { sent.push({ url, init }); return { ok: true }; };
  assert.equal(await call("https://taegyu831.github.io", { log: tally() }), 204);
  globalThis.fetch = real;
  assert.equal(sent[0].url, "https://db.example/rest/v1/capture_logs");
  assert.deepEqual(Object.keys(JSON.parse(sent[0].init.body)).sort(), ["app_version", "data", "outcome", "screen"]);
});
