// --- Light Pastel Themes Palette Presets ---
const themes = [
  {
    id: 'peach',
    name: '선셋 피치',
    bodyBg: '#fef7f2',
    blobs: ['bg-rose-300/40', 'bg-amber-300/35', 'bg-pink-300/35'],
    heroBadge: 'bg-rose-100 text-rose-700 border-rose-200/80',
    logoGrad: 'from-amber-400 via-rose-400 to-pink-500'
  },
  {
    id: 'mint',
    name: '민트 브리즈',
    bodyBg: '#f2fbf7',
    blobs: ['bg-emerald-300/35', 'bg-teal-300/35', 'bg-sky-200/40'],
    heroBadge: 'bg-emerald-100 text-emerald-800 border-emerald-200/80',
    logoGrad: 'from-teal-400 via-emerald-400 to-cyan-500'
  },
  {
    id: 'sky',
    name: '파스텔 오션',
    bodyBg: '#f4f8fe',
    blobs: ['bg-sky-300/40', 'bg-indigo-300/30', 'bg-blue-300/35'],
    heroBadge: 'bg-sky-100 text-sky-800 border-sky-200/80',
    logoGrad: 'from-sky-400 via-indigo-400 to-blue-500'
  },
  {
    id: 'berry',
    name: '베리 마카롱',
    bodyBg: '#faf4fb',
    blobs: ['bg-fuchsia-300/35', 'bg-pink-300/40', 'bg-purple-300/35'],
    heroBadge: 'bg-purple-100 text-purple-800 border-purple-200/80',
    logoGrad: 'from-pink-400 via-fuchsia-400 to-purple-500'
  },
  {
    id: 'citrus',
    name: '허니 레몬',
    bodyBg: '#fdfbf1',
    blobs: ['bg-yellow-300/40', 'bg-lime-300/35', 'bg-amber-300/35'],
    heroBadge: 'bg-amber-100 text-amber-900 border-amber-200/80',
    logoGrad: 'from-amber-400 via-yellow-400 to-emerald-400'
  },
  {
    id: 'lavender',
    name: '라벤더 클라우드',
    bodyBg: '#f7f5fd',
    blobs: ['bg-indigo-300/35', 'bg-violet-300/35', 'bg-rose-200/40'],
    heroBadge: 'bg-violet-100 text-violet-800 border-violet-200/80',
    logoGrad: 'from-violet-400 via-purple-400 to-indigo-500'
  }
];

let currentThemeIndex = 0;

function applyTheme(themeIdx) {
  currentThemeIndex = (themeIdx + themes.length) % themes.length;
  const theme = themes[currentThemeIndex];

  // Update Body Background
  document.body.style.backgroundColor = theme.bodyBg;

  // Update Floating Background Blobs
  const b1 = document.getElementById('ambientBlob1');
  const b2 = document.getElementById('ambientBlob2');
  const b3 = document.getElementById('ambientBlob3');
  if (b1) b1.className = `absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-50 animate-float-1 transition-all duration-1000 ${theme.blobs[0]}`;
  if (b2) b2.className = `absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-45 animate-float-2 transition-all duration-1000 ${theme.blobs[1]}`;
  if (b3) b3.className = `absolute -bottom-24 left-1/4 w-[32rem] h-[32rem] rounded-full blur-3xl opacity-40 animate-float-3 transition-all duration-1000 ${theme.blobs[2]}`;

  // Update Header Theme Badge & Hero Badge
  const themeTag = document.getElementById('themeNameTag');
  if (themeTag) themeTag.innerText = theme.name.split(' ')[0];

  const heroBadge = document.getElementById('heroBadge');
  if (heroBadge) heroBadge.className = `inline-block px-3 py-1 rounded-full text-xs font-semibold mb-3 shadow-xs ${theme.heroBadge}`;

  const headerLogo = document.getElementById('headerLogo');
  if (headerLogo) headerLogo.className = `w-8 h-8 rounded-xl bg-gradient-to-tr ${theme.logoGrad} flex items-center justify-center shadow-md text-base text-white`;
}

function cycleTheme() {
  playTone(580, 'sine', 0.05);
  applyTheme(currentThemeIndex + 1);
}

// Constants & Configuration
const TOTAL_ROUNDS = 10;
const POPULATION_MEAN = 72; // Average accuracy % of general population
const POPULATION_SD = 12;   // Standard deviation %
const HINT_PENALTY = 1.5;   // Score deduction per hint for percentile calc

// Animal Color Vision Trivia Pool (15 Scientific Facts)
const animalTriviaList = [
  {
    tag: "🦋 나비의 4원색 시각",
    fact: "나비는 4~5종류 이상의 원추세포가 있어 인간이 못 보는 자외선까지 봅니다. 덕분에 꽃잎에 숨겨진 비밀 유도 무늬를 보며 날아다녀요!"
  },
  {
    tag: "🐯 호랑이 vs 🦌 사슴",
    fact: "사슴 같은 초식동물은 적록색각 이상(빨강과 초록 구별 불가)이라, 우리 눈엔 쨍한 주황색 호랑이가 초록 숲속에 완벽하게 녹아들어 보입니다."
  },
  {
    tag: "🦐 사마귀새우(갯가재)",
    fact: "인간의 원추세포는 3개뿐이지만 갯가재는 무려 12~16종류의 색수용체를 가져 원편광과 초자외선 영역까지 감지할 수 있는 바다의 색채 천재입니다."
  },
  {
    tag: "🐕 반려견 & 🐈 반려묘",
    fact: "강아지와 고양이는 붉은빛 수용체가 없어 파랑과 노랑 중심의 2색형 시각으로 봅니다. 빨간 장난감은 칙칙한 갈색/회색으로 보여요!"
  },
  {
    tag: "🦅 매와 독수리",
    fact: "맹금류는 자외선(UV)을 볼 수 있어서, 풀숲에 숨은 들쥐가 이동하며 남긴 소변 흔적(자외선 반사)을 높은 하늘에서 추적해 사냥합니다."
  },
  {
    tag: "🐝 꿀벌의 비행 유도등",
    fact: "꿀벌은 빨간색을 어둡게 보지만 자외선에 극도로 민감합니다. 꽃잎에 새겨진 자외선 '꽃꿀 안내선'을 활주로 유도등처럼 보며 착륙해요."
  },
  {
    tag: "🐂 황소와 붉은 천",
    fact: "소는 사실 빨간색을 구분하지 못하는 적색맹입니다! 투우에서 흥분하는 이유는 천의 붉은색 때문이 아니라 펄럭이는 격렬한 움직임 때문이에요."
  },
  {
    tag: "🦈 상어의 흑백 세계",
    fact: "바다의 최상위 포식자 상어는 색을 인지하는 원추세포가 1종류뿐인 완전한 전색맹입니다. 색상 대신 명암 대비와 움직임으로 사냥해요."
  },
  {
    tag: "🐙 문어와 오징어",
    fact: "색소체는 1개뿐(색맹)이지만 독특한 U자/W자 동공을 통해 '빛의 굴절 오차(색수차)'를 감지해 기막히게 주변 색을 흉내 냅니다."
  },
  {
    tag: "🦌 북극 순록",
    fact: "눈(雪) 덮인 북극의 순록은 눈부신 백색 환경 속에서 북극곰의 흰 털과 늑대의 위장을 간파할 수 있도록 자외선 시각을 진화시켰어요."
  },
  {
    tag: "🕊️ 평화의 비둘기",
    fact: "비둘기는 5종류 이상의 시각 원추세포를 지녀 미세한 색상 차이뿐 아니라 자외선과 지구 자기장 흐름까지 감지해 길을 찾습니다."
  },
  {
    tag: "🐸 개구리의 밤눈",
    fact: "개구리는 밤눈이 극도로 발달해 인간이 칠흑 같은 암흑으로 느끼는 깊은 밤에도 색상을 구분할 수 있는 희귀한 능력을 지녔습니다."
  },
  {
    tag: "🦎 카멜레온",
    fact: "양 눈이 360도로 독립 회전하는 카멜레온은 자외선까지 감지해 서로의 피부 색깔 변화와 기분을 고해상도로 읽어냅니다."
  },
  {
    tag: "🦉 올빼미 & 부엉이",
    fact: "어둠 속 사냥을 위해 명암을 감지하는 간상세포가 가득 차 있어, 색상 구별보단 1km 밖 쥐의 미세한 움직임을 포착하는 데 특화되었습니다."
  },
  {
    tag: "🐍 뱀의 열 감지 렌즈",
    fact: "뱀은 눈의 가시광선 시각 외에도 눈과 코 사이의 '피트 기관'으로 적외선(열)을 감지해 어둠 속에서도 먹잇감의 체온 지도를 생생하게 봅니다."
  }
];

let unusedTriviaPool = [];

const diffConfigs = {
  1: { name: '응애', desc: '0 ~ 1 배율 · 2단계', color: 'border-emerald-400 bg-emerald-100 text-emerald-800' },
  3: { name: '초보', desc: '0 ~ 3 배율 · 4단계', color: 'border-indigo-400 bg-indigo-100 text-indigo-800' },
  5: { name: '중수', desc: '0 ~ 5 배율 · 6단계', color: 'border-amber-400 bg-amber-100 text-amber-800' },
  7: { name: '고수', desc: '0 ~ 7 배율 · 8단계', color: 'border-orange-400 bg-orange-100 text-orange-800' },
  10: { name: '초고수', desc: '0 ~ 10 배율 · 11단계', color: 'border-rose-400 bg-rose-100 text-rose-800' }
};

const modeConfigs = {
  rgb: {
    badge: '💡 빛 모드',
    headerSub: 'RGB 가산혼합 모드',
    c1: { name: 'RED', kr: '빨강', colorClass: 'text-rose-600', dot: 'bg-rose-500', btnBg: 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200', chipActive: 'bg-rose-500 text-white border-rose-600 shadow-sm' },
    c2: { name: 'GREEN', kr: '초록', colorClass: 'text-emerald-600', dot: 'bg-emerald-500', btnBg: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200', chipActive: 'bg-emerald-500 text-white border-emerald-600 shadow-sm' },
    c3: { name: 'BLUE', kr: '파랑', colorClass: 'text-blue-600', dot: 'bg-blue-500', btnBg: 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200', chipActive: 'bg-blue-500 text-white border-blue-600 shadow-sm' }
  },
  cmy: {
    badge: '🎨 물감 모드',
    headerSub: 'CMY 감산혼합 모드',
    c1: { name: 'CYAN', kr: '청록', colorClass: 'text-cyan-600', dot: 'bg-cyan-500', btnBg: 'bg-cyan-50 hover:bg-cyan-100 text-cyan-700 border-cyan-200', chipActive: 'bg-cyan-500 text-white border-cyan-600 shadow-sm' },
    c2: { name: 'MAGENTA', kr: '자홍', colorClass: 'text-fuchsia-600', dot: 'bg-fuchsia-500', btnBg: 'bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200', chipActive: 'bg-fuchsia-500 text-white border-fuchsia-600 shadow-sm' },
    c3: { name: 'YELLOW', kr: '노랑', colorClass: 'text-amber-600', dot: 'bg-amber-400', btnBg: 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200', chipActive: 'bg-amber-500 text-white border-amber-600 shadow-sm' }
  }
};

