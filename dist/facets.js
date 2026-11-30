// What each reading says, split by what it is about, so a region can be told as
// one connected paragraph instead of a stack of separate lines.
//
//   traits   성격과 기질      work    일과 재물     people  사람과 가정
//   early / mid / late        초년, 중년, 말년      caution 조심할 점
//
// Every entry is a short noun phrase so entries from different parts join
// cleanly ("예민함, 집중력, 감수성이 읽힙니다"). Written from the same
// collected readings as the summaries in parts.json; keys are "<card>.<dir>",
// or "<card>.<key>.<dir>" for cards that measure several things.
export const FACETS = {
  "forehead.high": { traits: ["지적임", "폭넓은 친화력", "강한 생활력"], work: ["학업과 출세운"], early: ["부모의 덕"], caution: ["이상만 좇는 경향"], people: ["여러 사람과 편히 어울리는 품"] },
  "forehead.low": { traits: ["판단력", "깊은 정", "한 분야에 깊이 집중하는 성향"], earlyMinus: ["일찍부터 스스로 해 나가야 하는 점"], work: ["감각을 살리는 예술 쪽 재능"] },
  "thirds.upperThird.high": { work: ["학업운"], early: ["부모 복", "든든한 뒷받침"], caution: ["현실 감각이 부족할 수 있는 면"] },
  "thirds.upperThird.low": { traits: ["풍부한 감성", "예체능 감각"], earlyMinus: ["오르내림이 있는 흐름"], late: ["스스로 길을 여는 힘"] },
  "thirds.middleThird.high": { work: ["활발한 사회 활동", "이른 자리 잡기"], mid: ["힘이 실리는 운"] },
  "thirds.middleThird.low": { midMinus: ["힘을 더 들여야 할 수 있는 흐름"], early: ["도드라지는 운"], late: ["도드라지는 운"] },
  "thirds.lowerThird.high": { traits: ["강한 인내심", "뛰어난 공감 능력"], late: ["안정된 생활", "든든한 뒷심"] },
  "thirds.lowerThird.low": { traits: ["순발력", "빠른 결정", "사교성"], caution: ["인내심이 약해질 수 있는 면", "통솔력이 부족할 수 있는 면"], work: ["홍보와 디자인에 맞는 순발력"], peopleMinus: ["빨리 뜨거워졌다 식는 마음"] },
  "eyeGap.high": { traits: ["넓은 마음", "사람을 받아 주는 너그러움", "느긋함"], work: ["복이 많은 재물운"], caution: ["돈을 헤프게 쓰는 버릇"], people: ["먼저 쉽게 열리는 마음"] },
  "eyeGap.low": { traits: ["예민한 감정", "집중력", "섬세함", "현실을 먼저 챙기는 면"], caution: ["가까운 사이에서 자주 부딪히는 면"], peopleMinus: ["가까운 사이의 잦은 다툼"] },
  "eyeSize.high": { traits: ["풍부한 감수성", "솔직한 표현", "사교성"], caution: ["유혹에 약한 면", "새것에 쉽게 끌려 유혹에 약한 면", "금방 싫증 내는 면"], work: ["넓은 무대에서 펼치는 활동력"], people: ["설렘이 자주 찾아오는 연애운"] },
  // work: parts.json eyeSize low ("건실하고 대기만성형이며 주로 자수성가합니다", n=1), wording chosen by the team 2026-11-29.
  "eyeSize.low": { traits: ["이성적인 판단", "신중함", "끈기", "끝까지 해내는 대기만성의 힘"], work: ["차곡차곡 스스로 일구는 성공"], people: ["좁지만 깊은 관계"] },
  // work: parts.json eyeOpen high ("...인자하고 부지런해 큰 부자가 될 운...", n=1), wording chosen by the team 2026-11-29.
  "eyeOpen.high": { traits: ["명랑함", "예리한 감각", "따뜻함"], work: ["부지런함이 불러오는 큰 재물"], caution: ["분위기에 약한 면"] },
  "eyeOpen.low": { traits: ["진중함", "강한 책임감", "통찰력"], people: ["좁고 깊은 인간관계"], work: ["꼼꼼함과 세심함으로 챙기는 재물운"] },
  "eyeTilt.high": { traits: ["강한 자존심", "의지", "승부욕", "실행력"], caution: ["남과 부딪히기 쉬운 성격"], work: ["도전에 강한 사업 감각"] },
  "eyeTilt.low": { traits: ["많은 정", "온화함", "깊은 배려심"], people: ["좋은 결혼운과 인덕"], caution: ["거절을 못 해 손해 보기 쉬운 면"], work: ["돌보고 가르치는 일의 재능"] },
  "eyeAsym.high": { traits: ["재치"], peopleMinus: ["가족과 마음을 맞추는 일"], caution: ["겉과 속이 다를 수 있는 면"], work: ["개성을 살리는 창작 재능"] },
  // "재물을 잘 지키는 힘": parts.json noseWidth high ("콧볼이 넓으면 처세술이 뛰어나고 재물을 잘 지킵니다", n=2), told with the vessel wording.
  "noseWidth.high": { traits: ["일을 주도하는 실천력"], work: ["재물을 담는 큰 그릇", "재물을 잘 지키는 힘", "경제 감각"], people: ["통 크게 베풀어 받는 사랑"] },
  "noseWidth.low": { traits: ["뛰어난 자기 관리"], workMinus: ["재물이 새기 쉬운 흐름"], caution: ["씀씀이에 지나치게 조심스러운 면"] },
  "noseLength.high": { traits: ["강한 자존심과 책임감", "기품", "한 우물을 파는 성향"], caution: ["융통성이 부족할 수 있는 면", "보수적인 태도"], work: ["한 우물을 파서 얻는 신뢰"] },
  "noseLength.low": { traits: ["융통성", "용기", "몸으로 하는 부지런함"], workMinus: ["재물이 모이기 어려운 흐름"] },
  "mouthFace.high": { traits: ["대담함", "행동력", "결단력"], work: ["큰일을 벌이는 리더십", "좋은 재물운과 장래성"], people: ["주변에 사람이 모이는 호탕함"] },
  "mouthFace.low": { traits: ["여린 마음", "신중함", "꼼꼼함", "성실함", "창의력과 예술성"], work: ["야무지게 끝맺는 마무리 힘"] },
  "lipFull.high": { traits: ["깊은 애정", "넉넉한 정", "꾸준한 노력"], work: ["풍족한 생활"], people: ["정에 푹 빠지는 사랑"] },
  "lipFull.low": { traits: ["명랑함", "순발력", "논리력", "말솜씨"], caution: ["차갑게 따지는 것처럼 보이는 면"], work: ["말로 사람을 움직이는 힘"] },
  "lipRatio.high": { traits: ["깊은 애정", "감수성", "풍부한 언어 능력"], caution: ["마음이 앞서 참견하기 쉬운 면"], people: ["아낌없이 주는 사랑"] },
  "lipRatio.low": { traits: ["원하는 것에 솔직한 태도", "타고난 활력"], caution: ["마음의 문을 쉽게 열지 않는 면"] },
  "mouthLift.high": { traits: ["낙천성", "사교성"], people: ["사람을 끄는 매력"], work: ["복이 따르는 밝은 운"], caution: ["씀씀이가 커지기 쉬운 점"] },
  "mouthLift.low": { traits: ["강한 신념", "신중함", "진지함"], caution: ["한번 정하면 잘 굽히지 않는 면"], work: ["소신을 지키며 일하는 신중함"] },
  "philtrum.high": { traits: ["강한 인내심", "느긋함"], work: ["재물이 따르는 복"], late: ["안정된 생활"], people: ["믿음으로 이어지는 부부 사이"] },
  "philtrum.low": { traits: ["활발함", "애교", "호기심"], caution: ["말과 행동이 앞서는 면", "쉽게 싫증 내는 면"], work: ["변화 속에서 찾는 새 기회"], people: ["빠르게 불붙는 뜨거운 연애"] },
  "cheek.high": { traits: ["야망", "추진력", "강한 자립심"], people: ["먼저 밀고 나가는 힘"], caution: ["가까운 사이에서 잘 굽히지 않는 면"], work: ["앞장서서 자수성가하는 리더십"] },
  "cheek.low": { traits: ["온순함", "실질적인 태도", "조화로운 인상"], work: ["남을 돕는 자리에서 얻는 인정"] },
  "jaw.high": { traits: ["강한 의지", "인내심", "목표를 끝까지 이루는 성실함"], late: ["든든한 운", "따르는 사람이 생기는 복"], caution: ["고집이 센 면"], work: ["끝까지 밀고 가는 사업 수완"], people: ["한결같이 성실한 애정"] },
  "jaw.low": { traits: ["정열", "깔끔한 인상"], lateMinus: ["나중에 버티는 힘이 덜할 수 있는 점"], work: ["면접에서 돋보이는 깔끔한 인상"] },
  "chin.high": { traits: ["깊은 배려심", "친절함"], late: ["안정된 생활", "따르는 사람이 생기는 복"], work: ["함께 일할 사람이 따르는 복"], people: ["가정을 아끼는 따뜻한 마음"] },
  "chin.low": { traits: ["열정", "목표 지향성", "리더의 기질"], peopleMinus: ["기복이 있는 연애"], lateMinus: ["기복이 있는 노후"], workMinus: ["모은 것을 지키는 일"] },
  "symmetry.high": { traits: ["안정된 마음", "일관성"] },
  "symmetry.low": { caution: ["기분이 오르내리는 면"], peopleMinus: ["가족과 마음을 맞추는 일"] },
};

/**
 * Other ways to say a part's work or people reading (the first one is the entry in FACETS). One of them is drawn
 * per visit, so that similar faces do not always hear the same words; each stays within what the same
 * collected readings say. Chosen by the team 2026-11-29; sources in docs/READING_ENGINE.md.
 */
export const VARIANTS = {
  "forehead.low": { work: ["감각을 살리는 예술 쪽 재능", "감성이 빛나는 예체능 적성", "느낌을 일로 바꾸는 감각"] },
  "thirds.lowerThird.low": { work: ["홍보와 디자인에 맞는 순발력", "사람을 상대하는 기획 감각", "가르치고 알리는 일의 적성"], peopleMinus: ["빨리 뜨거워졌다 식는 마음", "설렘이 빨리 가라앉는 점", "처음의 열기를 오래 잇는 일"] },
  "eyeSize.high": { caution: ["유혹에 약한 면", "새것에 쉽게 끌려 유혹에 약한 면", "금방 싫증 내는 면"], work: ["넓은 무대에서 펼치는 활동력", "앞에 나서서 키우는 성과", "크게 움직여 얻는 성공"], people: ["설렘이 자주 찾아오는 연애운", "표현이 풍부한 즐거운 연애", "누구와도 원만한 관계"] },
  "eyeOpen.low": { work: ["꼼꼼함과 세심함으로 챙기는 재물운", "계획을 세워 차근차근 이루는 성공", "통찰로 얻는 재물"] },
  "eyeTilt.high": { work: ["도전에 강한 사업 감각", "승부에 강한 사업 수완", "앞장서서 일구는 재물"] },
  "eyeTilt.low": { work: ["돌보고 가르치는 일의 재능", "사람을 살피는 상담의 재능", "따뜻함이 통하는 서비스 감각"] },
  "noseLength.high": { work: ["한 우물을 파서 얻는 신뢰", "일을 맡기면 든든한 믿음", "오래 지켜 쌓는 평판"] },
  "mouthFace.low": { work: ["야무지게 끝맺는 마무리 힘", "작은 것까지 챙기는 꼼꼼함", "섬세하게 다듬는 일 솜씨"] },
  "lipFull.low": { work: ["말로 사람을 움직이는 힘", "발표에서 돋보이는 말솜씨"] },
  "philtrum.low": { work: ["변화 속에서 찾는 새 기회", "새로운 일에 뛰어드는 활기", "여러 경험에서 얻는 감각"], people: ["빠르게 불붙는 뜨거운 연애", "첫눈에 끌리는 설렘", "즉흥적이라 즐거운 사랑"] },
  "cheek.high": { work: ["앞장서서 자수성가하는 리더십", "사람을 이끌어 키우는 재물", "세상에 영향을 주는 추진력"] },
  "chin.high": { work: ["함께 일할 사람이 따르는 복", "사람 덕에 든든하게 풀리는 일"], people: ["가정을 아끼는 따뜻한 마음", "좋은 짝을 만나는 복", "포근하게 품는 애정"] },
  "chin.low": { workMinus: ["모은 것을 지키는 일", "큰 투자에서의 재산 관리"] },
  "forehead.high": { people: ["여러 사람과 편히 어울리는 품", "넓게 이어지는 좋은 인연"] },
  "eyeGap.high": { people: ["먼저 쉽게 열리는 마음", "경계 없이 다가가는 다정함", "편하게 곁을 내주는 마음"] },
  "eyeGap.low": { peopleMinus: ["가까운 사이의 잦은 다툼", "예민함에서 오는 작은 다툼", "가까울수록 부딪히기 쉬운 점"] },
  "noseWidth.high": { people: ["통 크게 베풀어 받는 사랑", "넉넉한 마음이 부르는 호감", "아낌없는 씀씀이에 따르는 애정"] },
  "mouthFace.high": { people: ["주변에 사람이 모이는 호탕함", "먼저 다가가 넓히는 인연", "시원한 성격에 따르는 인기"] },
  "lipFull.high": { people: ["정에 푹 빠지는 사랑", "한번 주면 진한 애정", "마음을 듬뿍 쏟는 연애"] },
  "lipRatio.high": { people: ["아낌없이 주는 사랑", "먼저 챙기고 베푸는 애정", "주면서 행복한 연애"] },
  "philtrum.high": { people: ["믿음으로 이어지는 부부 사이", "책임감 있게 지키는 관계", "차분히 감정을 맞추는 사랑"] },
  "jaw.high": { people: ["한결같이 성실한 애정", "묵직하게 아끼는 사랑", "곁을 꾸준히 지키는 마음"] },
  "eyeAsym.high": { work: ["개성을 살리는 창작 재능", "주목받는 일에 맞는 끼", "남다른 시선의 예술 감각", "재물을 모으는 감각", "돈의 흐름을 읽는 눈", "알뜰히 불리는 재주"] },
  "cheek.low": { work: ["남을 돕는 자리에서 얻는 인정", "베풀면서 따라오는 명예", "봉사할 때 커지는 신뢰"] },
};

// Words that read as opposites when one visit hears both (the team's list, 2026-11-29). The one told
// first stays: the two words of the first sentence, then the parts in their order.
export const OPPOSITES = [["여린 마음", "야망"], ["온순함", "고집이 센 면"], ["신중함", "대담함"], ["사교성", "좁지만 깊은 관계"], ["사교성", "좁고 깊은 인간관계"], ["가정을 아끼는 따뜻한 마음", "가족과 마음을 맞추는 일"]];
export const opposed = (word, others) => OPPOSITES.some(([a, b]) => (word === a && others.includes(b)) || (word === b && others.includes(a)));

export function facetsOf(part) {
  return FACETS[`${part.id}.${part.key}.${part.dir}`] ?? FACETS[`${part.id}.${part.dir}`] ?? null;
}

// How each reading leans on four axes (+ or -, 2 is strong) and how it looks on
// a face. The axes are what the whole-person story is built from:
//   drive  주도(+) 신중(-)     social 사교(+) 내향(-)
//   feel   감성(+) 이성(-)     steady 꾸준(+) 순발(-)
export const AXES = {
  "forehead.high": { social: 1, feel: -1 },
  "forehead.low": { steady: 1, feel: 1, social: -1 },
  "thirds.upperThird.low": { feel: 1, drive: 1 },
  "thirds.middleThird.high": { drive: 1, social: 1 },
  "thirds.lowerThird.high": { steady: 2, feel: 1 },
  "thirds.lowerThird.low": { steady: -2, social: 1 },
  "eyeGap.high": { social: 1, steady: 1 },
  "eyeGap.low": { feel: 2, drive: -1 },
  "eyeSize.high": { feel: 2, social: 2 },
  "eyeSize.low": { feel: -2, drive: -1, steady: 2, social: -1 },
  "eyeOpen.high": { social: 1, feel: 1 },
  "eyeOpen.low": { drive: -1, steady: 1, social: -1 },
  "eyeTilt.high": { drive: 2 },
  "eyeTilt.low": { feel: 2, social: 1, drive: -1 },
  "noseWidth.high": { drive: 2 },
  "noseWidth.low": { drive: -1, steady: 1 },
  "noseLength.high": { steady: 2, drive: -1 },
  "noseLength.low": { steady: -1, drive: 1 },
  "mouthFace.high": { drive: 2, social: 1 },
  "mouthFace.low": { drive: -2, steady: 1 },
  "lipFull.high": { feel: 2, steady: 1 },
  "lipFull.low": { feel: -2, social: 1, steady: -1 },
  "lipRatio.high": { feel: 2, social: 1 },
  "mouthLift.high": { social: 2 },
  "mouthLift.low": { drive: -1, steady: 1 },
  "philtrum.high": { steady: 2 },
  "philtrum.low": { steady: -2, social: 1 },
  "cheek.high": { drive: 2 },
  "cheek.low": { drive: -1 },
  "jaw.high": { drive: 1, steady: 2 },
  "jaw.low": { feel: 1 },
  "chin.high": { feel: 1, social: 1, steady: 1 },
  "chin.low": { drive: 2 },
  "symmetry.high": { steady: 1 },
};

export const LOOKS = {
  "forehead.high": "넓은 이마", "forehead.low": "좁은 이마",
  "thirds.upperThird.high": "긴 상정", "thirds.upperThird.low": "짧은 상정",
  "thirds.middleThird.high": "긴 중정", "thirds.middleThird.low": "짧은 중정",
  "thirds.lowerThird.high": "긴 하정", "thirds.lowerThird.low": "짧은 하정",
  "eyeGap.high": "먼 눈 사이", "eyeGap.low": "가까운 눈 사이",
  "eyeSize.high": "큰 눈", "eyeSize.low": "작은 눈",
  "eyeOpen.high": "동그랗게 열린 눈", "eyeOpen.low": "가늘고 긴 눈",
  "eyeTilt.high": "올라간 눈꼬리", "eyeTilt.low": "처진 눈꼬리",
  "eyeAsym.high": "크기가 다른 두 눈",
  "noseWidth.high": "넓은 콧방울", "noseWidth.low": "좁은 콧방울",
  "noseLength.high": "긴 코", "noseLength.low": "짧은 코",
  "mouthFace.high": "큰 입", "mouthFace.low": "작은 입",
  "lipFull.high": "도톰한 입술", "lipFull.low": "얇은 입술",
  "lipRatio.high": "도톰한 윗입술", "lipRatio.low": "도톰한 아랫입술",
  "mouthLift.high": "올라간 입꼬리", "mouthLift.low": "처진 입꼬리",
  "philtrum.high": "긴 인중", "philtrum.low": "짧은 인중",
  "cheek.high": "발달한 광대", "cheek.low": "도드라지지 않은 광대",
  "jaw.high": "넓고 각진 턱", "jaw.low": "갸름한 턱",
  "chin.high": "둥글고 넓은 턱끝", "chin.low": "뾰족한 턱끝",
  "symmetry.high": "좌우가 고른 얼굴", "symmetry.low": "좌우 차이가 있는 얼굴",
};

export function entryKey(part) {
  const long = `${part.id}.${part.key}.${part.dir}`;
  return long in FACETS ? long : `${part.id}.${part.dir}`;
}

// The hairline based top third reads exactly like the mesh based one.
for (const table of [FACETS, AXES, LOOKS]) {
  for (const key of Object.keys(table)) {
    if (key.startsWith("thirds.upperThird.")) table[key.replace("upperThird", "upperThirdHair")] = table[key];
  }
}
