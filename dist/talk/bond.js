// 인연: who would feel easy to be with, and what would be hard, for each part that can stand out
// (the team approved these 35 pairs on 2026-11-29).
// ARTIFICIAL: no source says that a kind of face or temperament needs a kind of partner. The pairing is
// ours. What it borrows: feeling understood, accepted and cared for, and a partner who meets good
// news warmly, go with satisfaction (Reis 2004 as cited by Vowels 2022; Gable 2004); four conflict
// behaviours and what to do instead (Gottman Institute). See docs/READING_ENGINE.md.

/** part key -> [the partner "... 사람", the moment "... 때", which conflict behaviour it is,
 *  the part that partner's picture shows (couple.js FACES), the word facets.js reads from that part]
 *  ARTIFICIAL: joining the partner's behaviour to that word is ours (the team approved it on
 *  2026-11-29, knowing nothing supports it). */
export const BOND = {
  "forehead.high": ["내 생각을 끝까지 듣고 알아주는", "내 의견이 가볍게 무시될 때", "존중", "eyeTilt.low", "깊은 배려심"], // 넓은 이마, 이해
  "forehead.low": ["내 판단을 믿어 주는", "상대가 설명을 듣기도 전에 틀렸다고 할 때", "비난", "eyeGap.high", "사람을 받아 주는 너그러움"], // 좁은 이마, 인정
  "thirds.upperThird.low": ["내 기분을 먼저 알아봐 주는", "상대가 감정을 대수롭지 않게 넘길 때", "존중", "eyeSize.high", "풍부한 감수성"], // 짧은 상정, 이해
  "thirds.lowerThird.high": ["묵묵히 참아 온 것을 알아주는", "상대가 고마움 없이 당연하게 여길 때", "존중", "chin.high", "깊은 배려심"], // 긴 하정, 인정
  "thirds.lowerThird.low": ["새 소식을 함께 신나 해 주는", "말을 꺼내자마자 상대가 찬물을 끼얹을 때", "비난", "mouthLift.high", "낙천성"], // 짧은 하정, 좋은 소식
  "eyeGap.high": ["베푼 마음을 고마워해 주는", "너그럽게 넘겨 준 일을 상대가 당연하게 여길 때", "존중", "eyeTilt.low", "많은 정"], // 먼 눈 사이, 인정
  "eyeGap.low": ["작은 변화도 알아차려 주는", "상대가 이유도 말하지 않고 입을 닫아 버릴 때", "담", "eyeOpen.high", "예리한 감각"], // 가까운 눈 사이, 이해
  "eyeSize.high": ["내 이야기에 크게 반응해 주는", "이야기해도 상대가 반응이 없을 때", "담", "eyeOpen.high", "명랑함"], // 큰 눈, 좋은 소식
  "eyeSize.low": ["차분히 이유를 들어 주는", "상대가 이유를 듣기도 전에 나부터 탓할 때", "비난", "eyeGap.high", "느긋함"], // 작은 눈, 이해
  "eyeOpen.high": ["같이 웃고 기뻐해 주는", "웃자고 한 말을 상대가 날카롭게 받아칠 때", "비난", "mouthLift.high", "낙천성"], // 동그란 눈, 좋은 소식
  "eyeOpen.low": ["깊은 이야기를 천천히 들어 주는", "진지한 말을 상대가 비웃을 때", "존중", "eyeGap.high", "느긋함"], // 가늘고 긴 눈, 이해
  "eyeTilt.high": ["해낸 일을 진심으로 인정해 주는", "자존심이 상하는 말을 들을 때", "존중", "chin.high", "친절함"], // 올라간 눈꼬리, 인정
  "eyeTilt.low": ["나도 챙겨 주려 애쓰는", "서운함을 말해도 변명만 돌아올 때", "방어", "lipFull.high", "깊은 애정"], // 처진 눈꼬리, 돌봄
  "eyeAsym.high": ["내 재치를 알아보고 웃어 주는", "농담이 핀잔으로 돌아올 때", "비난", "eyeOpen.high", "명랑함"], // 크기 다른 두 눈, 좋은 소식
  "noseWidth.high": ["해낸 일을 함께 기뻐해 주는", "노력을 깎아내리는 말을 들을 때", "존중", "mouthLift.high", "사교성"], // 넓은 콧방울, 좋은 소식
  "noseWidth.low": ["내 방식과 규칙을 존중해 주는", "상대가 내 방식을 함부로 흠잡을 때", "비난", "eyeGap.high", "사람을 받아 주는 너그러움"], // 좁은 콧방울, 인정
  "noseLength.high": ["내가 맡아 한 일을 알아주는", "책임을 서로 떠넘길 때", "방어", "eyeOpen.low", "통찰력"], // 긴 코, 인정
  "noseLength.low": ["바뀐 계획도 같이 즐겨 주는", "상대가 지난 일을 계속 탓할 때", "비난", "mouthLift.high", "낙천성"], // 짧은 코, 좋은 소식
  "mouthFace.high": ["도전 소식에 같이 들떠 주는", "시작도 하기 전에 상대가 안 될 거라고 할 때", "비난", "chin.low", "열정"], // 큰 입, 좋은 소식
  "mouthFace.low": ["말을 꺼낼 때까지 다정히 기다리는", "상대가 큰 소리로 몰아붙일 때", "비난", "eyeTilt.low", "온화함"], // 작은 입, 돌봄
  "lipFull.high": ["고마움과 애정을 말로 표현해 주는", "마음을 보여도 상대가 시큰둥할 때", "담", "eyeSize.high", "솔직한 표현"], // 도톰한 입술, 돌봄
  "lipFull.low": ["말을 재미있게 받아 주는", "상대가 대화를 중간에 끊고 피할 때", "담", "eyeOpen.high", "명랑함"], // 얇은 입술, 좋은 소식
  "lipRatio.high": ["챙겨 준 것을 고맙게 받는", "챙겨 주려던 것을 상대가 간섭이라고 할 때", "방어", "eyeTilt.low", "많은 정"], // 도톰한 윗입술, 인정
  "lipRatio.low": ["내가 바라는 것을 편하게 말하게 해 주는", "상대가 속마음을 감추고 돌려 말할 때", "담", "eyeGap.high", "넓은 마음"], // 도톰한 아랫입술, 이해
  "mouthLift.high": ["좋은 일을 같이 크게 반기는", "좋은 소식에 상대가 흠부터 잡을 때", "비난", "mouthFace.high", "주변에 사람이 모이는 호탕함"], // 올라간 입꼬리, 좋은 소식
  "mouthLift.low": ["내 생각의 이유를 물어봐 주는", "서로 자기가 옳다며 비꼬게 될 때", "존중", "eyeOpen.low", "통찰력"], // 처진 입꼬리, 이해
  "philtrum.high": ["기다려 준 것을 알아주는", "상대가 대답 없이 미루기만 할 때", "담", "chin.high", "깊은 배려심"], // 긴 인중, 인정
  "philtrum.low": ["새로운 이야기에 함께 즐거워해 주는", "내가 궁금해하는 것을 상대가 귀찮아할 때", "존중", "eyeSize.high", "솔직한 표현"], // 짧은 인중, 좋은 소식
  "cheek.high": ["목표를 진지하게 응원해 주는", "꿈을 우습게 여기는 말을 들을 때", "존중", "eyeOpen.low", "진중함"], // 발달한 광대, 인정
  "cheek.low": ["조용한 배려를 알아봐 주는", "양보를 상대가 당연하게 여길 때", "존중", "eyeOpen.low", "통찰력"], // 낮은 광대, 인정
  "jaw.high": ["끝까지 해내려는 마음을 믿어 주는", "잘못을 서로 인정하지 않을 때", "방어", "lipFull.high", "넉넉한 정"], // 각진 턱, 인정
  "jaw.low": ["내 열정에 함께 힘을 보태 주는", "들뜬 마음을 상대가 모른 척할 때", "담", "chin.low", "열정"], // 갸름한 턱, 좋은 소식
  "chin.high": ["내 마음도 먼저 물어봐 주는", "상대가 배려를 받기만 하고 내 마음은 살피지 않을 때", "존중", "eyeTilt.low", "깊은 배려심"], // 둥근 턱끝, 돌봄
  "chin.low": ["목표를 향해 나아갈 때 함께 응원하고 기뻐해 주는", "열심히 하고 있는데도 지적받는다고 느낄 때", "비난", "mouthLift.high", "낙천성"], // 뾰족한 턱끝, 좋은 소식
  "symmetry.high": ["약속을 차분히 지켜 주는", "말이 자주 바뀌고 변명이 이어질 때", "방어", "jaw.high", "목표를 끝까지 이루는 성실함"], // 좌우가 고른 얼굴, 돌봄
};
// what to do instead: 존중 (for contempt), 비난 (criticism), 방어 (defensiveness), 담 (stonewalling)
export const INSTEAD = {
  "존중": "고마운 점부터 말해 보면",
  "비난": "탓하기보다 내 바람을 부드럽게 말해 보면",
  "방어": "내 몫을 조금이라도 먼저 인정해 보면",
  "담": "잠깐 쉬었다가 다시 이야기하면",
};
export const bondOf = (key) => BOND[key.replace("upperThirdHair", "upperThird")] ?? null;
