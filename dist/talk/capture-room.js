// The guided capture (front, a slight turn to each side, a smile), driven from the
// character's screen. The measuring, the limits and the record are the same as in the earlier page
// (app-v3.js), so that visitor numbers from both can be used together.
import { getPoints, computeFrontFeatures, vertical } from "../features.js";
import { estimatePose, frontalizePoints } from "../pose.js";
import { applyPoseResidual, POSE_RESIDUAL, RESIDUAL_VERSION } from "../residual.js";
import { CALIBRATION } from "../calibration.js";
import { StableCapture, PoseCompare, COMPARE_STEPS, compareDeltas, relaxer, tierOptions, troubleVoice, attemptTally, centreSquare, fromSquare, easedFace, RELAX } from "../capture.js";
import { openCameraStream } from "../camera.js";
import { h, cropFace } from "./kit.js";

const VENDOR = new URL("../vendor/mediapipe/", import.meta.url).href;
// The same limits as app-v3.js captureOptions(); ?strict=0 gives the loose ones back. Either way a
// capture that does not come along loosens further by itself (capture.js RELAX).
const STRICT = { maxPitch: 8, maxPitchDown: 20, maxRoll: 15, maxCenterOffset: 0.12, minFaceFill: 0.36, maxFaceFill: 0.55, limits: { smile: 0.2, jawOpen: 0.08, blink: 0.4, frown: 0.25 } };
const limits = () => (new URLSearchParams(location.search).get("strict") === "0" ? {} : STRICT);
const HARD_LIMIT_MS = 40000; // ARTIFICIAL: after this long the capture finishes with what it has
const MIN_AT_LIMIT = 15; // ARTIFICIAL: ... if at least this many frames were usable
// ARTIFICIAL: how straight the picture shown and the baseline face have to be. The pitch follows
// the limit in force (before, 12 degrees: a looser capture could fill its ring and never end).
const STRAIGHT_YAW = 8; const LAST_STRAIGHT_YAW = 16;
const DARK = 60; // ARTIFICIAL: mean brightness (0..255) under which a face not found is called dark
const HOLD_AFTER_MS = 3000; // ARTIFICIAL: this long at the last step before "그대로 계세요"
const SIDE_YAW = 16; // ARTIFICIAL: the head angle (degrees) preferred for the side pictures
// The posed shots asked for after the front picture. The clenched jaw was left out on 2026-11-30:
// visitors were puzzled by it, and no sentence on this screen read it (classic.html still asks).
const POSES = COMPARE_STEPS.filter((step) => step.id !== "clench");

/** What the character says at each step: [pose, words, step number]. */
export const ASKS = {
  front: ["focus", "저를 똑바로 봐 주세요. 편한 표정이면 돼요.", 0],
  left: ["left", "좋아요. 고개를 살짝 이쪽으로 돌려 보세요.", 1],
  right: ["right", "이번엔 반대쪽이에요. 이쪽으로 살짝.", 2],
  done: ["focus", "음, 보여요. 다시 정면으로 돌아와 주세요.", 2],
  smile: ["smile", "마지막이에요. 활짝 웃어 보세요!", 3],
};
// The app's capture guidance (capture.js GUIDANCE), in the character's own voice.
export const TROUBLE = {
  none: "얼굴을 아직 못 알아봤어요. 앞머리나 안경을 살짝 치우고 정면을 봐 주세요.",
  dark: "얼굴이 어둡게 보여요. 밝은 쪽을 봐 주세요.",
  "move-left": "화살표 방향으로 조금만 옮겨 주세요.",
  "move-right": "화살표 방향으로 조금만 옮겨 주세요.",
  hold: "좋아요, 그대로 잠깐만 계세요.",
  far: "조금만 더 가까이 와 주실래요?",
  near: "어이쿠, 가까워요. 조금만 뒤로 가 주세요.",
  "off-center": "얼굴이 화면 한가운데 오게 앉아 주세요.",
  yaw: "너무 많이 돌렸어요. 조금만 돌아와 주세요.",
  "pitch-up": "턱을 살짝 당겨 주세요.",
  "pitch-down": "고개를 살짝 들어 주세요.",
  roll: "고개를 조금만 바로 세워 주세요.",
  smile: "웃는 건 이따가요. 지금은 편한 무표정으로 부탁해요.",
  "mouth-open": "입은 편하게 다물어 주세요.",
  frown: "미간에 힘 빼고, 편안하게요.",
  blink: "눈을 편하게 떠 주세요.",
};
// The same instructions in a few words, shown on the camera picture itself: someone who watches
// only the camera must not miss them. The picture is mirrored, so "left" is the left of the screen.
const CUES = { front: "정면 보기", left: "왼쪽으로 살짝", right: "오른쪽으로 살짝", done: "다시 정면으로", smile: "활짝 웃기!" };
const TROUBLE_CUES = {
  none: "정면 보여 주기", dark: "밝은 쪽 보기", "move-left": "← 조금 옮기기", "move-right": "조금 옮기기 →", hold: "그대로", far: "조금 더 가까이", near: "조금만 뒤로", "off-center": "화면 가운데로",
  yaw: "조금만 돌아오기", "pitch-up": "턱 살짝 당기기", "pitch-down": "고개 살짝 들기", roll: "고개 바로 세우기",
  smile: "지금은 무표정", "mouth-open": "입 다물기", frown: "미간 힘 빼기", blink: "눈을 편하게 뜨기",
};
const CHEVRONS = '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="under" d="M8 8 L20 20 L8 32 M22 8 L34 20 L22 32"/><path d="M8 8 L20 20 L8 32 M22 8 L34 20 L22 32"/></svg>';
/** The head-turn cue: the path of the nose tip as the head turns about its upright axis, seen from the front and a
 *  little from above, which is a flat ellipse round the head. Only the first ARC degrees of it are drawn, from the
 *  front toward the side to turn to. The line is cut into short pieces that grow thicker toward its end; the pieces
 *  appear one after another from the start, and then fade one after another from the start again, so the line
 *  seems to be drawn and then to be rubbed out from where it began. The right-hand cue is the same drawing
 *  mirrored by the stylesheet. */
const ORBIT = { cx: 50, cy: 54, rx: 24, ry: 8, from: 90, arc: 120, pieces: 36, thin: 0.5, thick: 2.7 }; // ARTIFICIAL: the size, the 120 degrees and the widths
function orbit() {
  const { cx, cy, rx, ry, from, arc, pieces, thin, thick } = ORBIT;
  const at = (k) => { const a = ((from + (arc * k) / pieces) * Math.PI) / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)].map((v) => v.toFixed(2)); };
  const lines = (cls, extra) => Array.from({ length: pieces }, (_, k) => {
    const [x1, y1] = at(k); const [x2, y2] = at(k + 1);
    return `<path class="${cls}" style="--i:${k}" stroke-width="${(thin + ((thick - thin) * k) / (pieces - 1) + extra).toFixed(2)}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
  }).join("");
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${lines("under", 1.8)}${lines("line", 0)}</svg>`;
}
/** The words and arrows over the camera picture: ask(step), warn(trouble code), clear(). The
 *  arrows are placed and turned by the stylesheet, from data-cue. */
export function createCue() {
  const word = h("p", "cue-word");
  const arrows = ["a", "b"].map((side) => { const node = h("i", `cue-arrow ${side}`); node.innerHTML = CHEVRONS; return node; });
  const arcs = ["a", "b"].map((side) => { const node = h("i", `cue-arc ${side}`); node.innerHTML = orbit(); return node; });
  const node = h("div", "cue", word, ...arrows, ...arcs);
  const set = (kind, text) => { node.dataset.cue = kind; word.textContent = text; };
  set("off", "");
  return { node, ask: (id) => set(id, CUES[id] ?? ""), warn: (code) => set("trouble", TROUBLE_CUES[code] ?? ""), clear: () => set("off", "") };
}
let landmarker = null;
let files = null;
let mod = null;
let stream = null;

export function stopCamera() { stream?.getTracks().forEach((t) => t.stop()); stream = null; }

async function model(delegate) {
  mod ??= await import(`${VENDOR}vision_bundle.mjs`);
  files ??= await mod.FilesetResolver.forVisionTasks(`${VENDOR}wasm`);
  return mod.FaceLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: `${VENDOR}face_landmarker.task`, delegate }, runningMode: "VIDEO", numFaces: 1,
    // the official defaults (0.6 before 2026-11-30): fewer faces missed
    minFaceDetectionConfidence: 0.5, minFacePresenceConfidence: 0.5, minTrackingConfidence: 0.5, outputFaceBlendshapes: true,
  });
}
let loading = null;
let onCpu = false;
/** Loads the measuring model once, ahead of the first visitor; the CPU takes over without a usable GPU. */
export function prepare() {
  loading ??= model("GPU").catch(() => { onCpu = true; return model("CPU"); }).then((m) => { landmarker = m; }).catch((error) => { loading = null; throw error; });
  return loading;
}

/** Where the camera lets its zoom be set, the widest view. */
async function zoomOut(opened) {
  const [track] = opened.getVideoTracks();
  const min = track?.getCapabilities?.().zoom?.min;
  if (Number.isFinite(min)) await track.applyConstraints({ advanced: [{ zoom: min }] }).catch(() => {});
}

/**
 * Runs the whole capture. on.stage(id) when a new thing is asked for ("front", "left", "right",
 * "done", "smile"), on.trouble(code | null) while the picture cannot be used,
 * on.progress(0..1). Returns the face to show with its values and `sides` (one picture from each
 * head turn, for the couple picture), or null when the scene ended. on.report(summary), if given,
 * is told how the attempt went, however it ended.
 */
export async function captureFace(video, alive, on, options = {}) {
  const tally = attemptTally(); const began = performance.now();
  let outcome = "left";
  try {
    const face = await run(video, alive, on, options, tally);
    if (face) outcome = "done";
    return face;
  } catch (error) {
    outcome = "error"; tally.set.error = String(error?.name ?? "Error").replace(/[^A-Za-z]/g, "") || "Error";
    throw error;
  } finally {
    on.report?.(tally.summary(outcome, (performance.now() - began) / 1000));
  }
}

async function run(video, alive, on, { limits: own, camera, widest = false }, tally) {
  stopCamera();
  const opened = await openCameraStream(camera ?? { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" });
  if (widest) await zoomOut(opened);
  if (!alive()) { opened.getTracks().forEach((t) => t.stop()); return null; }
  stream = opened;
  video.srcObject = stream;
  await video.play();
  await prepare();
  const capture = new StableCapture(own ?? limits());
  const canvas = document.createElement("canvas");
  let compare = null; let compareIndex = 0; const compared = {}; let base = null;
  let best = null; let asked = null; let began = null;
  // a page that gives its own limits (the phone) keeps them and its own ending; only the eyes and
  // the expression are eased there too, as late as on the desk
  const relax = own ? null : relaxer(); let tier = 0;
  const turned = {}; // the best picture of each head turn
  const square = document.createElement("canvas"); const squared = square.getContext("2d");
  /** Looks for the face: on the wide screen in the middle square (the phone: the whole picture). */
  const detect = (t) => {
    const crop = own ? null : centreSquare(video.videoWidth, video.videoHeight);
    if (!crop) return landmarker.detectForVideo(video, t);
    if (square.width !== crop.side) square.width = square.height = crop.side;
    squared.drawImage(video, crop.x, crop.y, crop.side, crop.side, 0, 0, crop.side, crop.side);
    tally.set.crop = 1;
    const seen = landmarker.detectForVideo(square, t);
    return { ...seen, faceLandmarks: (seen.faceLandmarks ?? []).map((points) => fromSquare(points, crop, video.videoWidth, video.videoHeight)) };
  };
  const picture = () => {
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    return canvas;
  };
  let askedAt = 0;
  const ask = (id) => { if (asked !== id) { asked = id; tally.set.stage = id; askedAt = performance.now(); on.stage(id); } };
  const voice = troubleVoice();
  const tell = (t, code) => on.trouble(voice(t, code));
  const small = Object.assign(document.createElement("canvas"), { width: 32, height: 18 });
  const eye = small.getContext("2d", { willReadFrequently: true });
  let light = 255; let lookedAt = -1000;
  /** The mean brightness of the picture, looked at twice a second. */
  const brightness = (t) => {
    if (t - lookedAt < 500) return light;
    lookedAt = t;
    eye.drawImage(video, 0, 0, 32, 18);
    const d = eye.getImageData(0, 0, 32, 18).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    return (light = sum / (d.length / 4));
  };

  while (alive()) {
    await new Promise((r) => requestAnimationFrame(r));
    if (!alive()) break;
    if (!video.videoWidth) continue;
    const t = performance.now();
    let result;
    try { result = detect(t); } catch (error) {
      if (onCpu) throw error;
      console.warn("measuring failed, switching to the CPU", error);
      landmarker = await model("CPU"); onCpu = true; continue;
    }
    const found = result.faceLandmarks?.[0];
    tally.note({ light: brightness(t) });
    Object.assign(tally.set, { width: video.videoWidth, height: video.videoHeight });
    if (!found) { const why = brightness(t) < DARK ? "dark" : "none"; tally.frame(why); tell(t, why); continue; }
    const blend = Object.fromEntries((result.faceBlendshapes?.[0]?.categories ?? []).map((c) => [c.categoryName, c.score]));
    const raw = getPoints(found, video.videoWidth, video.videoHeight);
    const pose = estimatePose(raw);
    const frontal = computeFrontFeatures(frontalizePoints(raw, pose));
    const values = applyPoseResidual(frontal, pose);
    began ??= t;
    tally.face({ pitch: pose.pitch, yaw: Math.abs(pose.yaw), roll: Math.abs(pose.roll), fill: vertical(raw.meshTop, raw.chin) / video.videoHeight });
    if (relax && !compare) {
      const now = relax(t, capture.added);
      if (now > tier) { tier = now; Object.assign(capture.options, tierOptions(tier)); }
      tally.set.tier = tier;
    } else if (own && !compare && !tier && t - began >= RELAX.lastMs) {
      tier = 2; tally.set.tier = tier; Object.assign(capture.options, easedFace(capture.options));
    }

    if (compare) {
      tally.frame(null);
      tell(t, null);
      compare.add({ values, blend, pose, t });
      if (!compare.finished(t)) continue;
      compared[compare.step.id] = compare.result();
      compareIndex += 1;
      if (compareIndex < POSES.length) { compare = new PoseCompare(POSES[compareIndex]); ask(POSES[compareIndex].id); continue; }
      break;
    }
    const faceFill = vertical(raw.meshTop, raw.chin) / video.videoHeight;
    const centerOffset = Math.abs(raw.noseTip.x / video.videoWidth - 0.5);
    const verdict = capture.assess({ pose, blend, faceFill, centerOffset });
    if (verdict.ok) {
      tally.frame(null);
      tell(t, asked === "done" && t - askedAt > HOLD_AFTER_MS ? "hold" : null);
      const fix = Object.fromEntries(Object.keys(POSE_RESIDUAL).filter((k) => Number.isFinite(frontal[k]) && Number.isFinite(values[k])).map((k) => [k, frontal[k] - values[k]]));
      capture.add(values, verdict.weight, pose, t, faceFill, fix);
      const straight = Math.abs(pose.yaw) < (relax && tier > 1 ? LAST_STRAIGHT_YAW : STRAIGHT_YAW) && Math.abs(pose.pitch) <= Math.max(12, pose.pitch < 0 ? capture.options.maxPitchDown : capture.options.maxPitch);
      if (straight && verdict.weight > (best?.weight ?? 0)) {
        best = { weight: verdict.weight, shot: cropFace(picture(), { found, values }) };
      }
      const zone = capture.zoneOf(pose.yaw);
      if (zone === "left" || zone === "right") {
        // clearly turned is worth more than barely turned
        const score = verdict.weight * (1 - Math.abs(Math.abs(pose.yaw) - SIDE_YAW) / 30);
        // not every frame: cutting a picture out costs time
        if (score > (turned[zone]?.score ?? 0) * 1.05) turned[zone] = { score, src: cropFace(picture(), { found, values }).src };
      }
      ask(capture.zoneTimedOut ? "done" : capture.nextZone ?? "done");
      on.progress(capture.progress);
    } else {
      // the picture is shown as a mirror: a face on the left of the camera's frame is on the right
      const reason = verdict.reason === "off-center" ? (raw.noseTip.x < video.videoWidth / 2 ? "move-left" : "move-right") : verdict.reason;
      tally.frame(reason ?? "weak");
      tell(t, reason);
    }
    Object.assign(tally.set, { used: capture.added, progress: Math.round(capture.progress * 100) / 100, straight: best ? 1 : 0 });
    const late = ((relax && tier > 1) || t - began > HARD_LIMIT_MS) && capture.frames.length >= MIN_AT_LIMIT;
    if ((capture.isDone(CALIBRATION) || late) && best) {
      on.progress(1);
      base = capture.frontEstimate();
      if (!base) break;
      compare = new PoseCompare(POSES[0]);
      ask(POSES[0].id);
    }
  }
  stopCamera();
  if (!alive() || !best) return null;
  const snap = capture.snapshot(CALIBRATION);
  const confidence = Math.round(60 * snap.stability + 40 * Math.max(0, Math.min(1, snap.totalWeight / capture.options.targetWeight)));
  const measurement = { ...snap.values, ...compareDeltas(base, compared.clench, compared.smile), ...snap.context, residOn: 1, residVersion: RESIDUAL_VERSION, captureTier: tier, confidence, frames: snap.frames, stability: snap.stability, coverage: snap.coverage };
  return { ...best.shot, values: measurement, sides: [turned.left?.src, turned.right?.src].filter(Boolean) };
}
