// The exhibition page: the visitor sits across from a small, serious fortune reader and is led
// through the whole experience as a conversation.
//   start screen -> a short notice -> the master asks age, gender, name, a partner for the last picture (or none)
//   -> guided capture (the picture is ordered) -> thinking -> pick a question (again and again);
//      the couple picture closes the 인연 answer (or comes before the last words if never asked)
//   -> "이제 충분해요" -> the last words -> the card
// Keys: space / enter / down / right = go on, digits = choose, Esc = start over.
// For development: ?dev=1 adds S (a drawn sample face) and ?scene=ask|shoot|menu|read|end with
// &sample=1&topic=self&hold=1. ?collect=off sends nothing, ?couple=off offers no picture, ?strict=0 loosens the capture limits.
// The earlier page is classic.html (its ?debug=1 records samples).
import { h, button, sampleFace, photoCard } from "./kit.js";
import { CLOSING_QUOTE, CLOSING_SPOKEN } from "../closing.js";
import { DEFAULT_COLLECT_ENDPOINT, buildRecord, submitMeasurement, flushQueue } from "../collect.js";
import { DEFAULT_LOG_ENDPOINT, logAttempt, flushLogs } from "../attempt-log.js";
import { DEFAULT_FEEDBACK_ENDPOINT, createPoll, flushFeedback } from "../poll.js";
import { coupleEndpoint, requestCouple } from "./couple.js";
import { qrSvg } from "./qr.js";
import { createCharacter } from "./character.js";
import { createHow } from "./how-view.js";
import { captureFace, stopCamera, prepare as prepareModel, createCue, ASKS, TROUBLE } from "./capture-room.js";
import { TOPICS, answer, readingFor, profileOf, draw, josa, anyName, fitOf, partnerFaceOf, mood } from "./hot-spoken.js";
import { SAY, CHAT as HOT_CHAT, CLOSING as HOT_CLOSING, greet } from "./hot-lines.js";
import { ROOM } from "./room.js";

// ARTIFICIAL: timings (ms).
const T = { type: 30, after: 700, perChar: 42, rise: 200, stuck: 60000, askIdle: 120000, menuIdle: 120000, endIdle: 120000, photoIdle: 120000, pollIdle: 30000, pollThanks: 2500, printTalk: 11000, notice: 3200, closingGap: 1700 };

const params = new URLSearchParams(location.search);
const DEV = params.get("dev") === "1";
const HOLD = DEV && params.has("hold");
const collectParam = params.get("collect");
const COLLECT_ENDPOINT = collectParam === "off" ? "" : collectParam || DEFAULT_COLLECT_ENDPOINT;
const LOG_ENDPOINT = collectParam === "off" || DEV ? "" : DEFAULT_LOG_ENDPOINT; // how each capture went
const FEEDBACK_ENDPOINT = collectParam === "off" || DEV ? "" : DEFAULT_FEEDBACK_ENDPOINT; // the survey
// ARTIFICIAL: the readings themselves go quicker than the small talk (ms; `stay` per letter after
// a sentence has been typed).
const READ = { gesture: 520, write: 16, type: 25, after: 520, stay: 34, guard: 1200 }; // ARTIFICIAL pace. First 700/18/28/600/40, quicker on 2026-11-30, then slower twice that night (now between the two)
// where a press anywhere on the page goes on, as the keys do (not where a picture or the card is being photographed)
const CLICK_ON = ["notice", "ask", "shoot", "read", "end"];
const NAME_MAX = 10;
const isNext = (k) => [" ", "Enter", "ArrowDown", "ArrowRight"].includes(k); // "go on"
// ARTIFICIAL: wordings of the small talk around the readings; one is drawn each time.
const CHAT = {
  look: ["어디 보자...", "자, 한번 볼게요.", "음, 천천히 볼까요.", "오, 어디 봅시다."],
  first: [(p) => `흠, ${josa(p, "이", "가")} 눈에 띄네요.`, (p) => `먼저 ${josa(p, "이", "가")} 보여요.`, (p) => `${p}부터 눈이 가네요.`],
  second: [(p) => `그리고 ${p}도요.`, (p) => `${p}도 봐 둘게요.`, (p) => `${josa(p, "은", "는")} 또 이렇군요.`],
  third: [(p) => `오호, ${p}까지.`, (p) => `마지막으로 ${p}.`, (p) => `${p}도 흥미롭네요.`],
  ready: ["좋아요, 정리됐어요.", "됐어요, 다 읽었어요.", "자, 이제 말씀드릴게요."],
  ask: [(n) => `${n}님, 제일 궁금한 게 뭐예요?`, (n) => `${n}님, 어떤 것부터 볼까요?`, (n) => `${n}님, 먼저 듣고 싶은 걸 골라 주세요.`],
  more: ["또 궁금한 거 있어요?", "또 어떤 게 궁금해요?", "이번엔 무엇을 볼까요?"],
  good: ["좋은 질문이에요.", "그게 궁금했군요.", "어디 한번 볼까요.", "좋아요, 그걸 볼게요."],
};
const SAMPLE_NAME = "홍길동"; // only for the ?dev=1 shortcuts
const COUPLE_ENDPOINT = coupleEndpoint(params);
const stage = document.querySelector("#stage");
let content = null;
const fresh = () => ({ gender: null, age: null, name: null, shared: false, face: null, reading: null, heard: [], partner: "", couple: null });
let visitor = fresh();
let master = null;
let host = null; // the one waving on the start screen
let toggle = null;
/** What the master says, in the voice of the switch. */
const tone = (line) => (mood.hot ? SAY[line] ?? line : line);
const chatOf = (key) => (mood.hot ? HOT_CHAT : CHAT)[key];
let switching = 0;
function setHot(on, instant = false) {
  mood.hot = on;
  clearTimeout(switching);
  document.body.classList.toggle("switching", !instant);
  switching = setTimeout(() => document.body.classList.remove("switching"), 700);
  document.body.classList.toggle("hot", on);
  host?.mood(on, instant); master?.mood(on, instant);
  toggle?.setAttribute("aria-checked", String(on));
}
let ui = null;
let run = 0;
let scene = "";
let skip = () => {};
let speech = 0;
let keys = () => {};
let how = null; // the explanation below the start screen (how-view.js)

// ---------- the room ----------
function build() {
  master = createCharacter();
  const bubble = h("div", "bubble");
  const text = h("p", "said");
  bubble.append(text, h("span", "more", "▼"));
  const choices = h("div", "choices");
  const book = h("div", "book");
  const video = h("video", ""); video.muted = true; video.playsInline = true;
  const cue = createCue();
  const dots = h("div", "dots", ...["정면", "왼쪽", "오른쪽", "웃기"].map((n) => h("span", "", n)));
  const mirror = h("div", "mirror", h("div", "glass", video, h("div", "oval"), cue.node), dots);
  const card = h("div", "card");
  // top corner, shown only during a reading: it leaves for the other readings (the menu), never for the end,
  // because visitors who have heard enough of one reading press it meaning "another one"
  // small, bottom left, in the questions before the face is looked at: one step back to change an answer
  const back = button("ask-back", () => {}, "← 이전");
  back.hidden = true;
  const enough = button("enough", () => menu(), "다른 풀이");
  const table = h("div", "table");
  const promise = h("p", "promise", "얼굴 사진과 영상은 저장되지 않아요 · 비율 숫자와 촬영 상태는 이름 없이 모아요");
  // The start screen covers the whole window until the button is pressed.
  // A QR code in its corner opens the phone version (dist/m); the picture is in talk/qr-phone.svg.
  const floaters = ["성격", "재물", "전성기", "첫인상", "연애", "인연"].map((w, i) => h("span", `float f${i}`, w));
  const title = h("h1", "", h("span", "", "내 얼굴"), h("span", "mark", "읽어 보기"));
  const code = h("img", ""); code.src = new URL("./qr-phone.svg", import.meta.url).href; code.alt = "휴대폰 버전 QR 코드";
  const phone = h("div", "to-phone", code, h("p", "", h("b", "", "모바일로"), h("span", "", "카메라로 QR을 찍어 보세요")));
  // the grandfather waves from above the title, so that the start screen is not bare
  host = createCharacter(); host.desk(900); host.pose("hello"); // 900: the whole drawing, no desk
  toggle = button("taste", () => setHot(!mood.hot), "");
  toggle.setAttribute("role", "switch"); toggle.setAttribute("aria-checked", "false"); toggle.setAttribute("aria-label", "매운맛");
  toggle.append(h("span", "", "순한맛"), h("i", ""), h("span", "", "매운맛"));
  const cover = h("div", "cover", h("p", "team", "이음 | IUM"), toggle, ...floaters, h("div", "cover-mid", h("div", "peeker", host.el), title, button("cta", () => notice(), "내 관상 보기")), phone);
  // shown for a moment on an empty page, between the start screen and the first question
  const notes = h("div", "notice", ...["약 3분이면 돼요", "얼굴 사진은 저장되지 않아요", "얼굴 비율 숫자와 촬영 상태는 이름 없이 모아요"].map((t, i) => { const p = h("p", "", t); p.style.setProperty("--i", i); return p; }));
  document.body.append(cover, notes);
  how = createHow({ cover, start: () => notice() });
  const decor = h("div", "decor"); decor.innerHTML = ROOM; // our own drawing, from room.js
  decor.setAttribute("aria-hidden", "true");
  stage.replaceChildren(h("div", "scene", h("div", "room"), decor, h("div", "actor", master.el), table, bubble, book, choices, mirror, card, enough, back, promise));
  ui = { bubble, text, choices, book, video, mirror, dots, cue, card, enough, back, cover, notes };
  seatAtDesk();
}
function seatAtDesk() {
  const actor = stage.querySelector(".actor"); const table = stage.querySelector(".table");
  if (actor?.offsetHeight) master.desk(((table.offsetTop + table.clientTop - actor.offsetTop) / actor.offsetHeight) * 900);
}

/** A new part of the conversation: whatever was waiting ends. */
function enter(name) {
  openPoll?.leave(); openPoll = null;
  run += 1;
  const mine = run;
  scene = name; skip = () => {}; keys = () => {};
  stopCamera();
  how?.close(true);
  stage.dataset.scene = name;
  ui.book.classList.remove("closing", "is-read");
  ui.card.className = "card";
  ui.choices.replaceChildren(); ui.card.replaceChildren();
  ui.cue.clear();
  ui.back.hidden = true; // only the questions show it (ask())
  ui.enough.hidden = name !== "read"; // while the questions are shown, the one under them is the only way out
  ui.cover.hidden = name !== "attract";
  ui.notes.hidden = name !== "notice";
  ui.bubble.classList.remove("is-waiting");
  master.talk(false);
  const alive = () => mine === run;
  const wait = (ms) => new Promise((r) => setTimeout(() => r(alive()), ms));
  return { alive, wait };
}
const strip = (text) => text.replace(/[⟦⟧]/g, "");
function marked(tag, className, text) {
  const node = h(tag, className);
  text.split(/⟦|⟧/).forEach((chunk, i) => { if (chunk) node.append(i % 2 ? h("em", "", chunk) : chunk); });
  return node;
}
/** Speaks one sentence: typed with the mouth moving. A key or click shows it whole, then moves on.
 *  `hold`: how long it stays afterwards; null waits for nothing (a question stays on screen). */
async function say(ctx, line, { hold, type = T.type } = {}) {
  line = tone(line);
  const whole = strip(line);
  const mine = ++speech; // a newer sentence silences this one
  let rush = false;
  skip = () => { rush = true; };
  ui.bubble.classList.remove("is-waiting");
  ui.bubble.classList.add("is-on");
  master.talk(true);
  // Where the words stand on the page (a reading, the last words) there is no bubble to read: he
  // moves his mouth for as long as it would have taken, and one press goes on.
  if (scene === "read" || (scene === "end" && ui.book.classList.contains("closing"))) {
    let go = false;
    skip = () => { go = true; };
    const still = hold === null ? 0 : hold ?? T.after + whole.length * T.perChar;
    for (let spent = 0; spent < whole.length * type + still && !go; spent += 80) {
      if (spent >= whole.length * type) master.talk(false);
      if (!(await ctx.wait(80)) || mine !== speech) return false;
    }
    master.talk(false);
    if (hold === null) skip = () => {};
    return true;
  }
  for (let i = 1; i <= whole.length && !rush; i += 1) {
    ui.text.textContent = whole.slice(0, i);
    if (!(await ctx.wait(type)) || mine !== speech) return false;
  }
  ui.text.replaceChildren(...marked("span", "", line).childNodes);
  master.talk(false);
  if (hold === null) { skip = () => {}; return true; }
  let next = false;
  skip = () => { next = true; };
  ui.bubble.classList.add("is-waiting");
  const stay = hold ?? T.after + whole.length * T.perChar;
  for (let spent = 0; spent < stay && !next; spent += 80) if (!(await ctx.wait(80)) || mine !== speech) return false;
  return true;
}
/** Shows choices: in a tidy block, or floating around when they are questions about the reading
 *  ("orbit"). Resolves with the chosen value. */
function choose(ctx, options, { idle = T.askIdle, className = "", note = "" } = {}) {
  return new Promise((resolve) => {
    const picked = (i) => {
      if (!options[i] || !ctx.alive()) return;
      keys = () => {};
      ui.choices.replaceChildren();
      resolve(options[i][1]);
    };
    ui.choices.className = `choices ${className}`;
    ui.choices.replaceChildren(...options.map(([label, , extra = ""], i) => {
      const b = button(`choice p${i} ${extra}`, () => picked(i), h("kbd", "", String(i + 1)), h("span", "", label));
      b.style.setProperty("--i", i);
      return b;
    }));
    if (note) ui.choices.prepend(marked("p", "choice-note", note));
    keys = (k) => picked(Number(k) - 1);
    if (!HOLD) ctx.wait(idle).then((on) => { if (on && ui.choices.childElementCount) attract(); });
  });
}
/** The name field. Resolves with what was typed; the name stays on this screen and is never sent. */
function askName(ctx, prefill = "") {
  return new Promise((resolve) => {
    const input = h("input", "name-input");
    Object.assign(input, { type: "text", maxLength: NAME_MAX, placeholder: "이름", autocomplete: "off", spellcheck: false });
    input.setAttribute("aria-label", "이름");
    const send = h("button", "name-send", "Enter");
    send.type = "submit";
    send.setAttribute("aria-label", "다 적었어요");
    const tail = h("span", "", "라고 합니다.");
    const row = h("div", "name-row", h("span", "", "저는"), input, tail, send);
    // for whoever would rather not type: one press, and he picks a name
    const any = button("name-any", () => finish(anyName()), "아무 이름으로 불러 주세요");
    const form = h("form", "name-form", h("p", "name-note", "이름은 저장하지 않아요"), row, any);
    let typed = performance.now(); let done = false;
    input.addEventListener("input", () => {
      typed = performance.now(); form.classList.remove("is-empty");
      // "박태규라고", but "박민준이라고": after a Korean final consonant
      const last = input.value.trim().charCodeAt(input.value.trim().length - 1) - 0xac00;
      tail.textContent = last >= 0 && last < 11172 && last % 28 ? "이라고 합니다." : "라고 합니다.";
    });
    // the Enter that finishes a Korean syllable must not send the form
    input.addEventListener("keydown", (event) => { if (event.key === "Enter" && (event.isComposing || event.keyCode === 229)) event.preventDefault(); });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (done || !ctx.alive()) return;
      const name = cleanName(input.value);
      if (!name) { form.classList.add("is-empty"); input.focus(); return; }
      finish(name);
    });
    function finish(name) {
      if (done || !ctx.alive()) return;
      done = true;
      ui.choices.replaceChildren();
      resolve(name);
    }
    keys = () => {};
    ui.choices.className = "choices naming";
    ui.choices.replaceChildren(form);
    if (prefill) { input.value = prefill; input.dispatchEvent(new Event("input")); } // coming back to change the name
    input.focus();
    // an empty chair: nothing typed for a while brings the start screen back
    (async () => { while (!HOLD && !done && (await ctx.wait(1000))) if (!done && performance.now() - typed > T.askIdle) return attract(); })();
  });
}
/** Trims what was typed; the sentences add "님", so a typed one is dropped. */
function cleanName(value) {
  const name = value.replace(/[⟦⟧]/g, "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
  return name.replace(/(?<=..)님$/, "").trim();
}
const heading = (title) => { ui.book.replaceChildren(h("h3", "", title), h("ul", "")); };
/** The saying at the end: the meaning first and large, the characters under it, then the room
 *  where the explanation arrives. */
function showSaying() {
  const lines = [h("h3", "", "마지막 한마디"), h("p", "mean", ...CLOSING_QUOTE.meaning.split(/(?<=,) /).map((t) => h("span", "", t))),
    h("p", "han", CLOSING_QUOTE.han), h("p", "reading", CLOSING_QUOTE.ko)];
  lines.forEach((line, i) => line.style.setProperty("--delay", `${i * T.rise}ms`));
  ui.book.classList.add("closing");
  ui.book.replaceChildren(...lines, h("ul", ""));
}
/** Writes a line on the page, letter by letter. */
async function write(ctx, line, step = READ.write, hurry = () => false, closing = false) {
  const li = h("li", closing ? "advice" : ""); // the line an answer ends on is set apart
  for (const other of ui.book.querySelectorAll("li.now")) other.classList.remove("now"); // the line being read stands out
  li.classList.add("now");
  ui.book.querySelector("ul").append(li);
  const whole = strip(line);
  for (let i = 2; i < whole.length + 2 && !hurry(); i += 2) {
    li.textContent = whole.slice(0, i);
    ui.book.scrollTop = ui.book.scrollHeight;
    if (!(await ctx.wait(step))) return false;
  }
  li.replaceChildren(...marked("span", "", line).childNodes);
  ui.book.scrollTop = ui.book.scrollHeight;
  return true;
}

// ---------- the conversation ----------
function attract() {
  if (visitor.begun) setHot(false, true); // the next visitor starts with the gentle one
  enter("attract");
  visitor.couple?.stop.abort();
  visitor = fresh();
  heading("");
  ui.text.textContent = "";
  ui.bubble.classList.remove("is-on");
  master.pose("hello");
  keys = (k) => { if (isNext(k) || k === "1") notice(); };
}
/** Waits, unless a key or click asks to go on. False when this part of the conversation is over. */
async function pause(ctx, ms) {
  let next = false;
  skip = () => { next = true; };
  for (const began = performance.now(); !next && performance.now() - began < ms;) if (!(await ctx.wait(80))) return false;
  return true;
}
/** A moment on an empty page: how long it takes and what happens to the face. */
async function notice() {
  const ctx = enter("notice");
  visitor.begun = true;
  if (await pause(ctx, T.notice)) ask();
}
/** The questions, one step each: 0 age, 1 gender, 2 name, 3 the picture. `step` and `again` are for coming back
 *  to an earlier one with the small button at the bottom left: the line written for the step before is taken
 *  out of the notebook and that question is asked once more (the answer given stays until a new one comes). */
async function ask(step = 0, again = false) {
  const ctx = enter("ask");
  if (!again) heading("오늘의 손님"); // coming back keeps the lines already written
  const stepBack = (n) => {
    ui.back.hidden = n === 0;
    ui.back.onclick = () => { if (!ctx.alive()) return; ui.book.querySelector("ul li:last-child")?.remove(); ask(n - 1, true); };
  };
  if (step === 0 && !again) {
    master.pose("hello");
    if (!(await say(ctx, "어서 오세요! 먼저 몇 가지만 여쭐게요.", { hold: 500 }))) return;
  }
  if (step === 0) {
    stepBack(0);
    master.pose("listen");
    if (!(await say(ctx, "나이대가 어떻게 되세요?", { hold: null }))) return;
    visitor.age = await choose(ctx, [["20대", 20], ["30대", 30], ["40대", 40], ["50대", 50]]);
    master.pose("write");
    if (!(await write(ctx, `${visitor.age}대`))) return;
  }
  if (step <= 1) {
    stepBack(1);
    master.pose("listen");
    if (!(await say(ctx, step === 1 && again ? "성별은요?" : "좋아요. 성별은요?", { hold: null }))) return;
    // ARTIFICIAL order: male first (2026-12-01), as in the choice of the partner below
    visitor.gender = await choose(ctx, [["남성", "male"], ["여성", "female"]]);
    master.pose("write");
    if (!(await write(ctx, visitor.gender === "female" ? "여성" : "남성"))) return;
  }
  if (step <= 2) {
    stepBack(2);
    master.pose("listen");
    if (!(await say(ctx, "이름이 어떻게 되세요? 풀이할 때 불러 드릴게요.", { hold: null }))) return;
    visitor.name = await askName(ctx, again && step === 2 ? visitor.name : "");
    if (!ctx.alive()) return;
    master.pose("write");
    if (!(await write(ctx, `${visitor.name}님`))) return;
  }
  // The present at the end. Photos are sent only if the visitor picks a partner here.
  if (COUPLE_ENDPOINT) {
    stepBack(3);
    master.pose("push");
    // the whole question stands over its answers; nothing else is on the page meanwhile
    ui.text.textContent = "";
    ui.bubble.classList.remove("is-on", "is-waiting");
    const asked = choose(ctx, [["동의하고 남자 인연 만들기", "male"], ["동의하고 여자 인연 만들기", "female"], ["사진 없이 넘어가기", ""]],
      { className: "partner" });
    const title = h("h2", "", h("em", "", "가상의 인연"), "과 함께 찍은", h("br", ""), "사진을 만들어 드릴까요?");
    ui.choices.prepend(h("p", "partner-who", "마지막 선물 · AI 사진"), title, h("p", "partner-sub", "관상으로 나와 잘 맞는 얼굴 특징을 담아, AI가 새로 그려요."));
    ui.choices.append(h("p", "partner-free", "안 만들어도 관상 풀이는 그대로 봐 드려요"), marked("p", "choice-note", "고르면 ⟦얼굴 사진(최대 3장)이 AI(OpenAI)로 전송⟧돼요 · 만 19세 이상만"), marked("p", "choice-note", "AI 사진은 QR로 찍으면 ⟦1시간 동안⟧ 본인만 소장할 수 있고 그 뒤 사라져요"));
    visitor.partner = await asked;
    if (!ctx.alive()) return;
  }
  master.pose("peek");
  if (!(await say(ctx, mood.hot ? greet(visitor.name) : `알겠어요. ${visitor.name}님, 이제 얼굴을 볼게요.`, { hold: 500 }))) return;
  shoot();
}

async function shoot() {
  const ctx = enter("shoot");
  visitor.face = null; visitor.reading = null; visitor.heard = [];
  master.pose("focus");
  say(ctx, "자, 얼굴을 찬찬히 살펴볼게요.", { hold: null });
  ui.mirror.style.setProperty("--p", 0); ui.mirror.classList.remove("is-full"); // not the last visitor's full ring
  let current = null; let shown = null;
  const line = (id) => { const [pose, text, dot] = ASKS[id]; master.pose(pose); ui.cue.ask(id); [...ui.dots.children].forEach((d, i) => { d.classList.toggle("is-on", i === dot); d.classList.toggle("is-done", i < dot); }); say(ctx, text, { hold: null }); };
  const wayOut = async () => {
    const again = await choose(ctx, [["다시 해 볼게요", true], ["처음으로", false]], { className: "stuck" });
    if (!ctx.alive()) return;
    if (again) shoot(); else attract();
  };
  // If the pictures stay unusable the visitor is offered a way out instead of waiting for ever.
  ctx.wait(T.stuck).then((on) => { if (on && !visitor.face && !ui.choices.childElementCount) wayOut(); });
  try {
    const face = await captureFace(ui.video, ctx.alive, {
      stage(id) { current = id; shown = null; line(id); },
      // The reason is already smoothed (capture.js troubleVoice): what is said is what holds now.
      trouble(code) {
        if (!TROUBLE[code]) { if (shown && current) { shown = null; line(current); } return; }
        if (shown !== code) { shown = code; ui.cue.warn(code); say(ctx, TROUBLE[code], { hold: null }); }
      },
      progress(p) { ui.mirror.style.setProperty("--p", p); ui.mirror.classList.toggle("is-full", p >= 1); },
      report(summary) { logAttempt("pc", summary, LOG_ENDPOINT).catch(() => {}); },
    });
    if (!face || !ctx.alive()) return;
    visitor.face = face;
    ui.choices.replaceChildren(); keys = () => {};
    share();
    present();
  } catch (error) {
    console.error(error);
    if (!ctx.alive()) return;
    master.pose("think");
    say(ctx, "카메라가 안 켜지네요. 연결과 권한을 확인해 주세요.", { hold: null });
    wayOut();
    return;
  }
  [...ui.dots.children].forEach((d) => d.classList.add("is-done"));
  ui.cue.clear();
  master.pose("peek");
  if (!(await say(ctx, "다 봤어요. 아주 좋아요.", { hold: 500 }))) return;
  ponder();
}
/** Orders the couple picture right after the capture, so that it is ready when the readings are over. */
function present() {
  // the drawn sample face is not a photo; in development it goes to a test relay all the same
  if (!COUPLE_ENDPOINT || !visitor.partner || (visitor.face.sample && !DEV)) return;
  prepare();
  visitor.couple = order(visitor.partner);
}
/** Asks for the picture and keeps track of it. */
function order(partner) {
  const job = { done: false, image: null, take: null, stop: new AbortController() };
  const wanted = { photos: [visitor.face.src, ...(visitor.face.sides ?? [])], partner, age: visitor.age, pole: visitor.reading.say.fit.to ?? null, face: partnerFaceOf(visitor.reading)?.key ?? null };
  requestCouple(COUPLE_ENDPOINT, wanted, { signal: job.stop.signal })
    .then(({ image, take }) => { job.image = image; job.take = take; }, (error) => console.warn("no couple picture", error))
    .finally(() => { job.done = true; });
  return job;
}
/** One anonymous record per finished capture (numbers only, announced on the start screen), never
 *  for the drawn sample face. */
function share() {
  if (visitor.shared || !COLLECT_ENDPOINT || visitor.face.sample) return;
  const record = buildRecord({ gender: visitor.gender, age: visitor.age, measurement: visitor.face.values });
  if (!record) return;
  visitor.shared = true;
  submitMeasurement(COLLECT_ENDPOINT, record).catch(() => {});
}
function prepare() {
  visitor.face ??= sampleFace(); visitor.name ??= SAMPLE_NAME; visitor.age ??= 20;
  visitor.reading ??= readingFor(visitor.face.values, visitor.age, content);
}
async function ponder() {
  const ctx = enter("ponder");
  prepare();
  heading(`${visitor.name}님의 상`);
  const parts = visitor.reading.read.slice(0, 3);
  const chat = (key) => draw(visitor.reading, `chat-${mood.hot}-${key}`, chatOf(key));
  const mumbles = [chat("look"), ...parts.map((p, i) => chat(["first", "second", "third"][i])(p.part))];
  const gestures = ["sky", "write", "think", "write"];
  for (const [i, text] of mumbles.entries()) {
    master.pose(gestures[i]);
    if (!(await say(ctx, text, { hold: 150, type: READ.type }))) return;
    if (i) { master.pose("write"); if (!(await write(ctx, parts[i - 1].name, READ.write))) return; if (!(await ctx.wait(150))) return; }
  }
  master.pose("push");
  if (!(await say(ctx, chat("ready"), { hold: 350, type: READ.type }))) return;
  menu();
}
async function menu() {
  const ctx = enter("menu");
  prepare();
  const left = TOPICS.filter((t) => !visitor.heard.includes(t.id));
  if (!left.length) return ending();
  if (!ui.book.querySelector("h3")) heading(`${visitor.name}님의 상`);
  master.pose("listen");
  const first = !visitor.heard.length;
  say(ctx, first ? draw(visitor.reading, `chat-${mood.hot}-ask`, chatOf("ask"))(visitor.name) : draw(visitor.reading, `chat-${mood.hot}-more`, chatOf("more")), { hold: null });
  // the small tag on the one question that ends in a generated picture, when one is on its way
  const pictured = visitor.couple && !visitor.couple.shown;
  const chosen = choose(ctx, left.map((t) => [t.ask, t.id, t.id === "bond" && pictured ? "has-ai" : ""]), { idle: T.menuIdle, className: "orbit" });
  // the way out once more, under the questions: the one in the top corner is easy to miss
  ui.choices.append(button("enough-low", () => ending(), "이제 충분해요"));
  const id = await chosen;
  if (ctx.alive()) read(id);
}
async function read(id) {
  const ctx = enter("read");
  prepare();
  const topic = TOPICS.find((t) => t.id === id) ?? TOPICS[0];
  const { lines } = answer(visitor.reading, topic.id, visitor.name);
  visitor.heard.push(topic.id);
  heading(topic.note);
  // only where a picture goes with this reading: it marks the one thing here that a generative AI makes
  // (the readings themselves are prewritten), so the mark names the picture
  const pictured = topic.id === "bond" && visitor.couple && !visitor.couple.shown;
  if (pictured) ui.book.querySelector("h3").append(h("span", "ai-mark", "AI 사진")); // beside the title
  master.pose("push");
  if (!(await ctx.wait(200))) return;
  const gestures = ["think", "sky", "focus", "think", "sky"];
  for (const [i, line] of lines.entries()) {
    ui.bubble.classList.remove("is-on");
    master.pose(gestures[i % gestures.length]);
    // a press while he gestures or writes hurries to the spoken sentence
    let hurry = false;
    skip = () => { hurry = true; };
    for (let spent = 0; spent < READ.gesture && !hurry; spent += 80) if (!(await ctx.wait(80))) return;
    master.pose("write");
    if (!(await write(ctx, line, READ.write, () => hurry, i === lines.length - 1))) return;
    master.pose(i === lines.length - 1 ? "peek" : i % 2 ? "push" : "listen");
    if (!(await say(ctx, line, { hold: READ.after + strip(line).length * READ.stay, type: READ.type }))) return;
  }
  const left = TOPICS.some((t) => !visitor.heard.includes(t.id));
  const picture = topic.id === "bond" && visitor.couple && !visitor.couple.shown;
  if (!(await readOn(ctx, picture ? "인연 사진 볼래요" : left ? "다른 것도 볼래요" : "마지막 한마디 들을래요"))) return;
  if (topic.id === "bond" && !(await couplePicture(ctx))) return;
  menu();
}
/** A reading stays on the page until the visitor asks to go on, so that nobody is carried away in the
 *  middle of it. The notebook can be scrolled back meanwhile. False when this part is over. */
async function readOn(ctx, label) {
  ui.book.classList.add("is-read");
  ui.book.scrollTop = ui.book.scrollHeight;
  let go = false;
  const chosen = choose(ctx, [[label, true]], { idle: T.menuIdle, className: "onward" });
  const press = () => ui.choices.querySelector(".choice")?.click();
  const began = performance.now();
  // presses that were hurrying the last sentence must not also leave the page
  skip = () => { if (performance.now() - began > READ.guard) press(); };
  chosen.then(() => { go = true; });
  while (!go) if (!(await ctx.wait(80))) return false;
  ui.book.classList.remove("is-read");
  return ctx.alive();
}
async function ending() {
  const ctx = enter("end");
  prepare();
  heading("");
  const job = visitor.couple;
  // never asked about 인연: the picture comes before the last words, so that it is not lost
  if (job && !job.shown && (job.done || !job.gaveUp)) {
    master.pose("peek");
    if (!job.done || job.image) if (!(await say(ctx, "가기 전에, 인연 사진부터 보여 드릴게요.", { hold: 500 }))) return;
    if (!(await couplePicture(ctx))) return;
  }
  const [intro, ...words] = mood.hot ? HOT_CLOSING : CLOSING_SPOKEN;
  master.pose("push");
  if (!(await say(ctx, intro, { hold: 400 }))) return;
  showSaying();
  master.pose("write");
  if (!(await pause(ctx, 1000))) return;
  const gestures = ["listen", "think", "listen", "push", "peek"];
  for (const [i, spoken] of words.entries()) {
    const line = spoken.replace("{name}", () => visitor.name);
    const began = performance.now();
    master.pose(gestures[i % gestures.length]);
    // the last two sentences are the point of it all: a little larger
    ui.book.querySelector("li.now")?.classList.remove("now");
    ui.book.querySelector("ul").append(marked("li", i >= words.length - 2 ? "key now" : "now", line));
    if (!(await say(ctx, line, { hold: null, type: READ.type }))) return;
    if (i === words.length - 1) break;
    if (!(await pause(ctx, HOLD && i === Number(params.get("at") ?? 99) ? 1e9 : T.closingGap - (performance.now() - began)))) return;
  }
  // The last words stay until the visitor presses. A press meant to hurry them does not count (guard),
  // and an empty chair goes on to the card after endIdle (ARTIFICIAL).
  skip = () => {};
  if (!(await ctx.wait(READ.guard))) return;
  ui.book.append(h("p", "go-on", mood.hot ? "다 들었으면 화면 눌러 ▼" : "화면을 누르면 넘어가요 ▼"));
  ui.book.scrollTop = ui.book.scrollHeight;
  if (!(await pause(ctx, HOLD ? 1e9 : T.endIdle))) return;
  job?.stop.abort();
  card(ctx);
}
/** Shows the couple picture, once; resolves false when this part of the conversation is over. */
async function couplePicture(ctx) {
  const job = visitor.couple;
  if (!job || job.shown || (job.gaveUp && !job.done)) return true;
  const from = scene;
  ui.enough.hidden = true;
  if (!job.done && !(await printing(ctx, job))) return false;
  if (!job.done) job.gaveUp = true; // it goes on being made, and is shown at the end if it arrives
  else {
    job.shown = true;
    if (job.image) { if (!(await booth(ctx, job))) return false; }
    else { master.pose("think"); if (!(await say(ctx, "아쉽게도 사진은 이번에 못 받았어요.", { hold: 1600 }))) return false; }
  }
  ui.card.className = "card"; ui.card.replaceChildren(); ui.choices.replaceChildren(); keys = () => {};
  show(from);
  return ctx.alive();
}
const show = (name) => { stage.dataset.scene = name; scene = name; };
/** Waits for the picture. False when the part of the conversation has ended meanwhile. */
async function printing(ctx, job) {
  show("printing");
  ui.card.className = "booth";
  ui.card.replaceChildren(h("div", "print", h("i", ""), h("p", "", "네컷 사진 인화 중")));
  let gaveUp = false;
  choose(ctx, [["기다리지 않고 넘어갈래요", true]], { idle: 1e9, className: "stuck one" }).then(() => { gaveUp = true; });
  const talk = ["사진이 아직 인화 중이에요. 조금만 기다려 주세요.", "두 분 표정을 고르는 중인가 봐요.", "거의 다 됐을 거예요."];
  const poses = ["focus", "sky", "peek"];
  for (let i = 0; !job.done && !gaveUp; i += 1) {
    master.pose(poses[i % 3]);
    say(ctx, talk[Math.min(i, talk.length - 1)], { hold: null });
    for (let spent = 0; spent < T.printTalk && !job.done && !gaveUp; spent += 300) if (!(await ctx.wait(300))) return false;
  }
  ui.choices.replaceChildren();
  return ctx.alive();
}
/** The picture with its words, for the booth and for the last screen. */
function photoParts(job) {
  const picture = h("img", "");
  picture.src = job.image; picture.alt = "AI가 만든 커플 사진";
  const face = partnerFaceOf(visitor.reading); // why this face: the feature, the word read from it, the partner
  return [picture, h("h2", "", `${visitor.name}님과 잘 맞는 인연`), ...(face ? [h("p", "why", `${face.name} → ${face.trait}`)] : []), h("p", "fit", face ? `→ ${fitOf(visitor.reading)}` : fitOf(visitor.reading))];
}
/** The QR sticker that downloads the picture (only when the server kept it). Filled in when the code is drawn. */
function takeHome(job) {
  if (!job.take) return null;
  const sticker = h("div", "take", h("p", "", "QR 찍고 사진 받기"), h("small", "", "1시간 뒤 지워져요"));
  sticker.hidden = true;
  qrSvg(job.take).then((svg) => { if (svg) { sticker.prepend(svg); sticker.hidden = false; } });
  return sticker;
}
/** The picture: one cut in a booth frame. Stays until the visitor goes on. */
async function booth(ctx, job) {
  show("photo");
  ui.card.onpointerdown = ui.card.onpointerup = null;
  let done = false;
  ui.card.className = job.take ? "booth wide" : "booth"; // with a QR code the frame is wider: the picture on the left, its words and the code on the right
  const sticker = takeHome(job);
  ui.card.replaceChildren(...photoParts(job), h("p", "tip", job.take ? "AI가 만든 가상의 사진이에요 · QR로 받거나 휴대폰으로 찍어 가세요" : "AI가 만든 가상의 사진이에요 · 휴대폰으로 찍어 가세요"),
    button("again", () => { done = true; }, job.take ? "다음으로" : "다 찍었어요"), ...(sticker ? [sticker] : []));
  const began = performance.now();
  // keys count only after a moment, so that presses meant for the reading do not close the picture
  keys = (k) => { if (isNext(k) && performance.now() - began > 2000) done = true; };
  master.pose("cheer");
  say(ctx, "짜잔! 잘 어울리죠?", { hold: null });
  while (!done && (HOLD || performance.now() - began < T.photoIdle)) if (!(await ctx.wait(200))) return false;
  return true;
}
/** The end: the card to take home. */
async function card(ctx) {
  show("card");
  ui.card.onpointerdown = ui.card.onpointerup = null;
  const me = profileOf(visitor.reading);
  const head = h("div", "card-head", h("small", "", "오늘의 관상 노트"), h("h2", "", visitor.name), h("p", "headline", h("span", "", me.headline)), h("div", "tags", ...me.traits.map((w) => h("span", "", w))));
  const note = [h("div", "card-top", photoCard(visitor.face), head),
    h("dl", "", ...me.rows.map(([label, text]) => h("div", "", h("dt", "", label), h("dd", "", text)))),
    h("p", "tip", "재미로 보는 관상 풀이예요 · 휴대폰으로 찍어 가세요 · 얼굴 사진은 저장되지 않아요")];
  const job = visitor.couple;
  const began = performance.now();
  const late = () => performance.now() - began > 2000; // presses meant for the last words must not close the card at once
  if (!job?.image) {
    ui.card.className = "card";
    ui.card.replaceChildren(...note, button("again", () => poll(), "마치기"));
    keys = (k) => { if (isNext(k) && late()) poll(); };
  } else {
    // two cards to flip between: the reading and the couple picture (with its QR code)
    const sticker = takeHome(job);
    const pages = [h("div", "page on", ...note), h("div", "page shot", ...photoParts(job), h("p", "tip", job.take ? "AI가 만든 가상의 사진이에요 · QR로 사진을 받을 수 있어요" : "AI가 만든 가상의 사진이에요 · 휴대폰으로 찍어 가세요"), ...(sticker ? [sticker] : []))];
    let at = 0;
    const hint = h("p", "hint", "");
    const label = ["관상 노트를", "AI 인연 사진을"];
    const show = () => {
      pages.forEach((page, i) => page.classList.toggle("back", i !== at));
      hint.textContent = `뒤에 있는 카드를 누르면 ${label[1 - at]} 볼 수 있어요`;
    };
    // the hop of the card behind is only to be noticed once: after the first swap it stays still
    const swap = () => { at = 1 - at; ui.card.classList.add("seen"); show(); };
    pages.forEach((page, i) => { page.onclick = () => { if (i !== at) swap(); }; });
    show();
    ui.card.className = "card deck";
    ui.card.replaceChildren(h("div", "pages", ...pages), hint, button("again", () => poll(), "마치기"));
    keys = (k) => {
      if (k === "ArrowLeft" || k === "ArrowRight") swap();
      else if ((k === " " || k === "Enter" || k === "ArrowDown") && late()) poll();
    };
  }
  master.pose("cheer");
  if (!(await say(ctx, "또 놀러 오세요!", { hold: null }))) return;
  await ctx.wait(900); if (ctx.alive()) master.pose("hello");
  if (!HOLD && (await ctx.wait(T.endIdle))) attract();
}

// ---------- the short survey, after the card ----------
let openPoll = null; // sends what was answered when the screen is left
async function poll() {
  const ctx = enter("card");
  heading("");
  const out = button("again", attract, "건너뛰기");
  const mine = createPoll({ screen: "pc", endpoint: FEEDBACK_ENDPOINT, async onDone() {
    out.textContent = "처음으로";
    master.pose("cheer");
    say(ctx, "고마워요. 또 놀러 오세요!", { hold: null });
    // the thanks stays until the visitor presses (the button or a key); an empty chair goes back after pollIdle
    if (!(await ctx.wait(T.pollThanks))) return;
    keys = (k) => { if (isNext(k)) attract(); };
  } });
  openPoll = mine;
  ui.card.onpointerdown = ui.card.onpointerup = null;
  ui.card.className = "card ask-after";
  ui.card.replaceChildren(h("h2", "", "어땠는지 알려 주세요"), h("p", "tip", "누르기만 하면 돼요 · 이름 없이 모아요"), mine.node, out);
  keys = (k) => { if (/^[1-9]$/.test(k)) mine.pick(Number(k) - 1); };
  // someone who walks away must not leave the next visitor on this screen
  let touched = performance.now();
  mine.node.addEventListener("click", () => { touched = performance.now(); });
  master.pose("listen");
  say(ctx, "가기 전에 세 번만 눌러 주세요.", { hold: null });
  while (!HOLD && (await ctx.wait(1000))) if (performance.now() - touched > T.pollIdle) return attract();
}

// ---------- start ----------
function fit() { document.documentElement.style.fontSize = `${Math.min(innerWidth / 192, innerHeight / 108)}px`; }
addEventListener("resize", () => { fit(); if (master) seatAtDesk(); });
fit();
content = await (await fetch(new URL("../parts.json", import.meta.url))).json();
build();
addEventListener("wheel", (event) => { if (scene === "attract" && !event.ctrlKey) how.wheel(event.deltaY); }, { passive: true });
addEventListener("click", (event) => { if (event.detail > 0) event.target.closest?.("button")?.blur(); });
// a press beside the buttons hurries what is being said or written, or goes on
// Once a reading is over, only its button leads on: a stray press on the page must not leave it.
const finished = () => scene === "read" && ui.book.classList.contains("is-read");
addEventListener("click", (event) => { if (CLICK_ON.includes(scene) && !finished() && !event.target.closest?.("button, input, form, a")) skip(); });
addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const k = event.key;
  if (event.target.tagName === "INPUT" && k !== "Escape") return; // typing a name
  if (event.target.closest?.("button") && (k === " " || k === "Enter")) return; // the button's own click
  if (k === "Escape") return attract();
  if (DEV && (k === "s" || k === "S" || k === "ㄴ") && ["attract", "ask", "shoot"].includes(scene)) { visitor.face = sampleFace(); present(); return ponder(); }
  if (isNext(k)) event.preventDefault(); // the page itself must not scroll
  if (scene === "attract" && how.key(k)) { event.preventDefault(); return; } // down / up scroll to the explanation
  if (isNext(k) && !["attract", "card", "photo"].includes(scene)) return skip();
  keys(k);
});
const jump = DEV ? params.get("scene") : null;
if (DEV && params.get("sample") === "1") visitor.face = sampleFace();
if (DEV && params.get("hot") === "1") setHot(true, true);
if (jump === "menu") menu();
else if (jump === "read") { prepare(); read(params.get("topic") ?? "self"); }
else if (jump === "end") ending();
else if (jump === "card") {
  // DEV: the last screen; &photo=1 adds a stand-in couple picture with a QR code
  prepare();
  if (params.get("photo") === "1") visitor.couple = { done: true, shown: true, image: visitor.face.src, take: "https://project-zek4t.vercel.app/api/couple?p=test", stop: new AbortController() };
  card(enter("end"));
  if (params.get("page") === "2") setTimeout(() => keys("ArrowRight"), 300);
}
else if (jump === "photo") {
  // DEV: the couple picture in its frame; &take=0 leaves out the QR code
  prepare();
  const stand = { done: true, shown: true, image: visitor.face.src, take: params.get("take") === "0" ? null : "https://project-zek4t.vercel.app/api/couple?p=test", stop: new AbortController() };
  visitor.couple = stand;
  booth(enter("photo"), stand);
}
else if (jump === "poll") { visitor.name = SAMPLE_NAME; poll(); }
else if (jump === "shoot") { visitor.name = SAMPLE_NAME; visitor.age = 20; shoot(); }
else if (jump === "ask") ask();
else attract();
prepareModel().catch((error) => console.warn("the measuring model will be loaded again later", error));
// numbers left over from an earlier visit (no internet at the time) go out when the page opens
if (COLLECT_ENDPOINT) {
  flushQueue(COLLECT_ENDPOINT).catch(() => {});
  addEventListener("online", () => flushQueue(COLLECT_ENDPOINT).catch(() => {}));
}
if (LOG_ENDPOINT) {
  flushLogs(LOG_ENDPOINT).catch(() => {});
  addEventListener("online", () => flushLogs(LOG_ENDPOINT).catch(() => {}));
}
if (FEEDBACK_ENDPOINT) {
  flushFeedback(FEEDBACK_ENDPOINT).catch(() => {});
  addEventListener("online", () => flushFeedback(FEEDBACK_ENDPOINT).catch(() => {}));
}
addEventListener("pagehide", () => openPoll?.leave());
// Offline cache (sw.js). On https only; on localhost it is off unless ?sw=on.
if ("serviceWorker" in navigator && (location.protocol === "https:" || params.get("sw") === "on")) {
  navigator.serviceWorker.register(new URL("../sw.js", import.meta.url)).catch(() => { /* the app works without it */ });
}
