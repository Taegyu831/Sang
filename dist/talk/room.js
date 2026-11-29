// What stands around the old man: a folding screen, a hanging scroll (觀相), books and a pot of plum
// blossom, drawn in the character's own thick line and flat colours. The kinds of things were picked
// from photos of real fortune-telling offices; nothing is traced from them.
// ARTIFICIAL: every shape, colour, place and size here.
// Coordinates are the stage's own: 1920 x 1080, ten to a rem. The table's top edge is at y 930.
const INK = "#1f3b30", WHITE = "#fcfcf8", LIME = "#d6f26a", SOFT = "#e9f6b6", GREEN = "#3f9a6c", WOOD = "#b98259", PINK = "#f4b3a6", PAPER = "#f7f1de", RED = "#d9715a", HILL_FAR = "#c4dcbc", HILL_NEAR = "#8fbd94";
const S = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
const r = (x, y, w, h, fill, rx = 8, more = S) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`;
const at = (x, y, body, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
const branch = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const flower = (x, y, k = 1) => at(x, y, [0, 72, 144, 216, 288].map((a) => `<circle cx="${(12 * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(12 * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="10" fill="${PINK}" stroke="${INK}" stroke-width="3"/>`).join("") + `<circle r="5" fill="${LIME}"/>`, k);

/** Two panels of one height, painted with a sun and distant hills. */
function screen(tall) {
  return [0, 1].map((i) => {
    const x = i * 132;
    const hill = (top, fill) => `<path d="M${x + 16} ${top + 60}q24 -${70 + i * 12} 52 -34q22 -${36 + i * 22} 50 4V${tall - 40}h-102z" fill="${fill}"/>`;
    return r(x, 0, 130, tall, WOOD) + r(x + 13, 20, 104, tall - 40, PAPER, 3) + `<circle cx="${x + (i ? 90 : 46)}" cy="100" r="22" fill="${i ? PAPER : PINK}"/>`
      + hill(270, HILL_FAR) + hill(370, HILL_NEAR) + r(x + 13, 20, 104, tall - 40, "none", 3);
  }).join("");
}
/** A hanging scroll, its characters one under another. */
const scroll = (word) => branch("M30 22 80 -30 130 22", 5) + `<circle cx="80" cy="-32" r="8" fill="${INK}"/>` + r(12, 20, 136, 420, SOFT) + r(32, 62, 96, 336, PAPER, 4)
  + [...word].map((c, i, all) => `<text x="80" y="${256 - (all.length - 1) * 48 + i * 96}" text-anchor="middle" font-family="AppleMyungjo, 'Nanum Myeongjo', serif" font-weight="700" font-size="76" fill="${INK}">${c}</text>`).join("")
  + r(88, 352, 24, 26, RED, 4, "") + r(0, 4, 160, 26, WOOD, 13) + r(0, 432, 160, 28, WOOD, 14);
/** These two stand on y = 0. */
const books = () => r(0, -34, 170, 34, GREEN) + r(14, -66, 146, 32, WHITE) + r(4, -94, 150, 28, LIME);
const pot = () => branch("M60 -80C50 -130 70 -150 40 -190M56 -128C82 -140 88 -160 104 -170", 8) + flower(40, -192) + flower(106, -172, 0.85) + flower(62, -148, 0.8)
  + `<path d="M18 -84h86l-12 84h-62z" fill="${WHITE}" ${S}/>` + r(10, -96, 102, 20, GREEN, 8);

const TABLE = 933;
export const ROOM = `<svg viewBox="0 0 1920 1080" width="100%" height="100%" overflow="visible">`
  + at(-40, 340, screen(565), 1.05) + at(770, 280, scroll("觀相"), 1.05) + at(28, TABLE, books()) + at(806, TABLE, pot(), 1.05) + `</svg>`;
