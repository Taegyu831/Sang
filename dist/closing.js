// The last words of a reading: used by the app's last page and by the design prototypes.
export const CLOSING_NOTES = [
  "동양철학에서 운이 좋다는 것은, 단순히 재수가 좋다는 뜻이 아닌, 좋은 기운이 들어왔을 때 그것을 제 것으로 만들 만큼, ⟦준비되어 있다⟧는 뜻으로 봅니다.",
  "관상 풀이는 ⟦날씨⟧처럼 참고하고,",
  "각자의 몫은 ⟦밭을 어떻게 일구어 나갈지⟧에 있습니다.",
];
// The quotation that opens the last page: a line from the I Ching (周易), in hanja and hangul.
export const CLOSING_QUOTE = {
  han: "君子藏器於身 待時而動",
  ko: "군자장기어신 대시이동",
  meaning: "군자는 몸에 기량을 갖추고, 때를 기다려 움직인다",
  source: "『주역』 계사전",
};
// The same words as the master says them (talk/). Keep the meaning
// the same as the written notes above when either one is changed.
// The first line is said while the saying appears; the others are also written under it, one by one.
export const CLOSING_SPOKEN = [
  `마지막으로 해드리고 싶은 말이 하나 있어요.`,
  `${CLOSING_QUOTE.source}에 나오는 말이에요.`,
  "동양철학에서 좋은 운은 단순한 재수가 아니에요.",
  "좋은 기운이 왔을 때 내 것으로 만들 만큼\n⟦준비되어 있다⟧는 뜻이죠.", // \n: where the last page breaks the line
  "오늘 풀이는 ⟦날씨⟧처럼 참고만 하세요.",
  "⟦밭을 어떻게 일굴지⟧는 {name}님 몫이에요.",
];
