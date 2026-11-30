// A QR code as an SVG element, drawn on the page (no network). Used for the take-home couple picture.
// The encoder is loaded only when needed; if it is missing, there is simply no QR code.
let encoder = null;
const load = () => (encoder ??= import("../vendor/qrcode/qrcode.mjs").then((m) => m.default, () => null));

/** Resolves to an <svg> that a phone camera reads as `text`, or null. Dark modules in currentColor. */
export async function qrSvg(text) {
  const qrcode = await load();
  if (!qrcode || !text) return null;
  try {
    const code = qrcode(0, "M");
    code.addData(text);
    code.make();
    const n = code.getModuleCount();
    const size = n + 8; // four modules of quiet zone on each side
    let path = "";
    for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) if (code.isDark(r, c)) path += `M${c + 4} ${r + 4}h1v1h-1z`;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
    svg.setAttribute("shape-rendering", "crispEdges");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "사진 받기 QR 코드");
    svg.innerHTML = `<rect width="${size}" height="${size}" fill="#fff"/><path d="${path}" fill="currentColor"/>`;
    return svg;
  } catch (error) {
    console.warn("no QR code", error);
    return null;
  }
}
