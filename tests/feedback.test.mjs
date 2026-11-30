import test from "node:test";
import assert from "node:assert/strict";
import handler, { cleanFeedback, ANSWERS } from "../api/feedback.mjs";
import { QUESTIONS } from "../dist/poll.js";

test("the page offers exactly the answers the server keeps", () => {
  assert.deepEqual(Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options.map(([code]) => code)])), ANSWERS);
});

test("only listed codes are kept, and an empty survey is refused", () => {
  const row = cleanFeedback({ screen: "m", feel: "fun", good: "<x>", name: "kim", appVersion: "x" });
  assert.deepEqual(row, { screen: "m", app_version: "x", feel: "fun", good: null, worst: null });
  assert.equal(cleanFeedback({ screen: "m" }), null);
  assert.equal(cleanFeedback({ screen: "tv", feel: "fun" }), null);
});

test("only the exhibition pages may add answers", async () => {
  const call = async (origin, body) => { const r = {}; const res = { setHeader() {}, status(c) { r.status = c; return res; }, json() { return res; }, end() { return res; } }; await handler({ method: "POST", headers: { origin }, body }, res); return r.status; };
  const feedback = { screen: "pc", feel: "ok" };
  assert.equal(await call("https://evil.example", { feedback }), 403);
  process.env.SUPABASE_URL = "https://db.example/"; process.env.SUPABASE_SERVICE_KEY = "k";
  const sent = []; const real = globalThis.fetch;
  globalThis.fetch = async (url) => { sent.push(url); return { ok: true }; };
  assert.equal(await call("https://taegyu831.github.io", { feedback }), 204);
  globalThis.fetch = real;
  assert.deepEqual(sent, ["https://db.example/rest/v1/feedback"]);
});
