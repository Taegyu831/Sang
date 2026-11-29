// The whole-person reading: one story told in connected pages.
//
//   이 사람은 ... 합니다, 그리고 ... 합니다, 그래서 ... 합니다.
//
// Every part that leans away from the average adds its readings (facets.js).
// The readings are folded into four axes, the strongest two axes name the kind
// of person, and that kind decides which people fit and which clash. Nothing
// here calls a service; the sentences are written in advance and chosen by the
// measurements.
import { FACETS, AXES, LOOKS, entryKey } from "./facets.js";
import { josa } from "./parts.js";
import { sanjeongParts } from "./sanjeong.js";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// How far from the average (in steps) an axis must be to count as a kind of person.
const STRONG = 0.5;

const POLES = {
  "drive+": {
    adn: "앞에 서서 밀고 나가는", conn: "앞에 서서 밀고 나가며",
    work: "맡은 일을 먼저 잡아 끌고 가며 자기 자리를 만드는 쪽입니다.",
    love: "마음을 정하면 먼저 다가가는 편입니다.",
    stage: "젊은 시기부터 일에서 힘을 쓰는 쪽입니다.",
    watch: "남의 속도를 기다려 주지 못하는 순간",
  },
  "drive-": {
    adn: "한 걸음 물러서서 살피는", conn: "한 걸음 물러서서 살피며",
    work: "서두르지 않고 준비를 마친 뒤 움직여 실수가 적은 쪽입니다.",
    love: "천천히 다가가 한번 마음을 주면 오래 가는 편입니다.",
    stage: "뒤로 갈수록 쌓은 것이 힘이 되는 쪽입니다.",
    watch: "결정을 미루다 때를 놓치는 일",
  },
  "social+": {
    adn: "사람 사이에서 환하게 어울리는", conn: "사람 사이에서 환하게 어울리며",
    work: "사람을 통해 일이 풀리고, 소개와 인연으로 기회가 오는 쪽입니다.",
    love: "분위기를 이끌어 인연이 끊이지 않는 편입니다.",
    stage: "어느 시기든 주변 사람이 도움이 되는 쪽입니다.",
    watch: "넓은 관계 속에서 마음을 쓰다 지치는 일",
  },
  "social-": {
    adn: "적게 사귀고 깊게 아끼는", conn: "적게 사귀고 깊게 아끼며",
    work: "혼자 깊이 파고드는 일에서 성과를 내는 쪽입니다.",
    love: "많은 사람보다 한 사람과 오래 깊어지는 편입니다.",
    stage: "나이 들수록 가까운 사람이 큰 힘이 되는 쪽입니다.",
    watch: "속마음을 말하지 않아 생기는 오해",
  },
  "feel+": {
    adn: "마음이 먼저 움직이는", conn: "마음이 먼저 움직이며",
    work: "감각과 공감이 필요한 일에서 빛나는 쪽입니다.",
    love: "정이 깊고 표현이 솔직해 사랑에 마음을 쏟는 편입니다.",
    stage: "마음 쓰는 일이 인생의 흐름을 크게 좌우하는 쪽입니다.",
    watch: "분위기와 감정에 휩쓸리는 순간",
  },
  "feel-": {
    adn: "머리로 따져 보고 움직이는", conn: "머리로 따져 보고 움직이며",
    work: "분석과 판단이 필요한 일에서 믿음을 얻는 쪽입니다.",
    love: "감정보다 조건이 맞는지 따져 신중하게 만나는 편입니다.",
    stage: "나이가 들수록 판단이 안정되는 쪽입니다.",
    watch: "차갑게 보여 오해받는 일",
  },
  "steady+": {
    adn: "오래 두고 꾸준히 가는", conn: "오래 두고 꾸준히 가며",
    work: "한 가지를 오래 붙들어 끝내 이루는 쪽입니다.",
    love: "서두르지 않고 오래 지켜 가는 편입니다.",
    stage: "뒤로 갈수록 든든해지는 쪽입니다.",
    watch: "바꿔야 할 때 고집으로 굳는 일",
  },
  "steady-": {
    adn: "빠르게 판단하고 움직이는", conn: "빠르게 판단하고 움직이며",
    work: "상황 변화에 빠르게 맞춰 기회를 잡는 쪽입니다.",
    love: "인연이 빨리 시작되지만 쉽게 식을 수 있는 편입니다.",
    stage: "젊은 시기에 힘이 앞서는 쪽입니다.",
    watch: "싫증이 먼저 오는 순간",
  },
};

const EVEN = {
  adn: "한쪽으로 치우치지 않고 고르게 어울리는", conn: "한쪽으로 치우치지 않고 고르게 어울리며",
  work: "어느 한쪽으로 쏠리지 않아 상황에 맞춰 역할을 바꾸는 쪽입니다.",
  love: "상대에 맞춰 속도를 조절하며 만나는 편입니다.",
  stage: "한 시기에 몰리지 않고 고르게 흘러가는 쪽입니다.",
  watch: "",
};

// Who fits and who clashes with each kind. "to" is the kind of person described.
const FIT = {
  "drive+": { to: "drive-", desc: "한 걸음 물러서서 살피는", why: "앞으로 나가는 속도를 받아 주면서 빠진 곳을 챙겨 주니, 한쪽이 달리고 한쪽이 받치는 조합이 됩니다." },
  "drive-": { to: "drive+", desc: "앞에서 끌어 주는", why: "망설이는 순간에 방향을 잡아 주니, 신중함이 실행으로 이어지는 조합이 됩니다." },
  "social+": { to: "social-", desc: "말을 끝까지 들어 주는 차분한", why: "많이 말하고 많이 나누는 쪽을 깊게 받아 주니, 이야기가 이어지는 조합이 됩니다." },
  "social-": { to: "social+", desc: "먼저 말을 걸어 주는 환한", why: "마음을 여는 데 시간이 걸리는 쪽에 문을 열어 주니, 관계가 조용히 깊어지는 조합이 됩니다." },
  "feel+": { to: "feel-", desc: "감정을 차분히 받아 주는 이성적인", why: "마음이 크게 움직일 때 중심을 잡아 주니, 정이 흔들림 없이 이어지는 조합이 됩니다." },
  "feel-": { to: "feel+", desc: "속마음을 열어 보여 주는 따뜻한", why: "따져 보느라 표현이 늦는 쪽에 온기를 더해 주니, 머리와 마음이 짝이 되는 조합이 됩니다." },
  "steady+": { to: "steady-", desc: "분위기를 가볍게 바꿔 주고 판단이 빠른", why: "한 길만 가기 쉬운 쪽에 새 바람을 넣어 주니, 굳기 쉬운 곳이 풀리는 조합이 됩니다." },
  "steady-": { to: "steady+", desc: "끝까지 붙들어 주는 꾸준한", why: "싫증이 오기 전에 마무리를 맡아 주니, 시작과 끝이 이어지는 조합이 됩니다." },
};
const CLASH = {
  "drive+": { to: "drive+", desc: "똑같이 앞서려는", why: "서로 양보하지 않아 작은 일에도 주도권 다툼이 생기기 쉽습니다." },
  "drive-": { to: "steady-", desc: "결정을 재촉하는 급한", why: "충분히 살핀 뒤 움직이려는 속도를 몰아붙이면 마음이 닫힙니다." },
  "social+": { to: "social+", desc: "똑같이 말이 많은", why: "서로 말하느라 들어 주는 사람이 없어, 마음 깊은 이야기는 놓치기 쉽습니다." },
  "social-": { to: "drive+", desc: "자기 속도대로만 이끄는", why: "속마음을 꺼낼 시간을 주지 않으면 말없이 거리를 두게 됩니다." },
  "feel+": { to: "feel+", desc: "감정을 크게 쏟아 내는", why: "서로의 감정에 번갈아 흔들려 작은 다툼이 크게 번지기 쉽습니다." },
  "feel-": { to: "feel-", desc: "똑같이 따지기부터 하는", why: "속마음이 끝내 나오지 않아 서로 차갑다고 느끼기 쉽습니다." },
  "steady+": { to: "steady+", desc: "똑같이 고집이 센", why: "한번 정한 것을 서로 굽히지 않아 평행선이 길어집니다." },
  "steady-": { to: "steady-", desc: "똑같이 싫증이 빠른", why: "시작은 즐거워도 마무리를 맡을 사람이 없어 흐지부지되기 쉽습니다." },
};
const EVEN_FIT = { to: null, desc: "한 가지 색이 분명한", why: "고르게 균형 잡힌 사람은 대체로 누구와도 어울리지만, 뚜렷한 색을 가진 사람이 곁에 있을 때 자신의 색도 또렷해집니다." };
const EVEN_CLASH = { to: null, desc: "한쪽으로 몰아붙이는", why: "고르게 받아 주는 성격을 이용해 일방적으로 끌고 가려는 사람 앞에서는 지치기 쉽습니다." };

const SHORT = {
  "drive+": "앞장서는 사람", "drive-": "차분히 살피는 사람",
  "social+": "환하게 어울리는 사람", "social-": "깊게 아끼는 사람",
  "feel+": "마음이 앞서는 사람", "feel-": "침착하게 따지는 사람",
  "steady+": "꾸준히 가는 사람", "steady-": "빠르게 움직이는 사람",
};

/** The imagined 인연: who they are in a few lines (`to` is a kind of person). */
function bondOf(kind, entry, even) {
  if (!entry.to) {
    return {
      kind, to: null,
      name: kind === "fit" ? "한 가지 색이 분명한 사람" : "한쪽으로 몰아붙이는 사람",
      lines: [kind === "fit"
        ? "연애 · 자기 색이 분명해 곁에서 기준이 되어 주는 편입니다."
        : "연애 · 한쪽으로 끌고 가려는 편이라, 맞춰 주기만 하면 지치기 쉽습니다."],
    };
  }
  const p = POLES[entry.to];
  return { kind, to: entry.to, name: SHORT[entry.to], lines: [`연애 · ${p.love}`, `일 · ${p.work}`] };
}

const AXIS_NAMES = ["drive", "social", "feel", "steady"];

/** The ids of the kinds of person. */
export const POLE_IDS = Object.keys(POLES);

/** Who this is and who fits or clashes, in plain words (used by the summary prompt). */
export function outlineOf(poles) {
  const [first, second] = poles.map((p) => POLES[p]);
  const main = first ?? EVEN;
  return {
    person: second ? `${first.conn}, ${second.adn} 사람` : `${main.adn} 사람`,
    fit: `${(poles.length ? FIT[poles[0]] : EVEN_FIT).desc} 사람. ${(poles.length ? FIT[poles[0]] : EVEN_FIT).why}`,
    clash: `${(poles.length ? CLASH[poles[0]] : EVEN_CLASH).desc} 사람. ${(poles.length ? CLASH[poles[0]] : EVEN_CLASH).why}`,
  };
}

/** The raw sentences about a kind of person, for a screen that says them in its own voice. */
export function sayingsOf(poles) {
  const main = POLES[poles[0]] ?? EVEN;
  return { ...main, fit: poles.length ? FIT[poles[0]] : EVEN_FIT, clash: poles.length ? CLASH[poles[0]] : EVEN_CLASH };
}

/** Looks (face features) that carry a kind of person most strongly. */
export function looksOf(pole, limit = 3) {
  const axis = pole.slice(0, -1);
  const sign = pole.endsWith("+") ? 1 : -1;
  return Object.entries(AXES)
    .map(([key, axes]) => [key, (axes[axis] ?? 0) * sign])
    .filter(([key, v]) => v > 0 && LOOKS[key])
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([key]) => LOOKS[key]);
}

/**
 * Drops repeats: an item that another item already says in full ("고르지 않은
 * 부모운" inside "고르지 않은 부모운과 부부운"), and anything already told on an
 * earlier page (`told`). The longer wording wins.
 */
export function mergeItems(items, told = new Set()) {
  const unique = [...new Set(items)];
  const kept = unique.filter((a) => !unique.some((b) => b !== a && b.includes(a)));
  return kept.filter((a) => ![...told].some((t) => t.includes(a)));
}

function gather(entries, field, limit, told = new Set()) {
  const all = [];
  const source = new Map(); // wording -> the parts that say it
  for (const { part, facets } of entries) {
    for (const item of facets[field] ?? []) {
      if (!source.has(item)) source.set(item, new Set());
      source.get(item).add(part.part);
      all.push(item);
    }
  }
  const items = mergeItems(all, told).slice(0, limit);
  for (const item of items) told.add(item);
  // The basis is only the parts behind the wordings that are actually told (a kept wording also
  // stands for the shorter ones it swallowed in mergeItems), each with what it says in this field.
  const links = new Map();
  for (const kept of items) {
    for (const { part, facets } of entries) {
      for (const item of facets[field] ?? []) {
        if (!kept.includes(item)) continue;
        if (!links.has(part.part)) links.set(part.part, { part: part.part, name: part.name, items: [] });
        const link = links.get(part.part);
        if (!link.items.includes(item)) link.items.push(item);
      }
    }
  }
  return { items, basis: [...links.keys()], links: [...links.values()] };
}

// What a typical face scores on each axis, and how much faces differ. Many more
// readings push an axis up than down (for example 15 readings add to "steady"
// but only 4 take from it), so without this a plain face always leans "+" and a
// few kinds of person come out for almost everybody. Each axis is measured
// against its own average, in steps, so "+" and "-" are equally easy to reach.
// Source: 20000 random faces drawn from CALIBRATION (centre and scale of each
// ratio, normal and independent), first 2026-11-21, redone 2026-11-22 after the
// zones moved to sanjeong.js. The redo ASSUMES the brow line sits 8.6 points above
// the glabella (canonical face) with 0.8 spread between people; the real spread
// is not measured yet (artificial). Move these to measured values when the
// collected visitor data is in (tools/measurements.sql).
export const AXIS_BASE = {
  drive: { mean: 1.297, sd: 3.918 },
  social: { mean: 3.52, sd: 2.828 },
  feel: { mean: 3.855, sd: 3.825 },
  steady: { mean: 4.91, sd: 3.557 },
};

/** The raw pull of every reading on each axis (before the average is taken off). */
export function axisScores(entries) {
  const score = Object.fromEntries(AXIS_NAMES.map((a) => [a, 0]));
  for (const { part, key } of entries) {
    const weight = clamp(Math.abs(part.z), 0.6, 2.5);
    for (const [axis, value] of Object.entries(AXES[key] ?? {})) score[axis] += weight * value;
  }
  return score;
}

/** Which kinds of person this face leans toward, strongest first. */
export function leanings(entries, base = AXIS_BASE, strong = STRONG) {
  const score = axisScores(entries);
  return AXIS_NAMES
    .map((axis) => [axis, (score[axis] - base[axis].mean) / base[axis].sd])
    .filter(([, v]) => Math.abs(v) >= strong)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .map(([axis, v]) => `${axis}${v > 0 ? "+" : "-"}`);
}

// ⟦word⟧ is shown bold in the accent colour, ⟪word⟫ bold in ink (see the app).
const em = (text) => `⟦${text}⟧`;
// ⟪id|name⟫: a part name, with the id of its card so the page can light that part on the face picture.
const strong = (text, id) => (id ? `⟪${id}|${text}⟫` : `⟪${text}⟫`);
// A paragraph that starts with this mark is a side note ("reads the other way"); the page shows it quieter.
const ASIDE = "§";
// Only the first three are marked, so a long list keeps a rhythm.
const list = (items) => items.map((x, i) => (i < 3 ? em(x) : x)).join(", ");

// An entry pulls against the kind of person the face mostly is when it leans
// the other way on one of the two main axes. Its readings are told as "한편".
function opposes(key, poles) {
  const axes = AXES[key] ?? {};
  return poles.some((pole) => {
    const axis = pole.slice(0, -1);
    const sign = pole.endsWith("+") ? 1 : -1;
    return (axes[axis] ?? 0) * sign <= -1;
  });
}

/**
 * @param parts   every card read for this face (parts.all)
 * @param shape   { name, text } from classifyFaceShape, or null
 * @returns       { headline, pages: [{ title, lead, body: [], basis: [] }], closing }
 *                pages[0] is the first page; the closing page is built by the app.
 */
// ---------- telling a field part by part ----------
// A page is told the way a teacher would: look at one part of the face, say what it reads as, move on to
// the next part, and say where a part reads the other way. The wordings still come from facets.js; what
// changes is that they stay attached to the part they were read from instead of being pooled by topic.

// ARTIFICIAL: how many parts one page tells (5 to 6 asked for 2026-11-25), how many wordings one part
// gets, and how many of the parts may be "reads the other way" ones.
const PAGE_PARTS = 6;
const PART_WORDINGS = 3;
const OTHER_WAY_PARTS = 2;

const wordsOf = (items) => items.map((x, i) => (i === 0 ? em(x) : x)).join(", ");

/**
 * The parts of the face that have something to say in this field, strongest first. Wordings that are
 * already told on an earlier page (told) or contained in a longer one are left out. Does not change told.
 */
function pickParts(entries, field, told, limit, taken = new Set()) {
  const all = entries.flatMap((e) => e.facets[field] ?? []);
  const kept = new Set(mergeItems(all, told));
  const used = new Set(taken);
  const picks = [];
  for (const e of [...entries].sort((x, y) => (y.part.score ?? 0) - (x.part.score ?? 0))) {
    const items = [];
    for (const item of e.facets[field] ?? []) {
      if (!kept.has(item) || used.has(item)) continue;
      used.add(item);
      items.push(item);
      if (items.length >= PART_WORDINGS) break;
    }
    if (items.length) picks.push({ part: e.part.part, id: e.part.id, name: e.part.name, items });
    if (picks.length >= limit) break;
  }
  return picks;
}

/** The usual wording and the "other way" wording of one field, kept to PAGE_PARTS parts together. */
function pickBoth(plusEntries, plusField, minusEntries, minusField, told, otherMax = OTHER_WAY_PARTS) {
  let plus = pickParts(plusEntries, plusField, told, PAGE_PARTS);
  const taken = new Set(plus.flatMap((x) => x.items));
  const minus = pickParts(minusEntries, minusField, told, otherMax, taken);
  plus = plus.slice(0, PAGE_PARTS - minus.length);
  for (const x of [...plus, ...minus]) for (const item of x.items) told.add(item);
  return { plus, minus };
}

const ADD_WORDS = [
  (n, w, id) => `먼저 ${strong(n, id)}에서는 ${josa(w, "이", "가")} 읽힙니다.`,
  (n, w, id) => `여기에 ${strong(n, id)}에서는 ${josa(w, "이", "가")} 더해집니다.`,
  (n, w, id) => `${strong(n, id)}에서도 ${josa(w, "이", "가")} 읽힙니다.`,
  (n, w, id) => `또 ${strong(n, id)}에서는 ${josa(w, "이", "가")} 보입니다.`,
  (n, w, id) => `${strong(n, id)}에서는 ${josa(w, "이", "가")} 나옵니다.`,
];

/**
 * One passage over the picked parts. A part already told on an earlier page (seen) is taken up again
 * ("앞에서 본 ..."), parts that read the other way come after "다만", and kind picks how those are worded:
 * "reading" (풀이 ... 나옵니다) or "side" (다른 면도 함께 보입니다, for the person's other side).
 */
function tellParts({ plus, minus }, { seen = new Set(), kind = "reading", open = null, afterMinus = "" } = {}) {
  const sentences = [];
  let again = 0;
  plus.forEach((x, i) => {
    const w = wordsOf(x.items);
    const known = seen.has(x.part);
    if (i === 0 && open) {
      sentences.push(open(x.name, w, known, x.id));
      if (known) again += 1;
    }
    else if (known) {
      sentences.push(again === 0
        ? `앞에서 본 ${josa(strong(x.name, x.id), "은", "는")} 여기서도 ${josa(w, "이", "가")} 읽힙니다.`
        : `${josa(strong(x.name, x.id), "은", "는")} 이쪽에서도 마찬가지로 ${josa(w, "이", "가")} 읽힙니다.`);
      again += 1;
    } else if (i >= 3 && i === plus.length - 1) sentences.push(`끝으로 ${strong(x.name, x.id)}에서는 ${josa(w, "이", "가")} 읽힙니다.`);
    else sentences.push(ADD_WORDS[i % ADD_WORDS.length](x.name, w, x.id));
  });
  minus.forEach((x, i) => {
    const w = wordsOf(x.items);
    if (kind === "side") {
      sentences.push(i === 0
        ? `${ASIDE}그런데 ${strong(x.name, x.id)}에서는 ${josa(w, "이", "가")} 읽혀, 다른 면도 함께 보입니다.`
        : `${ASIDE}또 ${strong(x.name, x.id)}에서는 ${josa(w, "이", "가")} 읽혀 이 면을 더합니다.`);
    } else {
      sentences.push(i === 0
        ? `${ASIDE}${plus.length ? "다만 " : ""}${strong(x.name, x.id)}에서는 ${josa(w, "이라는", "라는")} 풀이도 함께 나옵니다.`
        : `${ASIDE}${strong(x.name, x.id)}에서도 ${josa(w, "이라는", "라는")} 풀이가 보입니다.`);
    }
  });
  if (afterMinus && minus.length) sentences.push(afterMinus);
  // One part, one paragraph: the page puts each "\n" in a paragraph of its own.
  return sentences.join("\n");
}

/**
 * The heading of a page, made from what the page then explains: the first wordings of its two strongest
 * parts. The heading is a summary of the passage under it, not a separate sentence from another source.
 * Returns null when the page has nothing to tell.
 */
function headingOf(topic, { plus, minus }) {
  if (plus.length) {
    const items = [];
    for (const x of plus) { if (items.length < 2) items.push(x.items[0]); }
    if (items.length < 2 && plus[0].items[1]) items.push(plus[0].items[1]);
    return `${topic}에서는 ${josa(items.map(em).join(", "), "이", "가")} 먼저 읽히는 얼굴입니다.`;
  }
  if (minus.length) return `${topic}에서는 ${josa(em(minus[0].items[0]), "이라는", "라는")} 풀이가 먼저 나오는 얼굴입니다.`;
  return null;
}

const linksOf = ({ plus, minus }) => [...plus, ...minus].map((x) => ({ part: x.part, name: x.name, items: [...x.items] }));
const partsOf = ({ plus, minus }) => [...plus, ...minus].map((x) => x.part);

/**
 * The heading of the first page, made from what is under it: the form (오행형 or the plain shape),
 * the zones (삼정) and the pairs (짝 부위). Returns null when none of them is known.
 */
function frameHeading(extras, shape) {
  const name = extras.formLines?.[0]?.match(/⟦(.+?)⟧/)?.[1] ?? shape?.name;
  const stop = extras.stop;
  const pair = extras.pair;
  // Each piece is told once to be followed by another ("conn") and once to end the sentence ("adn").
  const pieces = [];
  if (name) pieces.push({ conn: `${em(name)}에 가깝고`, adn: `${em(name)}에 가까운`, marked: true });
  if (stop) {
    const zone = stop.state === "even" ? ["삼정이 고르고", "삼정이 고른"] : stop.state === "middleLong" ? ["중정이 긴 편이고", "중정이 긴"] : ["하정이 긴 편이고", "하정이 긴"];
    pieces.push({ conn: zone[0], adn: zone[1] });
  }
  if (pair) {
    const adn = pair.kind === "balanced" ? "짝 부위가 서로 잘 맞는"
      : pair.kind === "fortune" ? (pair.dir === "wide" ? "이마는 넓고 턱은 좁은" : "이마는 좁고 턱은 넓은")
      : pair.kind === "eyes" ? "두 눈의 길이 차이가 눈에 띄는" : "두 광대의 폭 차이가 눈에 띄는";
    pieces.push({ conn: adn, adn });
  }
  if (!pieces.length) return null;
  const told = pieces.map((x, i) => { const t = i === pieces.length - 1 ? x.adn : x.conn; return x.marked ? t : em(t); });
  return `이 얼굴은 ${told.join(", ")} 얼굴입니다.`;
}

// alone: each page is read by itself (the two-step screen), so no page leans on an earlier one: no
// connecting words, no "앞에서 본", and a wording may come again on another page.
export function composeStory(parts, shape, extras = { lines: [], size: null, stop: null, frame: [] }, { alone = false } = {}) {
  // The zones (삼정) come from the frame judgement (sanjeong.js), not from the part cards: parts.js skips
  // the middle and lower zone card, so a long zone is read once, and an equal face is told by a sentence.
  const entries = [...parts, ...sanjeongParts(extras.stop)]
    .filter((p) => p.dir !== "middle" && p.id !== "faceShape")
    .map((part) => ({ part, key: entryKey(part), facets: FACETS[entryKey(part)] }))
    .filter((e) => e.facets);

  // A line of a page, with the heading it is shown under (body keeps the plain lines, rows the grouped ones).
  // basis: the parts of the face this line was read from, shown under the line.
  // basis entries are a part name (string) or { part, name, items }: the part, how it reads on this
  // face, and the wordings of the line that come from it. Same part twice is merged.
  const merge = (list, more) => {
    const out = list.map((e) => ({ ...e, items: [...(e.items ?? [])] }));
    for (const raw of more) {
      const e = typeof raw === "string" ? { part: raw } : raw;
      const found = out.find((x) => x.part === e.part);
      if (!found) out.push({ ...e, items: [...(e.items ?? [])] });
      else for (const item of e.items ?? []) if (!found.items.includes(item)) found.items.push(item);
    }
    return out;
  };
  const add = (page, label, sub, line, basis = []) => {
    if (!line) return;
    page.body.push(line);
    const last = page.rows[page.rows.length - 1];
    if (last && last.label === label) {
      last.lines.push(line);
      last.basis = merge(last.basis, basis);
    } else page.rows.push({ label, sub, lines: [line], basis: merge([], basis) });
  };

  const told = new Set();
  const poles = leanings(entries).slice(0, 2);
  const [a, b] = poles.map((p) => POLES[p]);
  const main = a ?? EVEN;
  const headline = b ? `${em(a.conn)}, ${em(b.adn)} 사람입니다.` : `${em(main.adn)} 사람입니다.`;

  // 1. the frame of the face (형, 삼정, 짝 부위), then 2. the temperament as a page of its own
  const aligned = entries.filter((e) => !opposes(e.key, poles));
  const against = entries.filter((e) => opposes(e.key, poles));
  const seen = new Set(); // parts already told on an earlier page
  const traits = pickBoth(aligned.length ? aligned : entries, "traits", aligned.length ? against : [], "traits", told);
  traits.basis = [...new Set(partsOf(traits))];
  const first = { title: "얼굴의 틀", lead: frameHeading(extras, shape) ?? `이 사람은 ${headline}`, body: [], rows: [], basis: [] };
  // The form (오행형) is the first step, so when it is known it takes the place of the plain face shape sentence.
  for (const line of extras.formLines ?? []) add(first, "얼굴의 형", "윤곽", line, extras.formBasis);
  if (shape && !(extras.formLines ?? []).length) add(first, "얼굴의 형", "윤곽", (shape.text.match(/[^.]+\.\s*/g)?.slice(0, 2).join("").trim() ?? "").replace(shape.name, em(shape.name)), ["얼굴 길이와 폭"]);
  for (const line of extras.frame ?? []) add(first, "삼정", "얼굴의 세 구간", line, extras.frameBasis);
  for (const line of extras.pairLines ?? []) add(first, "짝 부위", "눈여겨볼 곳", line, extras.pairBasis);
  first.basis = [...new Set(first.rows.flatMap((r) => r.basis.map((x) => x.part)))];

  // Its heading is the kind of person; the parts that pull the same way explain it, the ones that pull
  // the other way are told last as "다른 면".
  const character = { title: "성격", lead: `이 사람은 ${headline}`, body: [], rows: [], basis: traits.basis };
  if (traits.plus.length || traits.minus.length) {
    const text = tellParts(traits, { kind: "side" }) + (traits.minus.length && traits.plus.length ? "\n그래서 한 가지로만 단정하기 어려운 사람입니다." : "");
    add(character, "성격", "기질", text, linksOf(traits));
  }
  if (!alone) partsOf(traits).forEach((x) => seen.add(x));
  (extras.lines ?? []).forEach((line, i) => add(character, "그 밖", "표정과 인상", line, extras.lineBasis?.[i]));

  // 2. work and money. The heading is made from the passage under it (headingOf). The sentence of the
  // kind of person (POLES) only stands in when the page has nothing from the parts to tell.
  if (alone) told.clear();
  const work = pickBoth(entries, "work", entries, "workMinus", told);
  const second = { title: "일과 재물", lead: headingOf("일과 재물", work) ?? `일과 재물에서는 ${em(main.work)}`, body: [], rows: [], basis: [...new Set(partsOf(work))] };
  if (work.plus.length || work.minus.length) {
    add(second, "재물의 흐름", "", tellParts(work, { seen, afterMinus: "들어온 것을 지키는 관리가 관건입니다." }), linksOf(work));
  }
  if (!alone) partsOf(work).forEach((x) => seen.add(x));

  // 3. people and love
  if (alone) told.clear();
  const people = pickBoth(entries, "people", entries, "peopleMinus", told);
  const third = { title: "사람과 사랑", lead: `${alone ? "" : "이어서 "}${headingOf("사람과 사랑", people) ?? `사람과 사랑에서는 ${em(main.love)}`}`, body: [], rows: [], basis: [...new Set(partsOf(people))] };
  if (people.plus.length || people.minus.length) {
    add(third, "관계의 모습", "", tellParts(people, { seen }), linksOf(people));
  }
  if (!alone) partsOf(people).forEach((x) => seen.add(x));

  // 4. the life stages, one passage for each
  const fourth = { title: "시기", lead: "", body: [], rows: [], basis: [] };
  for (const line of extras.ageLines ?? []) add(fourth, "지금의 나이", "선택한 나이대", line, extras.ageBasis);
  if (alone) told.clear();
  let budget = PAGE_PARTS;
  const stagesTold = [];
  for (const [label, field] of [["초년", "early"], ["중년", "mid"], ["말년", "late"]]) {
    if (budget <= 0) break;
    const stage = pickBoth(entries, field, entries, `${field}Minus`, told, 1);
    stage.plus = stage.plus.slice(0, Math.max(0, Math.min(2, budget - stage.minus.length)));
    stage.minus = stage.minus.slice(0, Math.max(0, budget - stage.plus.length));
    if (!stage.plus.length && !stage.minus.length) continue;
    budget -= stage.plus.length + stage.minus.length;
    const open = (n, w, known, id) => (known
      ? `${strong(label)}에는 앞에서 본 ${josa(strong(n, id), "은", "는")} 여기서도 ${josa(w, "이", "가")} 읽힙니다.`
      : `${strong(label)}에는 ${strong(n, id)}에서 ${josa(w, "이", "가")} 읽힙니다.`);
    add(fourth, label, "흐름", tellParts(stage, { seen, open }), linksOf(stage));
    stagesTold.push(label);
    fourth.basis.push(...partsOf(stage));
  }
  fourth.basis = [...new Set(fourth.basis)];
  // The heading names the stages the passages below are about.
  const stageNames = stagesTold.length > 1 ? `${stagesTold.slice(0, -1).join(", ")}과 ${stagesTold.at(-1)}` : stagesTold[0];
  fourth.lead = stageNames ? `${alone ? "" : "그러다 보면 "}시기로는 ${em(stageNames)}에 풀이가 모이는 얼굴입니다.` : `${alone ? "" : "그러다 보면 "}시기로는 ${em(main.stage)}`;

  // 5. who fits
  const fits = (poles.length ? poles.map((p) => FIT[p]) : [EVEN_FIT]);
  const fifth = { title: "잘 맞는 인연", bond: bondOf("fit", fits[0]), lead: `${alone ? "" : "그래서 "}잘 맞는 인연은 ${em(fits[0].desc)} 사람입니다.`, body: [fits[0].why], basis: [] };
  const fitLooks = fits[0].to ? looksOf(fits[0].to) : [];
  if (fitLooks.length) fifth.body.push(`이런 상대는 얼굴에서 ${list(fitLooks)} 쪽에 그 성향이 주로 드러납니다.`);
  if (fits[1]) fifth.body.push(`이에 더해 본인은 ${em(fits[1].desc)} 사람과도 잘 어울립니다. ${fits[1].why}`);

  // 6. who to avoid, and what to watch in oneself
  const clashes = (poles.length ? poles.map((p) => CLASH[p]) : [EVEN_CLASH]);
  const cautions = gather(entries, "caution", 6, told);
  const watch = poles.map((p) => POLES[p].watch).filter(Boolean);
  const sixth = { title: "조심할 인연", bond: bondOf("clash", clashes[0]), lead: `${alone ? "" : "다만 "}${em(clashes[0].desc)} 사람과는 부딪히기 쉽습니다.`, body: [clashes[0].why], basis: cautions.basis };
  const clashLooks = clashes[0].to ? looksOf(clashes[0].to) : [];
  if (clashLooks.length) sixth.body.push(`이런 상대는 얼굴에서 ${list(clashLooks)} 쪽에 그 성향이 주로 드러납니다.`);
  if (clashes[1]) sixth.body.push(`${em(clashes[1].desc)} 사람과도 마찬가지로 부딪히기 쉽습니다. ${clashes[1].why}`);
  const own = [...cautions.items, ...watch].slice(0, 6);
  if (own.length) sixth.body.push(`상대와 별개로, 본인의 얼굴에는 ${josa(list(own), "을", "를")} 조심하라는 풀이가 있습니다.`);

  // closing
  const fitText = em(fits[0].desc);
  const clashText = em(clashes[0].desc);
  // Three short lines instead of one long block, and only the two kinds of person are marked: the
  // headline's own marks are dropped here so that the closing is not bold from end to end.
  const plainHeadline = headline.replace(/[⟦⟧]/g, "");
  const closing = `정리하면 ${plainHeadline}\n${fitText} 사람과 가장 잘 맞고,\n${clashText} 사람과는 거리를 두면 좋습니다.`;

  return { headline, poles, pages: [first, character, second, third, fourth, fifth, sixth], closing };
}
