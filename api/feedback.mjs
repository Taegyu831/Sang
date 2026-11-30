// Vercel function: stores the answers of the short survey (see dist/poll.js) in the Supabase table
// "feedback" (tools/feedback.sql). Only the listed codes are kept: no words, name, picture, age,
// gender or address. The page can only add rows.
const ALLOWED_ORIGINS = ["https://taegyu831.github.io", "http://127.0.0.1:8001", "http://localhost:8001"];
const SCREENS = ["pc", "m"];
export const ANSWERS = { feel: ["bad", "ok", "fun"], good: ["capture", "reading", "character", "card"], worst: ["capture", "reading", "text", "slow", "none"] };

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

/** Checks the answers from the page; returns a row or null. */
export function cleanFeedback(feedback) {
  if (!feedback || typeof feedback !== "object" || !SCREENS.includes(feedback.screen)) return null;
  const row = { screen: feedback.screen, app_version: String(feedback.appVersion ?? "").slice(0, 20) };
  let answered = 0;
  for (const [id, codes] of Object.entries(ANSWERS)) {
    row[id] = codes.includes(feedback[id]) ? feedback[id] : null;
    if (row[id]) answered += 1;
  }
  return answered ? row : null;
}

export default async function handler(req, res) {
  const origin = req.headers.origin || "";
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST" || !ALLOWED_ORIGINS.includes(origin)) return res.status(403).json({ error: "not allowed" });

  const row = cleanFeedback(req.body?.feedback);
  if (!row) return res.status(400).json({ error: "send {feedback: {screen, feel, good, worst}}" });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return res.status(429).json({ error: "too many requests" });
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return res.status(500).json({ error: "server has no database" });

  const reply = await fetch(`${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/feedback`, {
    method: "POST",
    headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(row),
  });
  if (!reply.ok) return res.status(502).json({ error: `database answered ${reply.status}` });
  return res.status(204).end();
}
