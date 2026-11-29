// The big screen's way into "어떻게 재나요?" (words in how.js, the page itself in how-page.js).
//   0. A small moving arrow at the foot of the start screen says that something is below.
//   1. One scroll down only turns it into a sign: scroll once more. Without a second scroll in time,
//      the arrow comes back and the next scroll counts as the first again.
//   2. The second scroll slides the start screen away. Below it is one long page that scrolls freely,
//      like any web page: drawings and words build up with the scroll, and things at different depths
//      move at different speeds. Nothing floats behind them (taken out 2026-11-29).
// A new scroll up at the very top, the close button or Esc goes back to the start screen.
// ARTIFICIAL: every time and distance below, and the look.
import { h, button } from "./kit.js";
import { howSections, followScroll } from "./how-page.js";

const T = {
  again: 3500, // the second scroll must come within this
  quiet: 220, // wheel events closer together than this are one scroll (a trackpad sends many)
  settle: 650, // two scrolls on the start screen are at least this far apart
  renew: 1100, // while a long glide goes on, a clearly stronger push after this is a new scroll
  slide: 800, // the slide between the two screens (also in the stylesheet)
  idle: 90000, // left alone, the explanation closes
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Turns the stream of wheel events into single scrolls: calls back with 1 (down) or -1 (up). */
export function scrollSteps(step, now = () => performance.now()) {
  let lastEvent = -1e9; let lastStep = -1e9; let lastSize = 0;
  return (deltaY) => {
    const t = now(); const size = Math.abs(deltaY);
    if (size < 4) return;
    const fresh = t - lastEvent > T.quiet;
    const pushed = t - lastStep > T.renew && size > 20 && size > lastSize * 1.6;
    lastEvent = t; lastSize = size;
    if ((fresh && t - lastStep > T.settle) || pushed) { lastStep = t; step(Math.sign(deltaY)); }
  };
}

export function createHow({ cover, start }) {
  const content = howSections(() => { close(true); start(); });
  const scroller = h("div", "how-scroll", ...content);
  scroller.tabIndex = -1;
  const bar = h("i", "how-progress");
  const layer = h("div", "how", scroller, bar, button("how-close", () => close(), "처음 화면으로 ↑"));
  layer.hidden = true;
  const hint = button("how-hint", () => show(), h("span", "", "어떻게 재나요?"), h("i", ""));
  cover.append(hint);
  const peek = h("div", "how-peek", h("b", "", "한 번 더 내리면"), h("span", "", "어떻게 재는지 알려 드려요"), h("i", ""), h("strong", "", "↓"));
  peek.style.setProperty("--again", `${T.again}ms`);
  document.body.append(layer, peek);

  let open = false; let openedAt = 0; let waiting = null; let idle = null; let leaving = null; let stop = () => {};
  /** The bar along the top, on every frame. */
  function progress(scrolled, high) {
    bar.style.transform = `scaleX(${clamp(scrolled / Math.max(1, scroller.scrollHeight - high), 0, 1).toFixed(4)})`;
  }
  function rest() { clearTimeout(idle); idle = setTimeout(() => close(), T.idle); }
  /** Back on the start screen: nothing of the explanation is left over it. */
  function rested() { layer.hidden = true; stop(); stop = () => {}; }
  function forget() { clearTimeout(waiting); waiting = null; peek.classList.remove("is-on"); cover.classList.remove("is-lifted"); }
  function show() {
    forget(); clearTimeout(leaving);
    open = true; openedAt = performance.now();
    layer.hidden = false; scroller.scrollTop = 0;
    stop(); stop = followScroll(scroller, scroller, progress);
    void layer.offsetHeight; // so that the slide starts from below
    layer.classList.add("is-up"); cover.classList.add("is-away");
    scroller.focus({ preventScroll: true });
    rest();
  }
  /** `atOnce`: without the slide, because another screen takes over. */
  function close(atOnce = false) {
    forget(); clearTimeout(idle); clearTimeout(leaving);
    open = false;
    layer.classList.remove("is-up"); cover.classList.remove("is-away");
    if (atOnce) rested(); else if (!layer.hidden) leaving = setTimeout(rested, T.slide);
  }
  /** One scroll (or arrow key) on the start screen. */
  function step(way) {
    if (way < 0) forget();
    else if (waiting) show();
    else {
      peek.classList.add("is-on"); cover.classList.add("is-lifted");
      waiting = setTimeout(forget, T.again);
    }
  }
  const gate = scrollSteps((way) => { if (!open) step(way); });
  // inside: only a scroll that starts at the very top, upwards, means "back"
  const back = scrollSteps((way) => { if (open && way < 0 && scroller.scrollTop <= 0 && performance.now() - openedAt > T.slide) close(); });
  // what is left of the swipe that opened the page must not scroll it
  let last = 0; let carried = false;
  layer.addEventListener("wheel", (event) => {
    const now = performance.now();
    if (now - openedAt < T.slide) carried = true;
    else if (now - last > T.quiet) carried = false;
    last = now;
    if (carried && now - openedAt < T.renew + T.slide) event.preventDefault();
  }, { passive: false });
  scroller.addEventListener("scroll", () => { if (open) rest(); }, { passive: true });
  return {
    close,
    wheel(deltaY) { gate(deltaY); back(deltaY); },
    get open() { return open; },
    /** Keys while the start screen or the explanation is up. True when the key was used. */
    key(k) {
      const down = k === "ArrowDown" || k === "PageDown";
      const up = k === "ArrowUp" || k === "PageUp" || k === "ArrowLeft";
      if (!open) {
        if (down) step(1); else if (k === "ArrowUp" || k === "PageUp") step(-1); else return false;
        return true;
      }
      const high = scroller.clientHeight;
      const atEnd = scroller.scrollTop >= scroller.scrollHeight - high - 4;
      if (k === "Escape" || (up && scroller.scrollTop <= 0)) close();
      else if (up) scroller.scrollBy({ top: -high * 0.6, behavior: "smooth" });
      else if (atEnd && (k === "Enter" || k === " " || k === "ArrowRight")) { close(true); start(); }
      else if (down || k === "Enter" || k === " " || k === "ArrowRight") scroller.scrollBy({ top: high * 0.6, behavior: "smooth" });
      rest();
      return true; // no key starts anything behind the explanation
    },
  };
}
