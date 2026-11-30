// Typical values and spread for every ratio, in one place.
//
// `center` is the value measured on MediaPipe's canonical (average) face with
// the same landmarks, so a typical face reads as "typical". `scale` is a first
// guess of one step of normal variation between people. Both are starting
// points: record real visitors with ?debug=1 and adjust here.
//
// Why not the old 33.3% / 1.0 / 76-87% bands: the mesh top is below the real
// hairline, so the canonical face has thirds of 28 / 30 / 41 percent, and the
// five-eye spaces average 1.33 of an eye width with these landmarks. Fixed
// textbook values would read the average face as "long lower third" and
// "wide-set eyes".
//
// reliability: how far the landmark behind the number can be trusted.
//   high   inner face points, stable under head turn
//   medium contour points or ratios that depend on the estimated mesh top
//   low    estimated or expression-sensitive values

// 2026-11-30: centre and scale of every "people" ratio redone from 116 exhibition records
// (PC and phone, up to 2026-11-30 16:45) grouped into about 50 people, one person counted once; scale = spread
// between those people, never below 1.5x the spread inside one person's repeats. The
// grouping is an estimate (ARTIFICIAL, docs/READING_ENGINE.md "기준값 다시 계산").
// The history below is how the first values were made.
//
// from: "people" (2026-11-08): centre = mean of seven real recordings (2026-11-10: seventh added) (?debug=1,
// pose-corrected means inside the capture range); scale = spread between those
// seven people, but never below 1.5x how much one person's value wobbles during a
// recording, so measurement noise cannot flip a reading. The canonical mesh was
// off on real faces (nose width 18% vs 25%, mouth 32% vs 36% ...) and the first
// guessed scales were 3 to 4 times too wide, so most parts read "보통".
// captureScale keeps the earlier, wider steps for deciding when a capture is
// stable (dist/capture.js), so measuring does not take longer.
// Numbers: ~/Documents/sang-research/recordings-2026-11-08.json (outside the repo).
export const CALIBRATION = {
  // Hairline based top third (dist/hair.js). No recordings yet: center and scale are a
  // guess (33 : 30 : 37 is the usual textbook face), to be moved to measured values with ?debug=1.
  upperThirdHair: { label: "상정 비율(머리선 기준)", unit: "%", digits: 1, center: 33, scale: 3, captureScale: 4, reliability: "medium", from: "guess" },
  upperThird: { label: "상정 비율", unit: "%", digits: 1, center: 29.29, scale: 0.91, captureScale: 3.0, reliability: "low", from: "people" },
  middleThird: { label: "중정 비율", unit: "%", digits: 1, center: 30.37, scale: 0.72, captureScale: 2.5, reliability: "medium", from: "people" },
  lowerThird: { label: "하정 비율", unit: "%", digits: 1, center: 40.36, scale: 1.24, captureScale: 3.5, reliability: "medium", from: "people" },
  openMeasure: { label: "오안 세 여백 평균", unit: "배", digits: 2, center: 1.088, scale: 0.062, captureScale: 0.12, reliability: "medium", from: "people" },
  eyeGap: { label: "눈 사이", unit: "배", digits: 2, center: 1.399, scale: 0.081, captureScale: 0.14, reliability: "high", from: "people" },
  noseWidth: { label: "코 너비 / 얼굴 너비", unit: "%", digits: 1, center: 24.49, scale: 1.17, captureScale: 1.6, reliability: "high", from: "people" },
  noseEyeGap: { label: "코 너비 / 눈 사이", unit: "배", digits: 2, center: 0.913, scale: 0.043, captureScale: 0.1, reliability: "high", from: "people" },
  mouthNose: { label: "입 너비 / 코 너비", unit: "배", digits: 2, center: 1.456, scale: 0.065, captureScale: 0.18, reliability: "medium", from: "people" },
  philtrumLower: { label: "인중 / 하정", unit: "%", digits: 1, center: 23.7, scale: 2.72, captureScale: 2.5, reliability: "medium", from: "people" },
  jawCheek: { label: "턱 너비 / 광대 너비", unit: "%", digits: 1, center: 79.81, scale: 1.46, captureScale: 4.0, reliability: "medium", from: "people" },
  foreheadFace: { label: "이마 너비 / 광대 너비", unit: "%", digits: 1, center: 86.03, scale: 1.84, captureScale: 4.0, reliability: "low", from: "people" },
  faceRatio: { label: "광대 너비 / 얼굴 길이", unit: "%", digits: 1, center: 80.77, scale: 3.12, captureScale: 5.0, reliability: "medium", from: "people" },
  eyeTilt: { label: "눈꼬리 기울기", unit: "°", digits: 1, center: 3.936, scale: 1.208, captureScale: 3.0, reliability: "low", from: "people" },
  mouthLift: { label: "입꼬리 높이", unit: "%", digits: 1, center: 2.194, scale: 3.209, captureScale: 1.5, reliability: "low", from: "people" },
  symmetry: { label: "좌우 상대 균형", unit: "점", digits: 1, center: 96.55, scale: 1.7, captureScale: 4.0, reliability: "medium", from: "people" },
  // Part-level ratios (2026-11-08). Centres are the canonical face (tests/canonical-values.html);
  // scales are first guesses until visitor recordings exist.
  browLength: { label: "눈썹 길이 / 눈 길이", unit: "배", digits: 2, center: 1.644, scale: 0.047, captureScale: 0.15, reliability: "medium", from: "people" },
  browTilt: { label: "눈썹 기울기", unit: "°", digits: 1, center: -11.66, scale: 1.53, captureScale: 4.0, reliability: "low", from: "people" },
  browArch: { label: "눈썹 휘어짐", unit: "%", digits: 1, center: 16.72, scale: 1.49, captureScale: 3.0, reliability: "low", from: "people" },
  browEyeGap: { label: "눈썹과 눈 사이 / 얼굴 길이", unit: "%", digits: 1, center: 13.57, scale: 1.02, captureScale: 1.5, reliability: "low", from: "people" },
  browInnerGap: { label: "미간 / 눈 길이", unit: "배", digits: 2, center: 1.161, scale: 0.047, captureScale: 0.12, reliability: "medium", from: "people" },
  eyeSize: { label: "눈 길이 / 얼굴 폭", unit: "%", digits: 1, center: 19.21, scale: 0.69, captureScale: 1.2, reliability: "high", from: "people" },
  eyeOpen: { label: "눈 높이 / 눈 길이", unit: "배", digits: 2, center: 0.311, scale: 0.031, captureScale: 0.04, reliability: "low", from: "people" },
  eyeAsym: { label: "두 눈 길이 차이", unit: "%", digits: 1, center: 5.273, scale: 1.957, captureScale: 4, reliability: "medium", from: "people" },
  mouthFace: { label: "입 폭 / 얼굴 폭", unit: "%", digits: 1, center: 35.62, scale: 1.96, captureScale: 2.5, reliability: "medium", from: "people" },
  mouthPupil: { label: "입 폭 / 두 눈 중심 사이", unit: "배", digits: 2, center: 0.774, scale: 0.042, captureScale: 0.07, reliability: "medium", from: "people" },
  lipFull: { label: "입술 두께 / 입 폭", unit: "%", digits: 1, center: 36.74, scale: 5.66, captureScale: 5, reliability: "low", from: "people" },
  lipRatio: { label: "윗입술 / 아랫입술", unit: "배", digits: 2, center: 0.722, scale: 0.049, captureScale: 0.15, reliability: "low", from: "people" },
  chinWidth: { label: "턱끝 폭 / 턱 폭", unit: "%", digits: 1, center: 40.68, scale: 1.48, captureScale: 5, reliability: "medium", from: "people" },
  fwhr: { label: "광대 폭 / 위쪽 얼굴 높이", unit: "배", digits: 2, center: 2.03, scale: 0.121, captureScale: 0.15, reliability: "medium", from: "people" },
};

export const RELIABILITY_WEIGHT = { high: 1, medium: 0.75, low: 0.5 };

/** How many typical steps a value is away from the typical face. */
export function zScore(key, value, calibration = CALIBRATION) {
  const c = calibration[key];
  if (!c || !Number.isFinite(value)) return NaN;
  return (value - c.center) / c.scale;
}

export function formatValue(key, value, calibration = CALIBRATION) {
  const c = calibration[key];
  if (!Number.isFinite(value)) return "측정 제외";
  const digits = c?.digits ?? 1;
  return `${value.toFixed(digits)}${c?.unit ?? ""}`;
}
