import { StableCapture, relaxer, tierOptions, RELAX, troubleVoice, VOICE, centreSquare, fromSquare, easedFace } from "../dist/capture.js";
import { BOND, INSTEAD, bondOf } from "../dist/talk/bond.js";
import { FACES } from "../dist/talk/couple.js";
import { FACETS, VARIANTS, OPPOSITES } from "../dist/facets.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CALIBRATION } from "../dist/calibration.js";
import { sayingsOf, POLE_IDS } from "../dist/story.js";
import { TOPICS, answer, readingFor, soften, josa, FRAMES, profileOf, partnerFaceOf } from "../dist/talk/spoken.js";

const content = JSON.parse(readFileSync(new URL("../dist/parts.json", import.meta.url)));

test("every sentence about a kind of person is turned into speech", () => {
  for (const poles of [[], ...POLE_IDS.map((p) => [p])]) {
    const s = sayingsOf(poles);
    for (const text of [s.work, s.love, s.stage, s.fit.why, s.clash.why]) assert.doesNotMatch(soften(text), /니다/, soften(text));
  }
});

test("particles follow the last syllable", () => {
  assert.equal(josa("코", "을", "를"), "코를");
  assert.equal(josa("⟦꽤 큰 입⟧", "을", "를"), "⟦꽤 큰 입⟧을");
});

test("answers for many faces are complete spoken sentences", () => {
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 400; i += 1) {
    const values = Object.fromEntries(Object.entries(CALIBRATION).map(([k, c]) => [k, c.center + (random() - 0.5) * (i % 2 ? 6 : 1) * c.scale]));
    const reading = readingFor(values, 20, content);
    for (const t of TOPICS) {
      const { lines } = answer(reading, t.id, "새벽빛 고래", random);
      assert.ok(lines.length >= 2, t.id);
      for (const line of lines) {
        assert.doesNotMatch(line, /undefined|니다|⟦⟧/, line);
        assert.match(line, /요\.$/, line);
      }
    }
  }
});

test("only the wording changes: the kept words are the same whichever wording is drawn", () => {
  for (let i = 0; i < 200; i += 1) {
    let seed = i + 1;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const values = Object.fromEntries(Object.entries(CALIBRATION).map(([k, c]) => [k, c.center + (random() - 0.5) * 6 * c.scale]));
    for (const t of TOPICS) {
      const marks = (pick) => { const { lines, memo } = answer(readingFor(values, 20, content, () => 0), t.id, "가", pick); return JSON.stringify([memo, lines.join(" ").match(/⟦[^⟧]+⟧/g), lines.length]); };
      const first = marks(() => 0);
      assert.equal(marks(() => 0.999999), first);
      assert.equal(marks(random), first);
    }
  }
});

test("one visitor hears each wording once before any comes again", () => {
  const reading = readingFor(Object.fromEntries(Object.entries(CALIBRATION).map(([k, c]) => [k, c.center + c.scale * 2])), 20, content);
  const said = [0, 1, 2, 3].map(() => answer(reading, "work", "가").lines[0]);
  assert.equal(new Set(said).size, FRAMES.work.length);
  assert.ok([...FRAMES.watchAdvice, ...FRAMES.nearAdvice, ...FRAMES.strengthAdvice].every((f) => /^(그래서|그러니)/.test(f())));
  assert.ok([...FRAMES.balance, ...FRAMES.ownWay, ...FRAMES.pace, ...FRAMES.build, ...FRAMES.start].every((f) => /^끝으로, /.test(f())));
});

test("one visit never hears both of a pair of opposites, and the shared table is left as it was", () => {
  const before = JSON.stringify(FACETS);
  let seed = 3;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 400; i += 1) {
    const values = Object.fromEntries(Object.entries(CALIBRATION).map(([k, c]) => [k, c.center + (random() - 0.5) * 7 * c.scale]));
    const reading = readingFor(values, 20, content, random);
    const marks = TOPICS.filter((t) => t.id !== "bond").flatMap((t) => [...answer(reading, t.id, "가", random).lines.join(" ").matchAll(/⟦([^⟧]+)⟧/g)].map((m) => m[1]));
    for (const [a, b] of OPPOSITES) assert.ok(!(marks.includes(a) && marks.includes(b)), `${a} / ${b}: ${marks.join()}`);
    const watch = profileOf(reading).rows.find(([label]) => label === "살펴볼 점");
    if (watch) assert.ok(answer(reading, "self", "가").lines.at(-2).includes(`⟦${watch[1]}⟧`), watch[1]);
  }
  assert.equal(JSON.stringify(FACETS), before);
});

test("every part that can be named has a partner, and the card names the one that was told", () => {
  for (const [key, f] of Object.entries(FACETS)) if (f.traits?.length) assert.ok(bondOf(key), key);
  for (const entry of Object.values(BOND)) assert.ok(INSTEAD[entry[2]], entry.join());
  const values = Object.fromEntries(Object.entries(CALIBRATION).map(([k, c]) => [k, c.center]));
  values.mouthLift -= 2.2 * CALIBRATION.mouthLift.scale;
  const reading = readingFor(values, 20, content);
  const said = answer(reading, "bond", "가").lines.join(" ");
  const fit = Object.fromEntries(profileOf(reading).rows)["잘 맞는 사람"];
  const [easy, , , face, trait] = BOND["mouthLift.low"];
  assert.equal(fit, `${easy} 사람 · ${FACES[face].ko}`);
  assert.deepEqual(partnerFaceOf(reading), { key: face, name: FACES[face].ko, trait });
  assert.ok(reading.said.some(({ name }) => said.includes(`⟦${name.replace(/^(?:살짝|꽤) /, "")}⟧`) && /보면, ⟦/.test(said)), said); // the hard moment names its part
  // every partner's face is one the picture knows, and its word is one the readings give that part
  for (const [key, [, , , part, word]] of Object.entries(BOND)) assert.ok(FACES[part] && [...(FACETS[part].traits ?? []), ...(FACETS[part].people ?? [])].includes(word), `${key} ${part} ${word}`);
  assert.ok(said.includes(`⟦${BOND["mouthLift.low"][0]}⟧`) && said.includes(`⟦${BOND["mouthLift.low"][1]}⟧`), said);
});

test("the card describes the visitor from the readings", () => {
  for (const k of [-2, 0, 2]) {
    const me = profileOf(readingFor(Object.fromEntries(Object.entries(CALIBRATION).map(([n, c]) => [n, c.center + c.scale * k])), 20, content));
    assert.match(me.headline, /사람$/);
    assert.ok(me.rows.length >= 4);
    assert.doesNotMatch(JSON.stringify(me), /undefined|니다|⟦/);
  }
});

test("the first sentence comes from the two parts that stand out and keeps its order", () => {
  const face = (more) => ({ ...Object.fromEntries(Object.entries(CALIBRATION).map(([n, c]) => [n, c.center])), ...more });
  const off = (key, k) => CALIBRATION[key].center + CALIBRATION[key].scale * k;
  const a = readingFor(face({ mouthLift: off("mouthLift", -1.8), fwhr: off("fwhr", 1.5) }), 20, content);
  const b = readingFor(face({ mouthLift: off("mouthLift", -1.4), fwhr: off("fwhr", 2.2), eyeTilt: off("eyeTilt", 1.2) }), 20, content);
  assert.equal(a.headline, b.headline); // which of the two is stronger, and a weak unsteady part, change nothing
  assert.match(a.headline, /(과|와) .+(이|가) 돋보이는 사람$/);
  assert.equal(profileOf(a).headline, a.headline);
  const said = answer(a, "self", "가");
  assert.ok(said.lines[0].includes(`⟦${a.who}⟧`));
  assert.equal(said.memo[0], a.headline);
  assert.deepEqual(a.reasons.slice(0, 2).map((p) => p.part).length, 2);
  assert.ok(a.reasons.slice(0, 2).every((p) => a.who.includes(p.facets.traits[0])));
  // each word of the sentence is then explained by the part it came from, in the same order
  for (const [i, { name, word }] of a.said.entries()) {
    const line = said.lines[i + 1];
    assert.ok(line.startsWith(`⟦${word}⟧`) && line.includes(name.replace(/^(?:살짝|꽤) /, "")), line);
    assert.equal(said.lines.slice(1).join(" ").split(`⟦${word}⟧`).length, 2); // once below the sentence
  }
  const plain = readingFor(face({}), 20, content); // nothing stands out: the kind of person speaks
  assert.equal(plain.headline, `${plain.say.adn} 사람`);
});

test("work results get their own wordings and the advice names a temperament", () => {
  const values = Object.fromEntries(Object.entries(CALIBRATION).map(([k, c]) => [k, c.center]));
  values.eyeSize = CALIBRATION.eyeSize.center - 2.2 * CALIBRATION.eyeSize.scale;
  for (let i = 0; i < 40; i++) {
    const text = answer(readingFor(values, 20, content), "work", "가").lines.join(" ");
    assert.ok(!/성공⟧(이|을) (있는|살릴|앞세워|통하는)/.test(text), text);
    assert.ok(!text.includes("있는 편일 수"), text);
    assert.ok(text.includes("⟦끈기⟧"), text); // the first two of this part's traits are said by the first subject
  }
});

test("people readings are not told as a manner, and the work opening does not repeat itself", () => {
  const values = Object.fromEntries(Object.entries(CALIBRATION).map(([k, c]) => [k, c.center]));
  values.mouthLift = CALIBRATION.mouthLift.center + 2.2 * CALIBRATION.mouthLift.scale;
  for (let i = 0; i < 40; i++) {
    const love = answer(readingFor(values, 20, content), "love", "가").lines.join(" ");
    assert.ok(!love.includes("사람을 끄는 매력⟧ 같은 면") && !love.includes("사람을 끄는 매력⟧이 있는 편"), love);
    // work and love start at once with what a part says, under an opening that names only the subject
    const reading = readingFor(values, 20, content);
    for (const topic of ["work", "love"]) {
      const first = answer(reading, topic, "가").lines[0];
      assert.ok(!first.includes(reading.say[topic].slice(0, 12)) && /을 |를 /.test(first), first);
    }
    const rows = Object.fromEntries(profileOf(reading).rows);
    const heard = answer(reading, "love", "가").lines.join(" ");
    assert.ok(rows["사랑할 때"].split(", ").every((w) => heard.includes(`⟦${w}⟧`)), `${rows["사랑할 때"]} / ${heard}`);
  }
});

test("every wording of a work reading can be drawn, and a visit keeps the one it drew", () => {
  for (const [key, fields] of Object.entries(VARIANTS)) {
    for (const [field, words] of Object.entries(fields)) assert.equal(FACETS[key][field][0], words[0], key);
  }
  const values = Object.fromEntries(Object.entries(CALIBRATION).map(([k, c]) => [k, c.center]));
  values.mouthFace = CALIBRATION.mouthFace.center - 2.5 * CALIBRATION.mouthFace.scale;
  const heard = new Set();
  for (const r of [0, 0.5, 0.99]) {
    const reading = readingFor(values, 20, content, () => r);
    const say = () => VARIANTS["mouthFace.low"].work.filter((w) => answer(reading, "work", "가").lines.join(" ").includes(w));
    const first = say();
    assert.equal(first.length, 1);
    assert.deepEqual(say(), first);
    heard.add(first[0]);
  }
  assert.equal(heard.size, 3);
});

test("그래서 follows only the line it takes up, in every subject", () => {
  let seed = 11;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const of = (key, line) => FRAMES[key].some((f) => f() === line);
  for (let i = 0; i < 1500; i += 1) {
    const values = Object.fromEntries(Object.entries(CALIBRATION).map(([k, c]) => [k, c.center + (random() - 0.5) * (i % 2 ? 7 : 2) * c.scale]));
    const reading = readingFor(values, 20, content, random);
    for (const t of TOPICS) {
      const { lines } = answer(reading, t.id, "가", random);
      lines.forEach((line, k) => {
        if (!/^(그래서|그러니)/.test(line)) return;
        const before = lines[k - 1] ?? "";
        assert.equal(k, lines.length - 1, lines.join("\n"));
        if (of("strengthAdvice", line)) assert.match(before, /^여기에 .+도 보여요\.$/);
        else if (of("watchAdvice", line) || of("nearAdvice", line)) assert.match(before, /^(한편|그런데) .+(읽혀요|보일 수 있어요)\.$/);
        else assert.match(before, /^(그런데|다만) .+(힘들어질|지칠) 수 있어요\.$/);
      });
    }
  }
});

test("work and love carry on from one part of the first sentence and add another", () => {
  let seed = 13;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 600; i += 1) {
    const values = Object.fromEntries(Object.entries(CALIBRATION).map(([k, c]) => [k, c.center + (random() - 0.5) * 6 * c.scale]));
    const reading = readingFor(values, 20, content, random);
    const lead = reading.said.map((s) => s.name);
    for (const [topic, field] of [["work", "work"], ["love", "people"]]) {
      const has = (p) => p.facets[field]?.length;
      const two = reading.order[topic].filter(has).slice(0, 2);
      if (!lead.length || two.length < 2) continue;
      const own = reading.reasons.filter((p) => has(p));
      if (own.some((p) => lead.includes(p.name))) assert.ok(lead.includes(two[0].name), topic);
      if (own.some((p) => !lead.includes(p.name))) assert.ok(two.some((p) => !lead.includes(p.name)), topic);
      assert.equal(new Set(reading.order[topic]).size, reading.reasons.length);
    }
  }
});

test("a capture that does not come along loosens by itself", () => {
  const stuck = relaxer();
  assert.equal(stuck(0, 0), 0);
  assert.equal(stuck(RELAX.windowMs - 1, 0), 0);
  assert.equal(stuck(RELAX.windowMs, 3), 1);
  assert.equal(stuck(RELAX.lastMs, 4), 2);
  const going = relaxer();
  going(0, 0);
  assert.equal(going(RELAX.windowMs, 40), 0);
  assert.equal(going(2 * RELAX.windowMs, 41), 1);
  // a face a little far and a head a little tipped: refused at first, taken later
  const capture = new StableCapture({ maxPitch: 8, minFaceFill: 0.36 });
  const frame = { pose: { yaw: 0, pitch: -15, roll: 0 }, blend: {}, faceFill: 0.3, centerOffset: 0.05 };
  assert.equal(capture.assess(frame).ok, false);
  Object.assign(capture.options, tierOptions(1));
  assert.equal(capture.assess(frame).reason, "far");
  Object.assign(capture.options, tierOptions(2));
  assert.equal(capture.assess(frame).ok, true);
});

test("what is said about a capture follows what is happening now", () => {
  const voice = troubleVoice();
  const run = (from, to, code) => { let said; for (let t = from; t <= to; t += 50) said = voice(t, code); return said; };
  assert.equal(run(0, 900, "none"), null);
  assert.equal(run(950, 2000, "none"), "none");
  assert.equal(run(2050, 4000, "blink"), "blink"); // the old words do not stay
  assert.equal(voice(4050, "far"), "blink"); // one odd frame changes nothing
  assert.equal(run(4100, 4100 + VOICE.holdMs + VOICE.windowMs, null), null);
});

test("the face is looked for in the middle square and lands where it was", () => {
  const crop = centreSquare(1280, 720);
  assert.deepEqual(crop, { x: 280, y: 0, side: 720 });
  assert.equal(centreSquare(720, 1280), null);
  const [p] = fromSquare([{ x: 0.5, y: 0.25, z: 0.1 }], crop, 1280, 720);
  assert.deepEqual([p.x * 1280, p.y * 720, p.z * 1280].map(Math.round), [640, 180, 72]);
});

test("at the end the eyes and the expression no longer hold a capture back", () => {
  const capture = new StableCapture();
  const frame = { pose: { yaw: 0, pitch: 0, roll: 0 }, blend: { eyeBlinkLeft: 0.7, eyeBlinkRight: 0.7 }, faceFill: 0.5, centerOffset: 0 };
  Object.assign(capture.options, tierOptions(1));
  assert.equal(capture.assess(frame).reason, "blink");
  Object.assign(capture.options, tierOptions(2));
  assert.equal(capture.assess(frame).ok, true);
});

test("the phone keeps its framing and eases only the eyes and the expression", () => {
  const capture = new StableCapture({ minFaceFill: 0.2 });
  Object.assign(capture.options, easedFace(capture.options));
  assert.equal(capture.options.minFaceFill, 0.2);
  assert.deepEqual(capture.options.limits, { smile: 0.6, jawOpen: 0.12, blink: 0.8, frown: 0.6 });
});

test("looking down is allowed further than looking up", () => {
  const capture = new StableCapture({ maxPitch: 8, maxPitchDown: 20 });
  const frame = (pitch) => capture.assess({ pose: { yaw: 0, pitch, roll: 0 }, blend: {}, faceFill: 0.5, centerOffset: 0 });
  assert.equal(frame(-18).ok, true);
  assert.equal(frame(-22).reason, "pitch-down");
  assert.equal(frame(12).reason, "pitch-up");
  Object.assign(capture.options, tierOptions(1));
  assert.equal(frame(-24).ok, true);
  assert.equal(frame(22).reason, "pitch-up");
});
