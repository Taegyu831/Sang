// What the character says, in the voice "~분으로 보여요 → ~을 보니 ~할 수 있어요 → 그래서 ~".
// The substance comes from the app's own readings (facets, the kinds of person, who fits); this file
// only turns it into speech.
// ARTIFICIAL: every sentence frame below is written for this prototype, and so are the pieces of
// advice ("그래서 ..."), which are built around the readings' own cautions. For the team to review.
import { readParts, classifyFaceShape } from "../parts.js";
import { composeStory, sayingsOf } from "../story.js";
import { extrasOf } from "../extras.js";
import { facetsOf, entryKey, VARIANTS, opposed } from "../facets.js";
import { leadOf, weightOf } from "./lead.js";
import { bondOf, INSTEAD } from "./bond.js";
import { FACES } from "./couple.js";

// ARTIFICIAL: names for a visitor who would rather not type one (the team's earlier nickname list).
export const NICKNAMES = ["새벽빛 고래", "다정한 은하", "느긋한 민들레", "반짝이는 조약돌", "수줍은 파도", "용감한 책갈피", "포근한 눈송이", "고요한 등대", "산뜻한 자두", "꿈꾸는 우체통", "말간 초승달", "씩씩한 도토리", "설레는 오솔길", "따스한 모닥불", "총총한 별사탕", "나른한 구름", "단단한 솔방울", "해맑은 물수제비"];
export const anyName = (except = "", random = Math.random) => { const rest = NICKNAMES.filter((n) => n !== except); return rest[Math.floor(random() * rest.length)]; };

export const TOPICS = [
  { id: "self", ask: "나는 어떤 사람?", note: "성격" },
  { id: "work", ask: "일이랑 돈", note: "일과 재물" },
  { id: "love", ask: "사람과 사랑", note: "사람과 사랑" },
  { id: "time", ask: "내 때는 언제?", note: "시기" },
  { id: "bond", ask: "잘 맞는 사람", note: "인연" },
];

/** The particle that fits the last syllable: josa("코", "을", "를") → "코를". */
export function josa(word, withFinal, without) {
  const code = word.trim().replace(/[)\]'"⟦⟧]+$/, "").charCodeAt(word.trim().replace(/[)\]'"⟦⟧]+$/, "").length - 1) - 0xac00;
  return `${word}${code >= 0 && code % 28 === 0 ? without : withFinal}`;
}
const mark = (text) => `⟦${text}⟧`;
const ENDINGS = [[/쪽입니다\./g, "쪽으로 보여요."], [/편입니다\./g, "편으로 보여요."], [/됩니다\./g, "돼요."], [/쉽습니다\./g, "쉬워요."], [/닫힙니다\./g, "닫혀요."], [/길어집니다\./g, "길어져요."], [/또렷해집니다\./g, "또렷해져요."]];
export const soften = (text) => ENDINGS.reduce((t, [from, to]) => t.replace(from, to), text);

/** The part's readings with one wording drawn for the ones that have several (kept for the whole visit). */
function worded(part, random) {
  const facets = facetsOf(part);
  const several = facets && VARIANTS[entryKey(part)];
  if (!several) return facets;
  const drawn = Object.entries(several).map(([field, words]) => [field, [words[Math.floor(random() * words.length)]]]);
  return { ...facets, ...Object.fromEntries(drawn) };
}

/** Takes out of the parts any word that is the opposite of one told before it. */
function agreeing(parts, first) {
  const kept = [...first];
  for (const p of parts) {
    // a copy: the part's readings are the shared table itself
    p.facets = Object.fromEntries(Object.entries(p.facets).map(([field, words]) => [field, words.filter((w) => !opposed(w, kept) && kept.push(w))]));
  }
}
// cautions about the people close by end in looking after them
const NEAR = ["가까운 사이에서 자주 부딪히는 면", "가까운 사이에서 잘 굽히지 않는 면"];
// said of a manner, "따라올" and "기대해 볼" read wrong: these are only seen or felt
const MANNERS = ["소신을 지키며 일하는 신중함", "작은 것까지 챙기는 꼼꼼함", "야무지게 끝맺는 마무리 힘", "섬세하게 다듬는 일 솜씨", "발표에서 돋보이는 말솜씨", "말로 사람을 움직이는 힘", "면접에서 돋보이는 깔끔한 인상"];
// the same for what a part says about people: a heart or a warmth is not something that follows
export const LOVE_MANNERS = ["여러 사람과 편히 어울리는 품", "먼저 쉽게 열리는 마음", "경계 없이 다가가는 다정함", "편하게 곁을 내주는 마음", "가정을 아끼는 따뜻한 마음", "곁을 꾸준히 지키는 마음", "먼저 밀고 나가는 힘"];
// tender sides: said as readings, never as a strength to put forward in the advice
const NOT_STRENGTH = ["여린 마음", "예민한 감정"];

/** Everything needed to answer any question about one face. */
export function readingFor(values, age, content, random = Math.random) {
  const parts = readParts(values, content);
  const extras = extrasOf(values, parts.all, age);
  const story = composeStory(parts.all, classifyFaceShape(values), extras, { alone: true });
  // The standing-out parts first; only parts that lean one way have readings of their own.
  const told = (p) => ({ name: p.name, part: p.part, key: entryKey(p), weight: weightOf(p), facets: worded(p, random) });
  const read = [...parts.top, ...parts.rest].filter((p) => p.dir !== "middle").map(told).filter((p) => p.facets);
  const say = sayingsOf(story.poles);
  // who this is comes from the two parts that stand out (lead.js); work, love, time and the match
  // still come from the kind of person. A face with nothing standing out keeps the kind's words.
  const lead = leadOf(parts.all, content.cards.map((c) => c.id));
  const who = lead?.phrase ?? say.adn;
  // The same parts are explained first, so that the reasons follow from the sentence.
  const named = new Set(lead?.parts.map((p) => p.name));
  const reasons = [...read.filter((p) => named.has(p.name)), ...read.filter((p) => !named.has(p.name))];
  agreeing(reasons, lead?.said.map((x) => x.word) ?? []);
  const said = lead?.said ?? [];
  return { read, reasons, said, order: ordersOf(reasons, said), who, say, poles: story.poles, headline: `${who} 사람` };
}

/** The order work and love take the parts in: one part of the first sentence, so that the answer
 *  carries on from it, then one not named there, so that it brings something new (2026-11-30).
 *  Work carries on from the first of the two and love from the second; the new part is the one that
 *  stands out most and moves least between captures, and love takes another than work took. */
function ordersOf(reasons, said) {
  const leads = said.map((s) => reasons.find((p) => p.name === s.name)).filter(Boolean);
  const taken = new Set();
  return Object.fromEntries(Object.entries(SUBJECTS).map(([topic, { plus }], i) => {
    if (!leads.length) return [topic, reasons];
    const has = (p) => plus.some((f) => p.facets[f]?.length);
    const link = (i ? [...leads].reverse() : leads).find(has);
    // ARTIFICIAL: another region of the face comes before another measure of a region already named
    const rank = (p) => (taken.has(p) ? 2 : 0) + (leads.some((l) => l.part === p.part) ? 1 : 0);
    const fresh = reasons.filter((p) => !leads.includes(p) && has(p)).sort((a, b) => rank(a) - rank(b) || b.weight - a.weight);
    if (fresh[0]) taken.add(fresh[0]);
    const first = [link, fresh[0]].filter(Boolean);
    return [topic, [...first, ...fresh.slice(1), ...reasons.filter((p) => !first.includes(p) && !fresh.includes(p))]];
  }));
}

/** Parts that have something for these fields, with what they say there. */
function pick(read, fields, count, used) {
  const out = [];
  for (const p of read) {
    const items = [...new Set(fields.flatMap((f) => p.facets[f] ?? []))].filter((i) => !used.has(i));
    if (!items.length) continue;
    items.slice(0, 2).forEach((i) => used.add(i));
    out.push({ ...p, items: items.slice(0, 2) });
    if (out.length === count) break;
  }
  return out;
}
// ARTIFICIAL: several wordings for the same thing, so that visitors with similar faces do not hear
// the same sentences. Only the wording differs: what is said, how carefully it is said ("~수 있어요",
// "~보여요") and the order of the ⟦marked⟧ words stay the same, because the notebook keeps those words.
export const FRAMES = {
  self: [
    (who, x) => `${who}님은 ${x} 분으로 보여요.`,
    (who, x) => `제가 보기에 ${who}님은 ${x} 분 같아요.`,
    (who, x) => `한마디로 ${who}님은 ${x} 분으로 읽혀요.`,
    (who, x) => `첫눈에 ${who}님은 ${x} 분처럼 보여요.`,
  ],
  // under the first sentence, which has already said the word: where it was read, then what else
  from: [
    (word, part) => `${josa(word, "은", "는")} ${part}에서 읽었어요.`,
    (word, part) => `${josa(word, "은", "는")} ${part}에서 보였어요.`,
    (word, part) => `${josa(word, "은", "는")} ${josa(part, "을", "를")} 보고 말씀드린 거예요.`,
  ],
  too: [
    (a) => `${a}도 함께 느껴질 수 있어요.`,
    (a) => `${a}도 있을 수 있어요.`,
    (a) => `${a}도 엿보일 수 있어요.`,
  ],
  // the openings of work and love name only the subject: what is said comes from the parts that follow
  work: [() => "돈과 일을 볼게요.", () => "일 이야기를 해 볼게요.", () => "이번엔 돈과 일이에요.", () => "일과 재물을 짚어 볼게요."],
  love: [() => "사랑 쪽을 볼게요.", () => "마음 이야기를 해 볼게요.", () => "사람 만나는 모습을 볼게요.", () => "이번엔 사람과 사랑이에요."],
  time: [
    (who, s) => `${who}님은 흐름으로 보면 ${s}`,
    (who, s) => `시기를 짚어 보면, ${who}님은 ${s}`,
    (who, s) => `${who}님의 흐름은요, ${s}`,
    (who, s) => `길게 놓고 보면, ${who}님은 ${s}`,
  ],
  /** "코를 보니": how a part is brought up. */
  seen: [
    (n) => `${josa(n, "을", "를")} 보니`,
    (n) => `${josa(n, "을", "를")} 살펴보니`,
    (n) => `${josa(n, "을", "를")} 보면`,
    (n) => `${josa(n, "을", "를")} 짚어 보면`,
  ],
  also: ["또", "그리고", "여기에", "하나 더,"],
  but: ["다만", "한 가지,", "그런데", "그래도"],
  one: [
    (a) => `${josa(a, "이", "가")} 엿보일 수 있어요.`,
    (a) => `${josa(a, "이", "가")} 보일 수 있어요.`,
    (a) => `${josa(a, "이", "가")} 느껴질 수 있어요.`,
    (a) => `${josa(a, "이", "가")} 있는 편일 수 있어요.`,
  ],
  two: [
    (a, b) => `${josa(a, "이", "가")} 보이고, ${b}도 함께 느껴질 수 있어요.`,
    (a, b) => `${josa(a, "과", "와")} ${josa(b, "이", "가")} 함께 보일 수 있어요.`,
    (a, b) => `${josa(a, "과", "와")} 더불어 ${josa(b, "이", "가")} 있을 수 있어요.`,
    (a, b) => `${a}도, ${b}도 엿보일 수 있어요.`,
  ],
  // what a part says about work is mostly a result ("성공", "재물운"), not a temperament, so it has its
  // own wordings: "있는 편" fits a person's manner and reads wrong after these.
  workOne: [
    (a) => `${josa(a, "이", "가")} 보일 수 있어요.`,
    (a) => `${josa(a, "을", "를")} 기대해 볼 수 있어요.`,
    (a) => `${josa(a, "이", "가")} 따라올 수 있어요.`,
  ],
  workTwo: [
    (a, b) => `${josa(a, "과", "와")} ${josa(b, "이", "가")} 함께 보일 수 있어요.`,
    (a, b) => `${josa(a, "과", "와")} ${josa(b, "을", "를")} 함께 기대해 볼 수 있어요.`,
    (a, b) => `${a}도, ${b}도 따라올 수 있어요.`,
  ],
  mannerOne: [
    (a) => `${josa(a, "이", "가")} 보일 수 있어요.`,
    (a) => `${josa(a, "이", "가")} 느껴질 수 있어요.`,
  ],
  mannerTwo: [
    (a, b) => `${josa(a, "과", "와")} ${josa(b, "이", "가")} 함께 보일 수 있어요.`,
    (a, b) => `${a}도, ${b}도 느껴질 수 있어요.`,
  ],
  // what a part says about people is also mostly a thing that may come ("사람을 끄는 매력"), like work above
  loveOne: [
    (a) => `${josa(a, "이", "가")} 보일 수 있어요.`,
    (a) => `${josa(a, "이", "가")} 따라올 수 있어요.`,
    (a) => `${josa(a, "이", "가")} 느껴질 수 있어요.`,
  ],
  loveTwo: [
    (a, b) => `${josa(a, "과", "와")} ${josa(b, "이", "가")} 함께 보일 수 있어요.`,
    (a, b) => `${a}도, ${b}도 따라올 수 있어요.`,
  ],
  minus: [
    (a) => `${josa(a, "은", "는")} 조금 살펴볼 필요가 있어 보여요.`,
    (a) => `${josa(a, "은", "는")} 한 번쯤 챙겨 보면 좋겠어요.`,
    (a) => `${josa(a, "은", "는")} 마음에 담아 두면 좋을 수 있어요.`,
    (a) => `${josa(a, "은", "는")} 조금 신경 써 두면 좋아 보여요.`,
  ],
  // what to watch is first said as a reading, and the advice follows in its own line (2026-11-30):
  // "그래서" right after the good things read as if it followed from them
  watch: [
    (part, x) => `한편 ${part}에서는 ${x}도 읽혀요.`,
    (part, x) => `그런데 ${part}에서는 ${x}도 보일 수 있어요.`,
  ],
  // "그래서" and "그러니" take up the line right before; the page sets the last line of an answer apart
  watchAdvice: [
    () => "그래서 이 점은 가끔 돌아보면 좋을 수 있어요.",
    () => "그러니 이런 면은 한 번씩 살펴보면 좋겠어요.",
    () => "그래서 이 점은 미리 알아 두면 좋을 수 있어요.",
  ],
  nearAdvice: [
    () => "그래서 곁의 사람들을 한 번 더 신경 써서 챙겨 주면 좋을 수 있어요.",
    () => "그러니 곁의 사람들을 더 살뜰히 챙겨 주면 좋을 수 있어요.",
  ],
  // advice that does not follow from the line before it starts with "끝으로" (2026-11-30)
  balance: [
    () => "끝으로, 지금의 균형을 편하게 지켜 가면 좋을 수 있어요.",
  ],
  // work: the strength is brought up first, then the advice about it
  seeAlso: [(part, a) => `여기에 ${part}에서는 ${a}도 보여요.`],
  strengthAdvice: [
    () => "그래서 이 강점을 살릴 수 있는 자리를 고르면 좋을 수 있어요.",
    () => "그러니 이 강점을 쓸 기회가 많은 쪽을 눈여겨보면 좋을 수 있어요.",
  ],
  ownWay: [
    () => "끝으로, 내 방식이 통하는 자리를 고르면 좋을 수 있어요.",
  ],
  pace: [
    () => "끝으로, 상대의 속도를 잘 살펴 맞춰 가면 좋을 수 있어요.",
    () => "끝으로, 상대의 속도를 살피며 함께 걸어가면 좋을 수 있어요.",
  ],
  period: [
    (label, a) => `${label}에는 ${josa(a, "이", "가")} 따를 수 있어요.`,
    (label, a) => `${label}에 ${josa(a, "이", "가")} 찾아올 수 있어요.`,
    (label, a) => `${label}에는 ${josa(a, "이", "가")} 보일 수 있어요.`,
    (label, a) => `${label}에 ${josa(a, "이", "가")} 함께할 수 있어요.`,
  ],
  evenTime: [
    () => "어느 한 시기에 크게 몰리지 않고 고르게 흘러갈 수 있어요.",
    () => "특별히 한 때에 쏠리기보다 두루 이어질 수 있어요.",
  ],
  build: [
    () => "끝으로, 지금 할 수 있는 것부터 차근차근 쌓아 두면 좋을 수 있어요.",
    () => "끝으로, 서두르기보다 하나씩 준비해 두면 좋을 수 있어요.",
    () => "끝으로, 지금의 작은 준비를 이어 가면 좋을 수 있어요.",
  ],
  // 인연 from the two parts of the first sentence (bond.js)
  bondFit: [
    (word, who, x) => `${josa(word, "이", "가")} 돋보이는 ${who}님은 ${x} 사람과 편할 수 있어요.`,
    (word, who, x) => `${josa(word, "이", "가")} 돋보이는 ${who}님은 ${x} 사람을 만나면 편할 수 있어요.`,
    (word, who, x) => `${josa(word, "이", "가")} 돋보이는 ${who}님 곁에는 ${x} 사람이 잘 어울릴 수 있어요.`,
  ],
  // the hard moment comes from the second standing-out part, so that part is named first
  bondRough: [
    (part, x) => `그런데 ${josa(part, "을", "를")} 보면, ${x}는 힘들어질 수 있어요.`,
    (part, x) => `다만 ${josa(part, "을", "를")} 보면, ${x}는 마음이 지칠 수 있어요.`,
  ],
  bondAdvice: [(how) => `그러니 그럴 땐 ${how} 좋을 수 있어요.`, (how) => `그래서 그럴 땐 ${how} 도움이 될 수 있어요.`],
  fit: [
    (who, x) => `${who}님은 ${x} 사람과 잘 맞는 분으로 보여요.`,
    (who, x) => `${who}님 곁에는 ${x} 사람이 잘 어울려 보여요.`,
    (who, x) => `${who}님과 합이 좋아 보이는 건 ${x} 사람이에요.`,
    (who, x) => `${who}님은 ${x} 사람을 만나면 잘 맞을 수 있어요.`,
  ],
  clash: [
    (x, why) => `반대로 ${x} 사람과는 부딪힐 수 있어요. ${why}`,
    (x, why) => `한편 ${x} 사람과는 삐걱거릴 수 있어요. ${why}`,
    (x, why) => `조심할 쪽도 있어요. ${x} 사람과는 엇갈릴 수 있어요. ${why}`,
  ],
  start: [
    () => "끝으로, 처음에는 서로의 속도부터 맞춰 보면 좋을 수 있어요.",
    () => "끝으로, 초반에는 서로의 걸음을 천천히 맞춰 보면 좋을 수 있어요.",
  ],
};
/** One of a list, not the same one again until all were used (per reading, so per visitor). */
export function draw(reading, key, list, random = Math.random) {
  const bags = (reading.bags ??= {});
  if (!bags[key]?.length) bags[key] = [...list];
  return bags[key].splice(Math.min(bags[key].length - 1, Math.floor(random() * bags[key].length)), 1)[0];
}

// where each subject finds its words in a part's readings, and the sentence for a face that has none
const SUBJECTS = {
  work: { plus: ["work"], minus: ["workMinus"], wordings: ["workOne", "workTwo"], plain: "work" },
  love: { plus: ["people"], minus: ["peopleMinus"], wordings: ["loveOne", "loveTwo"], plain: "love" },
};
/** The parts a subject speaks about, in its own order (ordersOf). A face whose parts say
 *  nothing about it is told by the temperament of other parts than the first topic explains. */
function toldOf(reading, topic, used) {
  const { plus, minus, wordings } = SUBJECTS[topic];
  const parts = pick(reading.order[topic], plus, 2, used);
  const low = pick(reading.reasons, minus, 1, used)[0] ?? null;
  if (parts.length) return { parts, low, wordings };
  const rest = reading.reasons.length > 3 ? reading.reasons.slice(2) : reading.reasons;
  // something good is always said before anything to watch
  return { parts: pick(rest, ["traits"], 2, used), low, wordings: ["one", "two"] };
}

/** Whom this face would be easy with (from the first of the two parts) and what would be hard (from
 *  the second, or the same one when there is only one). Null when no part stands out. */
function bondFor(reading) {
  const found = reading.said.map(({ name, word }) => ({ name, word, entry: bondOf(reading.reasons.find((r) => r.name === name)?.key ?? "") })).filter((f) => f.entry);
  if (!found.length) return null;
  const [[easy], [, rough, kind]] = [found[0].entry, found.at(-1).entry];
  const roughPart = found.at(-1).name.replace(/^(?:살짝|꽤) /, "");
  const [, , , face, trait] = found[0].entry;
  return { word: found[0].word, easy, rough, roughPart, instead: INSTEAD[kind], face, trait };
}
/** "... 사람": the partner as the card and the picture name them. */
export const fitOf = (reading) => `${bondFor(reading)?.easy ?? reading.say.fit.desc} 사람`;

/** The feature the partner's picture shows and the word read from it, or null (nothing stands out). */
export const partnerFaceOf = (reading) => {
  const bond = bondFor(reading);
  return bond ? { key: bond.face, name: FACES[bond.face].ko, trait: bond.trait } : null;
};

/** The one thing to watch that the first subject ends on. */
const cautionOf = (reading, used = new Set()) => pick(reading.reasons, ["caution"], 1, used)[0] ?? null;

/** The answer to one topic: sentences to say, and a few words for the notebook. */
export function answer(reading, topic, who, random = Math.random) {
  const { read, say } = reading;
  const used = new Set();
  const lines = [];
  const frame = (key, ...args) => draw(reading, key, FRAMES[key], random)(...args);
  const word = (key) => draw(reading, key, FRAMES[key], random);
  const seen = (p) => frame("seen", mark(p.name).replace(/^⟦(?:살짝 |꽤 )/, "⟦"));
  /** One or two things read from a part. */
  const told = (p, k, [one, two]) => {
    const [a, b] = p.items;
    // work later says "여기에" itself (seeAlso), so it does not link its parts with it
    let link = k ? word("also") : "";
    while (topic === "work" && link === "여기에") link = word("also");
    const lead = k ? `${link} ` : "";
    const manner = (one === "workOne" && p.items.some((x) => MANNERS.includes(x))) || (one === "loveOne" && p.items.some((x) => LOVE_MANNERS.includes(x)));
    return `${lead}${seen(p)} ${b ? frame(manner ? "mannerTwo" : two, mark(a), mark(b)) : frame(manner ? "mannerOne" : one, mark(a))}`;
  };
  const minus = (p) => `${word("but")} ${seen(p)} ${frame("minus", mark(p.items[0]))}`;
  const bareName = (p) => mark(p.name.replace(/^(?:살짝|꽤) /, ""));
  /** The closing lines of the first subject: the thing to watch as a reading, then the advice. */
  const caution = () => {
    const c = cautionOf(reading, used);
    if (!c) return [frame("balance")];
    return [frame("watch", bareName(c), mark(c.items[0])), frame(NEAR.includes(c.items[0]) ? "nearAdvice" : "watchAdvice")];
  };
  /** Says what the parts have for these fields and returns the parts that were spoken about. */
  const body = (fields, minusFields, from = read, wordings = ["one", "two"]) => {
    const plus = pick(from, fields, 2, used);
    plus.forEach((p, i) => lines.push(told(p, i, wordings)));
    const low = minusFields ? pick(from, minusFields, 1, used)[0] : null;
    if (low) lines.push(minus(low));
    return low ? [...plus, low] : plus;
  };
  if (topic === "self") {
    lines.push(frame("self", who, mark(reading.who)));
    // the two words of that sentence are explained one by one, so that saying them again is the reason
    for (const { name, word } of reading.said) {
      const part = reading.reasons.find((r) => r.name === name);
      if (!part) continue;
      reading.said.forEach((s) => used.add(s.word));
      const other = part.facets.traits.find((t) => !used.has(t));
      if (other) used.add(other);
      const bare = mark(name.replace(/^(?:살짝|꽤) /, ""));
      lines.push(other ? `${frame("from", mark(word), bare)} ${frame("too", mark(other))}` : frame("from", mark(word), bare));
    }
    const explained = lines.length - 1;
    // fewer than two (a face with little standing out): other parts are told the usual way
    if (explained < 2) pick(reading.reasons.filter((r) => !reading.said.some((s) => s.name === r.name)), ["traits"], 2 - explained, used)
      .forEach((p, i) => lines.push(told(p, i + explained, ["one", "two"])));
    lines.push(...caution());
  } else if (SUBJECTS[topic]) {
    const { parts, low, wordings } = toldOf(reading, topic, used);
    parts.forEach((p, i) => lines.push(told(p, i, wordings)));
    if (low) lines.push(minus(low));
    // the opening and the first thing read are one breath
    if (lines.length) lines[0] = `${frame(topic)} ${lines[0]}`;
    else lines.push(`${frame(topic)} ${who}님은 ${soften(say[SUBJECTS[topic].plain])}`);
    // a thing to watch is already advice: the answer ends on it, with nothing hung after it
    if (!low && topic === "love") lines.push(frame("pace"));
    else if (!low) {
      // the advice names a temperament of a part just spoken about: that is something one can put to
      // use. Not one the first subject has said already (its two words and what it added to them).
      const first = new Set(reading.said.map((s) => s.word));
      for (const { name } of reading.said) first.add(reading.reasons.find((r) => r.name === name)?.facets.traits.find((t) => !first.has(t)));
      // nor one said a moment ago: "여기에 ...도 보여요" brings something not heard yet
      const fits = (t) => !first.has(t) && !used.has(t) && !NOT_STRENGTH.includes(t);
      const from = [...parts].reverse().find((p) => (p.facets.traits ?? []).some(fits)); // the new part first
      if (from) lines.push(frame("seeAlso", bareName(from), mark(from.facets.traits.find(fits))), frame("strengthAdvice"));
      else lines.push(frame("ownWay"));
    }
  } else if (topic === "time") {
    lines.push(frame("time", who, soften(say.stage)));
    let any = 0;
    for (const [label, field] of [["젊을 때", "early"], ["중년", "mid"], ["나중", "late"]]) {
      const p = pick(read, [field], 1, new Set())[0];
      if (!p) continue;
      any += 1;
      lines.push(`${seen(p)} ${frame("period", label, mark(p.items[0]))}`);
    }
    if (!any) lines.push(frame("evenTime"));
    lines.push(frame("build"));
  } else if (bondFor(reading)) {
    const { word, easy, rough, roughPart, instead } = bondFor(reading);
    lines.push(frame("bondFit", mark(word), who, mark(easy)));
    lines.push(frame("bondRough", mark(roughPart), mark(rough)));
    lines.push(frame("bondAdvice", instead));
  } else {
    // a face with nothing standing out: the kind of person
    lines.push(frame("fit", who, mark(say.fit.desc)));
    lines.push(soften(say.fit.why));
    lines.push(frame("clash", mark(say.clash.desc), soften(say.clash.why)));
    lines.push(frame("start"));
  }
  const bond = bondFor(reading);
  const memo = topic === "bond" ? [`찰떡: ${fitOf(reading)}`, `조심: ${bond ? bond.rough : `${say.clash.desc} 사람`}`] : [...lines.join(" ").matchAll(/⟦([^⟧]+)⟧/g)].map((m) => m[1]).slice(0, 4);
  if (topic === "self") memo[0] = reading.headline;
  return { lines, memo };
}

/** What the card says about the visitor: the same readings as the answers, gathered on one page. */
export function profileOf(reading) {
  // the headline's parts come first, so that the tags and the list under it bear it out
  const { reasons, say } = reading;
  const traits = [...new Set(reasons.flatMap((p) => p.facets.traits ?? []))].slice(0, 5);
  const parts = reasons.slice(0, 3).map((p) => p.name.replace(/^(?:살짝|꽤) /, ""));
  // the card says what was heard: the good things read from the parts, or the plain sentence
  const heard = (topic) => toldOf(reading, topic, new Set()).parts.flatMap((p) => p.items).join(", ") || soften(say[SUBJECTS[topic].plain]);
  const rows = [
    ["눈에 띄는 곳", parts.join(", ")],
    ["일할 때", heard("work")],
    ["사랑할 때", heard("love")],
    ["흐름", soften(say.stage)],
    ["잘 맞는 사람", [fitOf(reading), partnerFaceOf(reading)?.name].filter(Boolean).join(" · ")],
    ["살펴볼 점", cautionOf(reading)?.items[0]],
  ].filter(([, text]) => text);
  return { headline: reading.headline, traits, rows };
}
