// "어떻게 재나요?" as one long page that is scrolled, for both screens: the sections (words and
// drawings from how.js) and the part that follows the scroll. Every section marked data-scrub gets
//   --p  how far its drawing has been scrolled into view (0 to 1): the drawing builds up with it
//   --q  the same for its words
//   --d  where its middle is, in screen heights from the middle of the screen: things at different
//        depths move by different amounts of it
// The values glide after the scroll. How each thing looks is in the two stylesheets.
// ARTIFICIAL: every distance and speed here and in the stylesheets.
import { h, button } from "./kit.js";
import { HOW_TITLE, HOW_PROMISE, STEPS } from "./how.js";

/** A line from how.js: the words between ⟦ ⟧ in bold. */
const rich = (tag, className, text) => h(tag, className, ...text.split(/⟦|⟧/).map((chunk, i) => (i % 2 ? h("strong", "", chunk) : chunk)));
/** A part of a line or heading that comes up in its turn. */
const turn = (node, i) => { node.style.setProperty("--i", i); node.classList.add("how-turn"); return node; };
const scrubbed = (className, ...children) => { const node = h("section", className, ...children); node.dataset.scrub = ""; return node; };

/** The sections, top to bottom. `start` is run by the button at the end. */
export function howSections(start) {
  const opening = scrubbed("how-hero", h("h2", "", HOW_TITLE), rich("p", "how-promise", HOW_PROMISE), h("p", "how-down", "↓"));
  let no = 0;
  const steps = STEPS.map((s, i) => {
    const numbered = !s.aside && !s.notice;
    if (numbered) no += 1;
    const art = s.notice ? null : h("div", "how-art");
    if (art) art.innerHTML = s.art(); // our own drawing, from how.js
    const words = h("div", "how-words",
      ...(s.notice ? [] : [turn(h("b", s.aside ? "how-no aside" : "how-no", s.aside ? "잠깐!" : String(no)), 0)]),
      turn(h("h3", "", s.title), 1),
      // "* " starts a footnote; "** " a footnote about a limit, in its own colour and shown with one star
      ...s.lines.map((l, k) => turn(l.startsWith("** ") ? rich("p", "how-foot limit", l.slice(1)) : rich("p", s.notice ? "how-item" : l.startsWith("* ") ? "how-foot" : "", l), k + 2)));
    if (i === STEPS.length - 1) {
      words.append(turn(button("how-start", start, "내 관상 보기"), s.lines.length + 2));
    }
    // the large pale number behind a step; the side notes have none
    const ghost = numbered ? [h("span", "how-ghost", String(no))] : [];
    ghost[0]?.setAttribute("aria-hidden", "true");
    return scrubbed(`how-step${i % 2 && !s.notice ? " flip" : ""}${s.aside ? " note" : ""}${s.wide ? " wide" : ""}${s.notice ? " how-last" : ""}`, ...ghost, ...(art ? [art] : []), words);
  });
  return [opening, ...steps];
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** Follows the scroll of `scroller` (an element, or window) for the sections inside `root`.
 *  `each(scrolled, screenHeight)` is called on every frame. Returns a function that stops it. */
export function followScroll(root, scroller = window, each = () => {}) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const parts = [...root.querySelectorAll("[data-scrub]")].map((node) => ({ node, art: node.querySelector(".how-art"), words: node.querySelector(".how-words"), now: null }));
  let frame = 0; let scrolled = null;
  function tick() {
    const high = scroller === window ? innerHeight : scroller.clientHeight;
    const top = scroller === window ? scrollY : scroller.scrollTop;
    scrolled = scrolled === null || still ? top : scrolled + (top - scrolled) * 0.14;
    for (const part of parts) {
      const box = part.node.getBoundingClientRect();
      // 0 when its top edge is near the foot of the screen, 1 once it is well inside
      const seen = (child) => (child && !still ? clamp((high * 0.94 - box.top - child.offsetTop) / (high * 0.56), 0, 1) : 1);
      const want = [seen(part.art), seen(part.words), still ? 0 : clamp((box.top + box.height / 2 - high / 2) / high, -1.2, 1.2)];
      const next = part.now ? part.now.map((v, i) => (Math.abs(want[i] - v) < 0.002 ? want[i] : v + (want[i] - v) * 0.16)) : want;
      if (!part.now || next.some((v, i) => v !== part.now[i])) {
        ["--p", "--q", "--d"].forEach((name, i) => part.node.style.setProperty(name, next[i].toFixed(4)));
        part.now = next;
      }
    }
    each(scrolled, high);
    frame = requestAnimationFrame(tick);
  }
  tick();
  return () => cancelAnimationFrame(frame);
}
