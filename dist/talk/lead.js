// The first sentence about a face ("X와 Y가 돋보이는") and the card's headline (2026-11-29).
// They are made straight from the two parts that stand out most, not from the four kinds of person
// (story.js): the sum behind the kinds sits close to its limit for many faces, so one person got a
// different sentence on every capture (five captures in a row: four sentences; this way: one).
import { GROUPS, FACE_GROUP, josa } from "../parts.js";
import { facetsOf, opposed } from "../facets.js";

// ARTIFICIAL. How much of a value's difference between people survives a second capture of the same
// person (0..1), estimated from the 61 records of 2026-11-29 grouped by likeness (an estimate: the
// records carry no identity). Recompute when exhibition visitors are in. Missing keys count as 0.8.
export const REPEAT = {
  faceRatio: 0.95, fwhr: 0.96, mouthLift: 0.92, chinWidth: 0.9, philtrumLower: 0.89, symmetry: 0.89, eyeSize: 0.88, mouthFace: 0.87,
  eyeGap: 0.87, upperThird: 0.87, eyeOpen: 0.84, lowerThird: 0.83, middleThird: 0.82, lipRatio: 0.82, jawCheek: 0.77,
  noseWidth: 0.76, foreheadFace: 0.75, lipFull: 0.75, eyeAsym: 0.69, eyeTilt: 0.25,
};
// ARTIFICIAL: how strongly an unsteady value is pushed back, and how many parts the sentence names.
export const REPEAT_POWER = 3;
const PARTS = 2;

/** How much a part card stands out, an unsteady value pushed back. */
export const weightOf = (c) => c.score * (REPEAT[c.key] ?? 0.8) ** REPEAT_POWER;

const groupOf = (id) => [FACE_GROUP, ...GROUPS].find((g) => g.ids.includes(id))?.id ?? id;

/**
 * @param cards   every part card of the face (readParts(...).all)
 * @param order   card ids in their fixed order (parts.json), so that the two words never swap places
 * @returns       { phrase, parts: [card], said: [{ name, word }] } or null when no part leans clearly enough to be named
 */
export function leadOf(cards, order) {
  const seen = new Set();
  const parts = cards
    .filter((c) => c.dir !== "middle" && c.id !== "faceShape" && facetsOf(c)?.traits?.length)
    .sort((a, b) => weightOf(b) - weightOf(a))
    .filter((c) => !seen.has(groupOf(c.id)) && seen.add(groupOf(c.id))) // one per region of the face
    .slice(0, PARTS)
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const words = [];
  const said = []; // which part each word of the sentence came from, in the order of the sentence
  for (const c of parts) {
    // a wording that is itself "A과 B" would read badly next to "과"
    const word = facetsOf(c).traits.find((t) => !words.includes(t) && !/[과와] /.test(t) && !opposed(t, words));
    if (word) { words.push(word); said.push({ name: c.name, word }); }
  }
  if (!words.length) return null;
  const named = words.length > 1 ? `${josa(words[0], "과", "와")} ${words[1]}` : words[0];
  return { phrase: `${josa(named, "이", "가")} 돋보이는`, parts, said };
}
