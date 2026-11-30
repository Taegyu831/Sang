#!/usr/bin/env node
// Writes every finished sentence the reading can build from its word tables into docs/PHRASES.md,
// so that they are read as whole sentences and not as loose words. Run it after any change to
// facets.js, talk/bond.js or the frames in talk/spoken.js, then read what changed (git diff).
// How to read it: docs/PHRASE_CHECK.md.
import { writeFileSync } from "node:fs";
import { FACETS, VARIANTS } from "../dist/facets.js";
import { BOND, INSTEAD } from "../dist/talk/bond.js";
import { FRAMES, LOVE_MANNERS } from "../dist/talk/spoken.js";

const out = ["# 완성 문장 모음", "", "`node tools/phrases.mjs`가 만든 파일. 직접 고치지 않는다."];
const say = (frame, ...args) => frame(...args).replace(/[⟦⟧]/g, "");
const section = (title, lines) => { const unique = [...new Set(lines)]; out.push("", `## ${title} (${unique.length})`, "", ...unique.map((l) => `- ${l}`)); };
const words = (...fields) => [...new Set(Object.entries(FACETS).flatMap(([key, f]) => fields.flatMap((field) => [...(f[field] ?? []), ...(VARIANTS[key]?.[field] ?? [])])))];
const every = (frames, list, ...more) => list.flatMap((w) => frames.map((f) => say(f, w, ...more)));

section("인연: 편한 상대", Object.values(BOND).flatMap(([easy]) => FRAMES.bondFit.map((f) => say(f, "(성격 말)", "○○", easy))));
section("인연: 힘든 순간과 대처", Object.values(BOND).flatMap(([, rough, kind]) => FRAMES.bondRough.map((f, i) => `${say(f, "(부위)", rough)} ${say(FRAMES.bondAdvice[i], INSTEAD[kind])}`)));
section("성격 말: 첫 문장 아래", every(FRAMES.too, words("traits")));
section("성격 말: 한 가지씩", every(FRAMES.one, words("traits")));
section("일: 강점 말하기", words("traits").filter((w) => !["여린 마음", "예민한 감정"].includes(w)).flatMap((w) => FRAMES.seeAlso.map((f) => say(f, "(부위)", w))));
section("성격: 살펴볼 점 말하기", words("caution").flatMap((w) => FRAMES.watch.map((f) => say(f, "(부위)", w))));
section("조언 줄", [...FRAMES.watchAdvice, ...FRAMES.nearAdvice, ...FRAMES.strengthAdvice].map((f) => say(f)));
section("앞 문장과 이어지지 않는 마지막 조언", [...FRAMES.balance, ...FRAMES.ownWay, ...FRAMES.pace, ...FRAMES.build, ...FRAMES.start].map((f) => say(f)));
section("일과 재물", every(FRAMES.workOne, words("work")));
section("사랑", [...every(FRAMES.loveOne, words("people").filter((w) => !LOVE_MANNERS.includes(w))), ...every(FRAMES.mannerOne, words("people").filter((w) => LOVE_MANNERS.includes(w)))]);
section("조심스럽게 말하는 것", every(FRAMES.minus, words("workMinus", "peopleMinus", "earlyMinus", "midMinus", "lateMinus")));
for (const [field, label] of [["early", "젊을 때"], ["mid", "중년"], ["late", "나중"]]) section(`시기: ${label}`, words(field).flatMap((w) => FRAMES.period.map((f) => say(f, label, w))));
writeFileSync(new URL("../docs/PHRASES.md", import.meta.url), `${out.join("\n")}\n`);
console.log(out.filter((l) => l.startsWith("- ")).length, "sentences");
