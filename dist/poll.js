// The short survey at the end, on both screens: three questions, one press each, nothing to type.
// What is sent: the chosen answers and which screen. No name, picture, age or gender. It goes when
// all three are answered, or with what was answered when the visitor leaves.
import { APP_VERSION } from "./collect.js";
import { outbox } from "./outbox.js";

export const DEFAULT_FEEDBACK_ENDPOINT = "https://project-zek4t.vercel.app/api/feedback";
// ARTIFICIAL: questions, answers and their order. The codes are what is stored (api/feedback.mjs).
export const QUESTIONS = [
  { id: "feel", title: "오늘 어땠어요?", columns: 3, options: [["bad", "아쉬웠어요"], ["ok", "괜찮았어요"], ["fun", "재밌었어요"]] },
  { id: "good", title: "가장 좋았던 것은요?", columns: 2, options: [["capture", "얼굴 촬영"], ["reading", "풀이 내용"], ["character", "캐릭터"], ["card", "결과 카드"]] },
  { id: "worst", title: "아쉬웠던 것은요?", columns: 2, options: [["capture", "촬영이 어려움"], ["reading", "와닿지 않는 풀이"], ["text", "글이 많음"], ["slow", "오래 걸림"], ["none", "없었어요"]] },
];

const box = outbox("sang.feedback", "feedback");
export const flushFeedback = (endpoint = DEFAULT_FEEDBACK_ENDPOINT) => box.flush(endpoint);

/**
 * Builds the survey. Returns its node; `pick(n)` presses the n-th answer (from 0) of the first
 * question still open; `leave()` sends what was answered, once. onDone is called after the last.
 */
export function createPoll({ screen, endpoint = DEFAULT_FEEDBACK_ENDPOINT, onDone } = {}) {
  const picked = {}; let sent = false;
  const node = document.createElement("div"); node.className = "poll";
  const make = (tag, className, text = "") => { const n = document.createElement(tag); n.className = className; n.textContent = text; return n; };
  const leave = () => {
    if (sent || !endpoint || !Object.keys(picked).length) return;
    sent = true;
    box.add({ screen, ...picked, appVersion: APP_VERSION }, endpoint).catch(() => {});
  };
  const rows = QUESTIONS.map((q) => {
    const row = make("div", `poll-row n${q.columns}`);
    for (const [code, text] of q.options) {
      const b = make("button", "poll-chip", text); b.type = "button";
      b.addEventListener("click", () => {
        if (node.classList.contains("is-done")) return;
        picked[q.id] = code;
        for (const other of row.children) other.classList.toggle("is-on", other === b);
        if (Object.keys(picked).length < QUESTIONS.length) return;
        leave();
        node.classList.add("is-done");
        node.replaceChildren(make("p", "poll-thanks", "고마워요!"), make("p", "poll-note", "다음에 더 좋게 만들게요."));
        onDone?.();
      });
      row.append(b);
    }
    const section = make("div", "poll-q"); section.append(make("h3", "", q.title), row); node.append(section);
    return row;
  });
  const pick = (n) => { const open = QUESTIONS.findIndex((q) => !(q.id in picked)); rows[open]?.children[n]?.click(); };
  return { node, pick, leave };
}
