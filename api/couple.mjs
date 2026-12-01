// Vercel function: the couple picture at the end (dist/talk/couple.js). The page sends the visitor's
// photos (one to three, only after the visitor chose to) and {partner, age, pole, face}; the prompt is built
// here, so the address cannot be used with another prompt. The photos are passed on to OpenAI and not stored or
// logged here. OPENAI_API_KEY is set in the Vercel project, never in the repo.
import { randomBytes } from "node:crypto";
import { couplePrompt, PARTNERS, AGES, MAX_PHOTOS, FACES } from "../dist/talk/couple.js";

// Take-home copy (added 2026-11-30): the finished picture is kept in a private Supabase Storage bucket so that
// the visitor can scan a QR code and save the file. GET ?p=<id> answers with a short-lived download link.
// Only the made-up picture is kept, never the visitor's photos. ARTIFICIAL: one hour, then it is deleted.
const BUCKET = "couple-photos";
export const KEEP_MS = 60 * 60 * 1000;
const ID = /^([0-9a-z]{6,10})-([A-Za-z0-9_-]{16})$/;
function storage() {
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return null;
  return { base: `${SUPABASE_URL.replace(/\/$/, "")}/storage/v1`, headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}` } };
}
/** When the picture with this id was made, or null if the id is not one of ours. */
export function madeAt(id) {
  const match = ID.exec(String(id ?? ""));
  return match ? parseInt(match[1], 36) : null;
}
export const newId = (now = Date.now()) => `${now.toString(36)}-${randomBytes(12).toString("base64url")}`;
/** Deletes pictures older than KEEP_MS. Best effort. */
async function tidy(store, now = Date.now()) {
  const listed = await fetch(`${store.base}/object/list/${BUCKET}`, { method: "POST", headers: { ...store.headers, "Content-Type": "application/json" }, body: JSON.stringify({ prefix: "", limit: 200, sortBy: { column: "name", order: "asc" } }), signal: AbortSignal.timeout(4000) });
  if (!listed.ok) return;
  const old = (await listed.json()).map((o) => o.name).filter((name) => { const t = madeAt(name.replace(/\.jpg$/, "")); return t !== null && now - t > KEEP_MS; });
  if (old.length) await fetch(`${store.base}/object/${BUCKET}`, { method: "DELETE", headers: { ...store.headers, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: old }), signal: AbortSignal.timeout(4000) });
}
// ARTIFICIAL: how long to wait for the upload (it was 8 seconds, and the answer came later than that on two pictures in the morning of 2026-12-01)
const PUT_MS = 25000;
async function exists(store, id) {
  try { return (await fetch(`${store.base}/object/info/${BUCKET}/${id}.jpg`, { headers: store.headers, signal: AbortSignal.timeout(5000) })).ok; } catch { return false; }
}
/** Keeps the picture; resolves to its id, or null when it could not be kept (the page then shows no QR). */
async function keep(bytes) {
  const store = storage();
  if (!store) return null;
  const id = newId();
  const put = () => fetch(`${store.base}/object/${BUCKET}/${id}.jpg`, { method: "POST", headers: { ...store.headers, "Content-Type": "image/jpeg", "x-upsert": "false" }, body: bytes, signal: AbortSignal.timeout(PUT_MS) });
  const began = Date.now();
  try {
    let reply = await put();
    if (!reply.ok && /bucket not found/i.test(await reply.clone().text())) {
      await fetch(`${store.base}/bucket`, { method: "POST", headers: { ...store.headers, "Content-Type": "application/json" }, body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }), signal: AbortSignal.timeout(4000) });
      reply = await put();
    }
    if (!reply.ok) { console.error(`keeping the picture failed: ${reply.status} ${(await reply.text()).slice(0, 200)}`); return null; }
    console.log(`kept the picture in ${Date.now() - began} ms`);
    await tidy(store).catch(() => {});
    return id;
  } catch (error) {
    // an upload that ran out of time may still have gone through (it did, twice, on 2026-12-01): look for the file
    if (await exists(store, id)) { console.log(`kept the picture, but the answer was slow: ${error}`); return id; }
    console.error(`keeping the picture failed: ${error}`);
    return null;
  }
}
const page = (res, status, text) => res.status(status).setHeader("Content-Type", "text/html; charset=utf-8").send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>인연 사진</title><body style="font:600 20px/1.6 system-ui,sans-serif;padding:32px;text-align:center;background:#f6f1e6;color:#1f3b30"><p>${text}</p></body>`);
/** Daily sweep (vercel.json crons): deletes pictures older than KEEP_MS even when no one is making or scanning any. Safe to call by anyone: it only removes what has expired. */
async function sweep(res) {
  const store = storage();
  if (store) await tidy(store).catch(() => {});
  return res.status(204).end();
}
/** The QR code leads here: a fresh signed link that downloads the file. */
async function download(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const id = String(req.query?.p ?? new URL(req.url, "http://x").searchParams.get("p") ?? "");
  const t = madeAt(id);
  if (t === null) return page(res, 404, "사진을 찾을 수 없어요.");
  if (Date.now() - t > KEEP_MS) return page(res, 410, "사진은 1시간이 지나 지워졌어요.");
  const store = storage();
  if (!store) return page(res, 500, "지금은 사진을 받을 수 없어요.");
  await tidy(store).catch(() => {}); // expired pictures go whenever anyone scans
  const signed = await fetch(`${store.base}/object/sign/${BUCKET}/${id}.jpg`, { method: "POST", headers: { ...store.headers, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 300 }), signal: AbortSignal.timeout(5000) }).catch(() => null);
  const url = signed?.ok ? (await signed.json())?.signedURL : null;
  if (!url) return page(res, 404, "사진을 찾을 수 없어요. 이미 지워졌을 수 있어요.");
  res.setHeader("Location", `${store.base}${url}${url.includes("?") ? "&" : "?"}download=${encodeURIComponent("인연사진.jpg")}`);
  return res.status(302).end();
}

const ALLOWED_ORIGINS = ["https://taegyu831.github.io", "http://127.0.0.1:8001", "http://localhost:8001"];
const MODELS = (process.env.IMAGE_MODEL || "gpt-image-2,gpt-image-1.5,gpt-image-1").split(",").filter(Boolean);
const SIZE = process.env.COUPLE_SIZE || "1024x1536";
const QUALITY = process.env.COUPLE_QUALITY || "medium";
const MAX_PHOTO_CHARS = 1_400_000; // per picture (three stay under the 4.5 MB body limit); the page sends 800x1000 JPEGs, far below this
const POLES = ["drive+", "drive-", "social+", "social-", "feel+", "feel-", "steady+", "steady-"];

// Per server instance only, so the OpenAI monthly limit is still the real cap.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;
const seen = new Map();
function tooMany(ip, now = Date.now()) {
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  seen.set(ip, recent);
  if (seen.size > 500) for (const [key, times] of seen) if (!times.some((t) => now - t < WINDOW_MS)) seen.delete(key);
  return recent.length > MAX_PER_WINDOW;
}

function jpegBytes(photo) {
  if (typeof photo !== "string" || photo.length > MAX_PHOTO_CHARS) return null;
  const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(photo);
  if (!match) return null;
  const bytes = Buffer.from(match[1], "base64");
  return bytes.length >= 1000 && bytes[0] === 0xff && bytes[1] === 0xd8 ? bytes : null;
}

/** Checks what the page sent; returns {images, spec} or null. The front picture comes first. */
export function cleanRequest(body) {
  // a tab opened before 2026-11-28 17:50 still sends one `photo`
  const photos = body?.photos ?? (typeof body?.photo === "string" ? [body.photo] : undefined);
  const spec = body?.spec;
  if (!Array.isArray(photos) || photos.length < 1 || photos.length > MAX_PHOTOS || !spec || typeof spec !== "object") return null;
  const images = photos.map(jpegBytes);
  if (images.includes(null)) return null;
  const pole = spec.pole ?? null;
  if (!PARTNERS.includes(spec.partner) || !AGES.includes(Number(spec.age)) || (pole !== null && !POLES.includes(pole))) return null;
  const face = spec.face ?? null;
  if (face !== null && !Object.hasOwn(FACES, face)) return null;
  return { images, spec: { partner: spec.partner, age: Number(spec.age), pole, face } };
}

export default async function handler(req, res) {
  const origin = req.headers.origin || "";
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method === "GET") return req.query?.tidy ? sweep(res) : download(req, res);
  if (req.method !== "POST" || !ALLOWED_ORIGINS.includes(origin)) return res.status(403).json({ error: "not allowed" });

  const request = cleanRequest(req.body);
  if (!request) {
    // sizes and field names only, never the content
    const sent = [req.body?.photos ?? req.body?.photo].flat().map((p) => (typeof p === "string" ? `${p.slice(0, 23)} ${p.length}` : typeof p));
    console.warn(`refused: fields ${Object.keys(req.body ?? {})} photos ${JSON.stringify(sent)} spec ${JSON.stringify(req.body?.spec)}`.slice(0, 600));
    return res.status(400).json({ error: "send {photos: [jpeg data URL, ...], spec: {partner, age, pole, face}}" });
  }
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return res.status(429).json({ error: "too many requests" });
  if (!process.env.OPENAI_API_KEY) return res.status(500).json({ error: "server has no key" });

  const prompt = couplePrompt({ ...request.spec, shots: request.images.length });
  for (const model of MODELS) {
    const form = new FormData();
    form.set("model", model);
    form.set("prompt", prompt);
    const field = request.images.length > 1 ? "image[]" : "image";
    request.images.forEach((bytes, i) => form.append(field, new Blob([bytes], { type: "image/jpeg" }), `face-${i + 1}.jpg`));
    form.set("size", SIZE);
    form.set("quality", QUALITY);
    form.set("n", "1");
    form.set("output_format", "jpeg");
    form.set("output_compression", "85");
    if (model.startsWith("gpt-image-1")) form.set("input_fidelity", "high"); // later models always keep it high
    const reply = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: form });
    if (!reply.ok) {
      const detail = await reply.text();
      console.error(`OpenAI ${reply.status} (${model}): ${detail.slice(0, 300)}`);
      // This account cannot use that model: try the next one.
      if ([400, 403, 404].includes(reply.status) && detail.includes("model")) continue;
      return res.status(502).json({ error: `OpenAI answered ${reply.status}` });
    }
    const image = (await reply.json())?.data?.[0]?.b64_json;
    if (image) {
      const id = await keep(Buffer.from(image, "base64"));
      const host = String(req.headers["x-forwarded-host"] || req.headers.host || "");
      const take = id && host ? `https://${host}/api/couple?p=${id}` : null;
      return res.status(200).json({ image: `data:image/jpeg;base64,${image}`, take });
    }
    return res.status(502).json({ error: "no image" });
  }
  return res.status(502).json({ error: "no usable image model" });
}
