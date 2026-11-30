// The exhibition's readings (spoken.js), or the spicy wording of the same face when the switch
// is on. Which parts are read, and in what order, is the same in both.
import * as mild from "./spoken.js";
import { bondOf } from "./bond.js";
import { HOT, FRAME, hotOf, jabsOf } from "./hot-lines.js";

export const { TOPICS, readingFor, draw, josa, anyName, fitOf, partnerFaceOf } = mild;
export const mood = { hot: false };

const bare = (name) => name.replace(/^(?:살짝|꽤) /, "");
/** The parts that have a spicy line for `field`, in the given order. */
const having = (parts, field, count) => parts.filter((p) => hotOf(p.key)?.[field]).slice(0, count);

export function answer(reading, topic, who, random = Math.random) {
  if (!mood.hot) return mild.answer(reading, topic, who, random);
  const pick = (key, list) => draw(reading, `hot-${key}`, list, random);
  const { reasons, said } = reading;
  const led = said.map((s) => reasons.find((p) => p.name === s.name)).filter(Boolean);
  const order = led.length ? [...led, ...reasons.filter((p) => !led.includes(p))] : reasons;
  const lines = [];
  const about = (p, field) => `⟦${bare(p.name)}⟧, ${hotOf(p.key)[field]}`;
  if (topic === "self") {
    lines.push(pick("self", FRAME.self)(who, reading.who));
    const [a, b = a] = having(order, "good", 2);
    if (a) {
      lines.push(about(a, "good"));
      lines.push(b === a ? hotOf(a.key).bad : `근데 ${about(b, "bad").replace("근데 ", "")}`);
      lines.push(FRAME.selfFix(hotOf(b.key).fix));
    } else lines.push(...FRAME.noBond);
  } else if (topic === "work" || topic === "love") {
    lines.push(pick(topic, FRAME[topic]));
    having(reading.order[topic] ?? order, topic, 2).forEach((p) => lines.push(about(p, topic)));
    lines.push(pick(`${topic}Fix`, FRAME[`${topic}Fix`]));
  } else if (topic === "time") {
    lines.push(pick("time", FRAME.time));
    const seen = new Set();
    for (const field of ["early", "mid", "late"]) {
      const p = order.find((x) => hotOf(x.key)?.[field] && !seen.has(x));
      if (p) { seen.add(p); lines.push(about(p, field)); }
    }
    if (!seen.size) lines.push(FRAME.noTime);
    lines.push(pick("timeFix", FRAME.timeFix));
  } else {
    const found = said.map(({ name }) => ({ name, entry: bondOf(reasons.find((r) => r.name === name)?.key ?? "") })).filter((f) => f.entry);
    if (found.length) {
      const [first, second] = [found[0], found.at(-1)];
      lines.push(FRAME.easy(bare(first.name), first.entry[0]));
      lines.push(FRAME.rough(bare(second.name), second.entry[1]));
      lines.push(FRAME.instead[second.entry[2]]);
    } else lines.push(...FRAME.noBond);
  }
  // the sting goes in just before the closing advice; a face with none for this subject gets none
  // one that ends in words already said ("욕심이 앞서 달려") is passed over
  const heard = lines.join(" ").replace(/[⟦⟧]/g, "");
  const jabs = reasons.flatMap((r) => jabsOf(r.key, topic).filter((line) => !heard.includes(line.slice(-8))).map((line) => (heard.includes(bare(r.name)) ? `게다가 ${line}` : `⟦${bare(r.name)}⟧, ${line}`)));
  if (jabs.length) lines.splice(-1, 0, pick(`jab-${topic}`, jabs));
  return { lines, memo: [] };
}

export function profileOf(reading) {
  const me = mild.profileOf(reading);
  if (!mood.hot) return me;
  const { reasons } = reading;
  const parts = reasons.filter((p) => hotOf(p.key));
  const plain = (line) => line?.replace(/[⟦⟧]/g, "");
  // work and love: the sentence heard first on that subject; the rest in a few words
  const said = (field) => plain(having(reading.order[field] ?? parts, field, 1)[0] && hotOf(having(reading.order[field] ?? parts, field, 1)[0].key)[field]);
  const period = ["late", "mid", "early"].flatMap((f) => parts.map((p) => hotOf(p.key)[f]).filter(Boolean))[0];
  const swap = { "일할 때": said("work"), "사랑할 때": said("love"), "흐름": plain(period ?? "때는 준비한 만큼 와.") };
  const rows = me.rows.map(([label, text]) => (label === "살펴볼 점" ? ["고칠 것", parts[0] ? hotOf(parts[0].key).tag : text] : [label, swap[label] ?? text]));
  return { ...me, rows };
}
export { HOT };
