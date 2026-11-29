// "어떻게 재나요?": how the app measures, compares and words a reading, in plain words, with a small
// drawing for each step. Shown below the start screen as one long page (built by how-page.js for both
// screens). Everything said here has to stay true to the code: when the measuring, the standards or
// the wording change, change this file too. Words between ⟦ ⟧ are shown bold. The drawings are illustrations, not a visitor's data.
// Classes how-dot, how-pop, how-grow, how-bar, how-cross and how-you (with --i, their order) are drawn
// in step with the scroll by the stylesheets.

import { POINTS, OUTLINE, OVAL } from "./face-dots.js";
const INK = "#1f3b30"; const LIME = "#d6f26a"; const SOFT = "#e9f6b6"; const WHITE = "#fcfcf8"; const GREEN = "#3f9a6c"; const SKIN = "#ffdcc2";
const pop = (i, body) => `<g class="how-pop" style="--i:${i}">${body}</g>`;
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" aria-hidden="true">${body}</svg>`;
const text = (x, y, words, { size = 17, fill = INK, anchor = "middle", weight = 800 } = {}) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${words}</text>`;
const box = (x, y, w, h, fill, r = 16, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
/** A simple face; `turn` slides the features, as a head turned to one side shows them. */
function face(cx, cy, s, { turn = 0, mood = "calm" } = {}) {
  const t = turn * 20;
  const mouth = mood === "smile" ? `M${t - 18} 30 Q${t} 52 ${t + 18} 30` : `M${t - 16} 36 Q${t} 40 ${t + 16} 36`;
  return `<g transform="translate(${cx} ${cy}) scale(${s})"><ellipse rx="62" ry="78" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>
    <g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="M${t - 34} -24 q12 -8 24 0 M${t + 10} -24 q12 -8 24 0"/><path d="M${t} -8 q${6 + turn * 8} 20 -4 24"/><path d="${mouth}"/></g>
    <circle cx="${t - 22}" cy="-8" r="5" fill="${INK}"/><circle cx="${t + 22}" cy="-8" r="5" fill="${INK}"/></g>`;
}
/** A face made of its points: the average face the model is built on (face-dots.js), with the outlines
 *  of eyes, brows, nose, lips and jaw drawn heavier. The ten iris points, which bring the count to
 *  478, are placed by us in the middle of each eye. They come up from the forehead down.
 *  ARTIFICIAL: sizes, colours and the order. */
function dots(cx, cy, s = 13.4) {
  const mid = (a, b) => [(POINTS[a][0] + POINTS[b][0]) / 2, (POINTS[a][1] + POINTS[b][1]) / 2];
  const iris = [mid(33, 133), mid(362, 263)].flatMap(([x, y]) => [[x, y], [x - 0.5, y], [x + 0.5, y], [x, y - 0.4], [x, y + 0.4]]);
  const heavy = new Set(OUTLINE);
  const at = ([x, y]) => [(cx + x * s).toFixed(1), (cy - (y + 0.57) * s).toFixed(1)]; // 0.57: the middle of the face
  const eyes = new Set([33,7,163,144,145,153,154,155,133,246,161,160,159,158,157,173,263,249,390,373,374,380,381,382,362,466,388,387,386,385,384,398]);
  const nearEye = ([x, y]) => Math.abs(Math.abs(x) - 3.15) < 1.75 && Math.abs(y - 2.6) < 0.85;
  const rows = Array.from({ length: 30 }, () => "");
  [...POINTS, ...iris].forEach((p, i) => {
    const [x, y] = at(p);
    const k = i - POINTS.length; // 0 and up: an iris point, every fifth one the pupil
    const strong = heavy.has(i);
    // the eyes are small and crowded: their points are drawn finer, so that the lids and the pupil show
    const r = k >= 0 ? (k % 5 ? 0.8 : 2.9) : eyes.has(i) ? 1.35 : strong ? 2.1 : 1.05;
    rows[Math.min(29, Math.floor(((8.3 - p[1]) / 17.8) * 30))] += `<circle cx="${x}" cy="${y}" r="${r}" fill="${strong || k >= 0 ? INK : GREEN}"${!strong && k < 0 && nearEye(p) ? ' opacity="0.35"' : ""}/>`;
  });
  const skin = `<polygon points="${OVAL.map((i) => at(POINTS[i]).join(",")).join(" ")}" fill="${SKIN}" opacity="0.45"/>`;
  return skin + rows.map((r, i) => `<g class="how-dot" style="--i:${i}">${r}</g>`).join("");
}
const arrow = (x, y, w = 44) => `<path d="M${x} ${y} h${w} m-14 -12 l14 12 l-14 12" fill="none" stroke="${GREEN}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
const badge = (x, y, ok) => `<circle cx="${x}" cy="${y}" r="17" fill="${ok ? LIME : WHITE}" stroke="${INK}" stroke-width="4"/><path d="${ok ? `M${x - 7} ${y} l5 6 l10 -11` : `M${x - 6} ${y - 6} l12 12 M${x + 6} ${y - 6} l-12 12`}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
const measure = (x1, y1, x2, y2, color) => {
  const flat = Math.abs(y2 - y1) < Math.abs(x2 - x1);
  const end = (x, y) => (flat ? `M${x} ${y - 9} v18` : `M${x - 9} ${y} h18`);
  return `<path d="M${x1} ${y1} L${x2} ${y2} ${end(x1, y1)} ${end(x2, y2)}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/>`;
};

export const HOW_TITLE = "어떻게 재나요?";

// Said on the first page too: whoever opens this must not take it for a chatbot's answer.
export const HOW_PROMISE = "AI 챗봇에게 사진을 보여 주고 받은 답이 아니라, 재는 과정부터 ⟦직접 구현한 풀이⟧예요.";

export const STEPS = [
  {
    // not one of the numbered steps. Only the face points come from a ready-made model (MediaPipe);
    // the only generative AI is the couple picture. Keep this true.
    aside: true,
    title: "챗봇에게 묻는 방식이 아니에요",
    lines: [
      "ChatGPT나 Gemini에 사진을 올리고 \"관상 봐 줘\" 해서 ⟦받는 답이 아니에요⟧. 풀이를 만들 때 ⟦생성형 AI를 부르지 않아요⟧.",
      "얼굴의 점을 찾는 데는 ⟦공개된 얼굴 인식 모델(구글 MediaPipe)⟧\u2060을 써요. 그 점으로 고개 각도를 바로잡고, 좋은 장면을 모으고, 비율을 재고, 기준과 비교해 풀이를 고르는 과정은 ⟦저희가 직접 구현했어요⟧.",
      "* 생성형 AI를 쓰는 곳은 하나, 전시 화면에서 원할 때 만들어 주는 ⟦연인 사진뿐⟧이에요.",
    ],
    art: () => svg(`${["내 사진", "AI 챗봇", "관상 답"].map((name, i) => `${box(22 + i * 130, 28, 96, 46, WHITE, 23, `stroke="${INK}" stroke-width="3" opacity="0.45"`)}${text(70 + i * 130, 57, name, { fill: "#8a968f" })}${i < 2 ? `<g opacity="0.35">${arrow(122 + i * 130, 51, 22)}</g>` : ""}`).join("")}
      <path class="how-cross" d="M40 20 L360 84" stroke="#e2703a" stroke-width="5" opacity="0.8" stroke-linecap="round"/>
      ${["점 찾기", "바로 세우기", "장면 모으기", "비율 재기", "기준과 비교", "풀이 고르기"].map((name, i) => {
        const col = i < 3 ? i : 5 - i; const x = 22 + col * 130; const y = i < 3 ? 140 : 204; // the second row runs back
        const turn = i === 2 ? `<path d="M${x + 48} 190 v10 m-7 -7 l7 7 l7 -7" fill="none" stroke="${GREEN}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : "";
        const next = i < 2 ? arrow(x + 101, y + 23, 22) : i > 2 && i < 5 ? `<g transform="rotate(180 ${x - 17} ${y + 23})">${arrow(x - 28, y + 23, 22)}</g>` : "";
        return pop(i + 1, `${box(x, y, 96, 46, i ? LIME : WHITE, 23, `stroke="${INK}" stroke-width="3"`)}${text(x + 48, y + 29, name, { size: 15 })}${next}${turn}`);
      }).join("")}
      ${box(157, 268, 22, 16, LIME, 8, `stroke="${INK}" stroke-width="2"`)}${text(187, 282, "직접 구현", { size: 14, anchor: "start" })}`),
  },
  {
    title: "얼굴에 점을 찍어요",
    lines: [
      "카메라 그림에서 얼굴의 ⟦점 478곳⟧을 찾아요. 눈꼬리, 콧방울, 입꼬리, 턱선 같은 자리예요.",
      "* 이 계산은 ⟦이 기기 안에서⟧ 해요. 촬영 영상은 ⟦어디에도 올리지 않아요⟧.",
    ],
    art: () => svg(`${dots(200, 150)}${pop(5, `${box(298, 36, 88, 38, LIME, 19)}${text(342, 61, "점 478개")}`)}`),
  },
  {
    title: "고개가 조금 틀어져도 괜찮아요",
    wide: true, // a wider box for the words, so the title stays on one line
    lines: [
      "사진 한 장만 보지 않고, ⟦세 방향에서 여러 번⟧ 재요.",
      "카메라 화면은 평면이라 고개가 틀어지면 길이가 달라 보여요. 그래서 ⟦틀어진 정도를 계산해 정면에서 본 값으로 고치고⟧, 정면, 왼쪽, 오른쪽의 값을 평균 내요.",
      "* 너무 돌렸거나, 웃거나, 눈을 감은 순간은 빼요.\n돌리지 않으면 정면 장면만 써요. 고친 값에도 오차는 남아요.",
    ],
    // three views, each set straight, flow into one value
    art: () => svg(`${["왼쪽", "정면", "오른쪽"].map((name, i) => pop(i, `${face(80 + i * 120, 82, 0.68, { turn: (i - 1) * 0.75 })}${text(80 + i * 120, 162, name, { size: 16 })}`)).join("")}
      ${pop(3, `<g fill="none" stroke="${GREEN}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M88 176 L142 214 m-17 -1 l17 1 l-5 -16"/><path d="M200 176 v36 m-10 -10 l10 10 l10 -10"/><path d="M312 176 L258 214 m17 -1 l-17 1 l5 -16"/></g>`)}
      ${pop(4, `${box(116, 228, 168, 48, LIME, 24, `stroke="${INK}" stroke-width="3"`)}${text(200, 259, "하나의 값", { size: 19 })}`)}`),
  },
  {
    title: "크기가 아니라 비율을 재요",
    lines: [
      "카메라와의 거리에 따라 크기는 달라지니, ⟦서로 나눈 값⟧을 써요. 예를 들면 ⟦코 폭 ÷ 얼굴 폭⟧, 눈 사이 ÷ 눈 길이예요.",
      "이마, 눈, 코, 입, 광대, 턱, 얼굴의 위아래 구간처럼 ⟦19가지 항목⟧을 살펴요.",
      "* ⟦눈썹은⟧ 앞머리나 화장에 가려져서 ⟦읽지 않아요⟧. 이마는 읽지만, 앞머리에 가리면 어림한 값이라 덜 정확할 수 있어요.",
    ],
    art: () => svg(`<ellipse cx="150" cy="150" rx="94" ry="120" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>
      <g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="M104 112 q16 -10 32 0 M164 112 q16 -10 32 0"/><path d="M150 132 q10 34 -2 44"/><path d="M124 214 q26 12 52 0"/></g><circle cx="120" cy="134" r="7" fill="${INK}"/><circle cx="180" cy="134" r="7" fill="${INK}"/>
      <g class="how-grow" style="--i:0">${measure(58, 164, 242, 164, GREEN)}</g><g class="how-grow" style="--i:2">${measure(120, 188, 180, 188, "#e2703a")}</g>
      ${pop(1, `${box(262, 98, 126, 40, GREEN, 20)}${text(325, 124, "얼굴 폭", { fill: WHITE })}`)}${pop(3, `${box(262, 152, 126, 40, "#e2703a", 20)}${text(325, 178, "코 폭", { fill: WHITE })}`)}${pop(5, text(325, 230, "코 ÷ 얼굴", { size: 21 }))}`),
  },
  {
    title: "평균에서 얼마나 다른지 봐요",
    lines: [
      "항목마다 보통 값과, 사람마다 흔히 벌어지는 한 칸의 크기를 정해 두었어요. ⟦반 칸 안이면 '보통'⟧, 벗어날수록 ⟦'살짝', 그냥, '꽤'⟧로 나눠요.",
      "* 지금의 보통 값은 적은 인원의 측정(⟦주요 항목은 7명⟧)과 표준 얼굴로 잡은 ⟦임시값⟧이에요.\n표본이 많이 모일수록 기준값은 더 명확하게 잡을 수 있어요.",
    ],
    art: () => svg(`${box(30, 128, 340, 44, WHITE, 22, `stroke="${INK}" stroke-width="4"`)}${box(150, 132, 100, 36, SOFT, 18)}${box(300, 132, 66, 36, LIME, 18)}
      <path d="M200 110 v18 M200 172 v18" stroke="${INK}" stroke-width="4" stroke-dasharray="6 8"/>${text(200, 100, "보통 값")}${text(200, 156, "보통")}
      ${text(86, 212, "좁은 편", { fill: GREEN })}${text(314, 212, "넓은 편", { fill: GREEN })}
      <g class="how-you"><path d="M322 118 l-12 -22 h24 z" fill="${INK}"/>${box(284, 52, 76, 38, INK, 19)}${text(322, 77, "내 값", { fill: WHITE })}</g>
      ${pop(5, text(200, 258, "눈에 띄게 다른 곳일수록 먼저 말해요", { size: 16, weight: 700 }))}`),
  },
  {
    title: "관상 풀이와 짝지어요",
    lines: [
      "'넓은 콧방울', '큰 눈'처럼 ⟦한쪽으로 기운 곳⟧마다, 사람들이 흔히 말해 온 ⟦관상 풀이⟧를 모아 정리해 두었어요.",
      "** 풀이는 관상가의 자문 없이, 인터넷에 알려진 이야기를 모아 추리고 우리가 다듬은 것이라 임의적인 면이 있어요.",
      "** 부위와 풀이를 하나씩 짝지었어요. 원래 관상처럼 부위들이 서로 주고받는 영향까지 얼굴 전체로 보지는 못해요.",
    ],
    art: () => svg(`${["큰 눈", "넓은 콧방울", "큰 입"].map((name, i) => `${pop(i * 2, `${box(22, 46 + i * 82, 148, 52, WHITE, 26, `stroke="${INK}" stroke-width="4"`)}${text(96, 79 + i * 82, name)}`)}${pop(i * 2 + 1, `${arrow(188, 72 + i * 82, 34)}${box(244, 46 + i * 82, 138, 52, LIME, 26)}${text(313, 79 + i * 82, ["풍부한 감수성", "재물 그릇", "행동력"][i], { size: 16 })}`)}`).join("")}`),
  },
  {
    title: "두드러진 두 곳으로 말을 시작해요",
    lines: [
      "'어떤 사람'인지 말하는 ⟦첫 문장⟧은, 눈에 띄면서 ⟦촬영마다 덜 흔들리는 두 부위⟧의 풀이로 만들어요. 그리고 그 두 곳부터 까닭을 설명해요.",
      "⟦일과 사랑⟧도 그 두 부위부터, 부위에 정해 둔 풀이를 말해요. 같은 부위에 뜻이 닿는 말이 여럿이면 방문할 때 하나를 골라요.",
      "⟦인연⟧은 그 두 부위에, ⟦인간관계 연구⟧를 참고해 우리가 짝지은 말이에요. 성격마다 맞는 상대를 밝힌 연구는 없어요.",
      "사진 속 상대는 ⟦잘 맞는 상대의 성격이 읽히는 부위⟧ 한 곳을 넣어 그려요. 이 짝도 우리가 지었어요.",
      "⟦시기⟧는 부위의 풀이를 ⟦네 갈래(밀고 나감, 어울림, 감성, 꾸준함)⟧에 더해 보고 골라요.",
      "문장은 ⟦미리 써 둔 것⟧을 골라 이어 붙여요. 말투는 몇 가지 중에서 무작위로 골라요. 풀이를 ⟦AI가 지어내지 않아요⟧.",
    ],
    art: () => svg(`${[["처진 입꼬리", "강한 신념"], ["넓은 광대", "야망"]].map(([part, word], i) => `${pop(i, `${box(30 + i * 180, 28, 160, 50, WHITE, 25, `stroke="${INK}" stroke-width="4"`)}${text(110 + i * 180, 60, part)}`)}${pop(i + 2, `<path d="M${110 + i * 180} 90 v24 m-10 -10 l10 10 l10 -10" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${box(40 + i * 180, 126, 140, 46, LIME, 23)}${text(110 + i * 180, 155, word)}`)}`).join("")}
      ${pop(4, `<path d="M200 188 v24 m-10 -10 l10 10 l10 -10" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`)}
      ${pop(5, `${box(28, 226, 344, 56, INK, 28)}${text(200, 261, "강한 신념과 야망이 돋보이는 사람", { fill: WHITE })}`)}`),
  },
  {
    title: "이것만은 알아 두세요",
    lines: [
      "관상은 ⟦과학으로 확인된 것이 아니에요⟧. 재미와 참고로만 들어 주세요.",
      "나이대와 성별은 ⟦풀이를 바꾸지 않아요⟧. 사진과 이름은 ⟦저장하지 않고⟧, 얼굴 ⟦비율 숫자만⟧ 나이대, 성별과 함께 이름 없이 통계로 모아요.",
      "전시 화면의 연인 사진은 ⟦직접 고른 경우에만⟧, 얼굴 사진을 ⟦AI(OpenAI)⟧에 보내 만들어요.",
    ],
    art: () => svg(`${face(112, 130, 1.05, { mood: "smile" })}
      ${[["얼굴 사진", false], ["이름", false], ["비율 숫자", true]].map(([name, kept], i) => pop(i + 1, `${box(216, 56 + i * 62, 164, 46, kept ? LIME : WHITE, 23, `stroke="${INK}" stroke-width="3"`)}${text(282, 85 + i * 62, name)}${badge(352, 79 + i * 62, kept)}`)).join("")}${pop(5, text(298, 266, "저장하는 것은 숫자뿐", { size: 16 }))}`),
  },
];
