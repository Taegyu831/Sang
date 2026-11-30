// Vercel function: stores how one capture attempt went (see dist/attempt-log.js) in the Supabase
// table "capture_logs" (tools/capture_logs.sql). Numbers and short codes only: no picture, name,
// gender, age or address. The page can only add rows.
const ALLOWED_ORIGINS = ["https://taegyu831.github.io", "http://127.0.0.1:8001", "http://localhost:8001"];
const OUTCOMES = ["done", "left", "error"];
const SCREENS = ["pc", "m"];
const NUMBERS = ["seconds", "frames", "found", "used", "tier", "progress", "straight", "fill", "pitch", "yaw", "roll", "light", "width", "height", "crop"];
const WORD = /^[A-Za-z][A-Za-z-]{0,30}$/;

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 60;
const seen = new Map();
function tooMany(ip, now = Date.now()) {
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  seen.set(ip, recent);
  if (seen.size > 500) for (const [key, times] of seen) if (!times.some((t) => now - t < WINDOW_MS)) seen.delete(key);
  return recent.length > MAX_PER_WINDOW;
}
const number = (v) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 10000000;

/** Checks the log from the page and keeps only the known fields; returns a row or null. */
export function cleanLog(log) {
  if (!log || typeof log !== "object" || !SCREENS.includes(log.screen) || !OUTCOMES.includes(log.outcome)) return null;
  const data = {};
  for (const key of NUMBERS) if (number(log[key])) data[key] = log[key];
  for (const key of ["stage", "error"]) if (typeof log[key] === "string" && WORD.test(log[key])) data[key] = log[key];
  const reasons = Object.entries(log.reasons && typeof log.reasons === "object" ? log.reasons : {});
  data.reasons = Object.fromEntries(reasons.slice(0, 30).filter(([k, v]) => WORD.test(k) && number(v)));
  return { screen: log.screen, outcome: log.outcome, data, app_version: String(log.appVersion ?? "").slice(0, 20) };
}

export default async function handler(req, res) {
  const origin = req.headers.origin || "";
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST" || !ALLOWED_ORIGINS.includes(origin)) return res.status(403).json({ error: "not allowed" });

  const row = cleanLog(req.body?.log);
  if (!row) return res.status(400).json({ error: "send {log: {screen, outcome, ...}}" });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return res.status(429).json({ error: "too many requests" });
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return res.status(500).json({ error: "server has no database" });

  const reply = await fetch(`${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/capture_logs`, {
    method: "POST",
    headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(row),
  });
  if (!reply.ok) return res.status(502).json({ error: `database answered ${reply.status}` });
  return res.status(204).end();
}
