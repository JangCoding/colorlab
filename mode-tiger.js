// --- DEER VS TIGER CAMOUFLAGE SURVIVAL MINI-GAME ---
// ============================================================
const TIGER_DAYS = [
  {
    day: 1,
    name: '촘촘한 풀숲',
    grid: 8,
    shape: '2x2',
    moveMs: 1100, // Slower, comfortable motion detection
    decoys: [{ type: 'boar', moveMs: 1500 }],
    desc: '8×8 풀숲 / 2×2 호랑이 (1.1초마다 이동)'
  },
  {
    day: 2,
    name: '토끼의 출현',
    grid: 8,
    shape: '2x2',
    moveMs: 1400,
    decoys: [{ type: 'rabbit', moveMs: 1600 }],
    desc: '8×8 풀숲 / 2×2 호랑이 (1.4초마다 이동) + 산토끼'
  },
  {
    day: 3,
    name: '분주한 대나무 숲',
    grid: 9,
    shape: '1x2_or_2x1',
    moveMs: 1800,
    decoys: [
      { type: 'rabbit', moveMs: 1500 },
      { type: 'squirrel', moveMs: 1400 },
      { type: 'boar', moveMs: 1700 }
    ],
    desc: '9×9 대나무 숲 / 2칸 호랑이 (1.8초마다 이동)'
  },
  {
    day: 4,
    name: '착시의 안개 언덕',
    grid: 10,
    shape: '1x2_or_2x1',
    moveMs: 2300,
    decoys: [
      { type: 'rabbit', moveMs: 1600 },
      { type: 'squirrel', moveMs: 1500 },
      { type: 'boar', moveMs: 1800 }
    ],
    desc: '10×10 언덕 / 2칸 호랑이 (2.3초마다 이동)'
  },
  {
    day: 5,
    name: '황혼의 아수라장',
    grid: 10,
    shape: '1x1',
    moveMs: 2800, // Stealthy, deliberate movement
    decoys: [
      { type: 'rabbit', moveMs: 1500 },
      { type: 'squirrel', moveMs: 1400 },
      { type: 'boar', moveMs: 1600 }
    ],
    desc: '단 1칸! 2.8초마다 은밀하게 움직이는 최종 보스'
  }
];

const DECOY_TEMPLATES = {
  boar: {
    type: 'boar',
    name: '멧돼지',
    emoji: '🐗',
    humanBg: 'rgb(140, 95, 70)',
    deerBg: 'rgb(122, 118, 68)',
    alertMsg: '앗, 멧돼지였습니다! 🐗💨 -1초'
  },
  rabbit: {
    type: 'rabbit',
    name: '산토끼',
    emoji: '🐇',
    humanBg: 'rgb(225, 185, 140)',
    deerBg: 'rgb(138, 134, 82)',
    alertMsg: '깜짝이야! 토끼였습니다! 🐇💨 -1초'
  },
  squirrel: {
    type: 'squirrel',
    name: '다람쥐',
    emoji: '🐿️',
    humanBg: 'rgb(165, 85, 42)',
    deerBg: 'rgb(112, 108, 50)',
    alertMsg: '도토리 먹던 다람쥐였습니다! 🐿️ -1초'
  },
  wind: {
    type: 'wind',
    name: '바람에 이는 풀',
    emoji: '🍃',
    humanBg: 'rgb(80, 200, 100)',
    deerBg: 'rgb(142, 140, 72)',
    alertMsg: '그냥 바람 소리였습니다! 🍃 -0.8초'
  }
};

let tigerState = {
  currentDay: 1,
  survivedDays: 0,
  timerInterval: null,
  moveInterval: null,
  decoyIntervals: [],
  timerRemainMs: 5000,
  gridSize: 8,
  tigerHeight: 2,
  tigerWidth: 2,
  tigerR: 1,
  tigerC: 1,
  decoys: [],
  isHumanVision: false,
  lastOutcome: 'survived',
  toastTimeout: null,
  status: 'intro'
};

function initTigerGame() {
  clearTigerGameTimers();
  goToTigerIntro();
}

function goToTigerIntro() {
  clearTigerGameTimers();
  tigerState.status = 'intro';
  document.getElementById('tigerViewIntro').classList.remove('hidden');
  document.getElementById('tigerViewGame').classList.add('hidden');
  document.getElementById('tigerRoundReviewBar')?.classList.add('hidden');
  document.getElementById('tigerDeerHint')?.classList.remove('hidden');
  document.getElementById('tigerViewFinalResult').classList.add('hidden');
}

function startTigerGame() {
  clearTigerGameTimers();
  tigerState.currentDay = 1;
  tigerState.survivedDays = 0;
  setupTigerDay(1);
}

function setupTigerDay(dayNum) {
  clearTigerGameTimers();
  tigerState.currentDay = dayNum;
  tigerState.status = 'playing';

  const cfg = TIGER_DAYS[dayNum - 1];
  tigerState.gridSize = cfg.grid;

  // 1~2 레벨: 2x2, 3~4 레벨: 가로1 세로2 or 가로2 세로1, 5 레벨: 1x1
  if (cfg.shape === '2x2') {
    tigerState.tigerHeight = 2;
    tigerState.tigerWidth = 2;
  } else if (cfg.shape === '1x2_or_2x1') {
    if (Math.random() < 0.5) {
      tigerState.tigerHeight = 1;
      tigerState.tigerWidth = 2; // 가로2 세로1
    } else {
      tigerState.tigerHeight = 2; // 가로1 세로2
      tigerState.tigerWidth = 1;
    }
  } else {
    tigerState.tigerHeight = 1;
    tigerState.tigerWidth = 1; // 1x1
  }

  // Pick random initial anchor for tiger
  const maxAnchorR = cfg.grid - tigerState.tigerHeight;
  const maxAnchorC = cfg.grid - tigerState.tigerWidth;
  tigerState.tigerR = Math.floor(Math.random() * (maxAnchorR + 1));
  tigerState.tigerC = Math.floor(Math.random() * (maxAnchorC + 1));

  // Spawn Decoys (non-overlapping)
  tigerState.decoys = [];
  const occupiedCoords = new Set();
  for (let r = 0; r < tigerState.tigerHeight; r++) {
    for (let c = 0; c < tigerState.tigerWidth; c++) {
      occupiedCoords.add(`${tigerState.tigerR + r},${tigerState.tigerC + c}`);
    }
  }

  cfg.decoys.forEach((dConf, idx) => {
    const tmpl = DECOY_TEMPLATES[dConf.type];
    let dr, dc, tries = 0;
    do {
      dr = Math.floor(Math.random() * cfg.grid);
      dc = Math.floor(Math.random() * cfg.grid);
      tries++;
    } while (tries < 50 && occupiedCoords.has(`${dr},${dc}`));

    occupiedCoords.add(`${dr},${dc}`);
    tigerState.decoys.push({
      id: `decoy_${idx}`,
      type: dConf.type,
      r: dr,
      c: dc,
      name: tmpl.name,
      emoji: tmpl.emoji,
      humanBg: tmpl.humanBg,
      deerBg: tmpl.deerBg,
      alertMsg: tmpl.alertMsg,
      moveMs: dConf.moveMs
    });
  });

  // Update UI elements
  document.getElementById('tigerViewIntro').classList.add('hidden');
  document.getElementById('tigerViewGame').classList.remove('hidden');
  document.getElementById('tigerRoundReviewBar')?.classList.add('hidden');
  document.getElementById('tigerDeerHint')?.classList.remove('hidden');
  document.getElementById('tigerViewFinalResult').classList.add('hidden');

  const toast = document.getElementById('tigerAlertToast');
  if (toast) toast.classList.add('hidden');

  document.getElementById('tigerDayBadge').innerText = `📅 Day ${dayNum} / 5`;
  document.getElementById('tigerStageTitle').innerText = cfg.name;

  // Build DOM buttons ONCE per round (Prevents DOM recreation from cancelling clicks)
  buildTigerGridDOM();
  // Apply initial Deer Vision styles
  renderTigerGridStyles(false);

  // Start 5-second countdown timer
  tigerState.timerRemainMs = 5000;
  updateTigerTimerDisplay();
  playTone(520, 'sine', 0.08);

  const intervalStepMs = 100;
  let lastBeepSec = 5;

  tigerState.timerInterval = setInterval(() => {
    tigerState.timerRemainMs -= intervalStepMs;

    const remainSec = Math.ceil(tigerState.timerRemainMs / 1000);
    if (remainSec > 0 && remainSec !== lastBeepSec) {
      lastBeepSec = remainSec;
      playHeartbeatSound(tigerState.timerRemainMs <= 2000);
    }

    if (tigerState.timerRemainMs <= 0) {
      clearTigerGameTimers();
      onTigerCaught();
    } else {
      updateTigerTimerDisplay();
    }
  }, intervalStepMs);

  // Start Tiger Movement
  if (cfg.moveMs > 0) {
    tigerState.moveInterval = setInterval(() => {
      moveTigerStep();
    }, cfg.moveMs);
  }

  // Start Decoys Movement
  tigerState.decoys.forEach(decoy => {
    if (decoy.moveMs > 0) {
      const dInterval = setInterval(() => {
        moveDecoyStep(decoy);
      }, decoy.moveMs);
      tigerState.decoyIntervals.push(dInterval);
    }
  });
}

function buildTigerGridDOM() {
  const container = document.getElementById('tigerGridContainer');
  if (!container) return;

  const n = tigerState.gridSize;
  container.style.display = 'grid';
  container.style.gridTemplateColumns = `repeat(${n}, minmax(0, 1fr))`;
  container.style.gridTemplateRows = `repeat(${n}, minmax(0, 1fr))`;
  container.style.gap = n >= 10 ? '2px' : '3px';
  container.innerHTML = '';

  // Direct Event Delegation on container for instant, 100% reliable tap/click registration
  container.onpointerdown = (e) => {
    if (tigerState.status !== 'playing') return;
    const cell = e.target.closest('[data-r]');
    if (!cell) return;
    const r = parseInt(cell.dataset.r, 10);
    const c = parseInt(cell.dataset.c, 10);
    handleTigerCellInteraction(r, c);
  };

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `tigerCell_${r}_${c}`;
      btn.dataset.r = r;
      btn.dataset.c = c;
      btn.className = 'w-full h-full rounded-md sm:rounded-lg transition-colors duration-75 relative overflow-hidden select-none border border-black/10 cursor-pointer touch-manipulation active:scale-90';
      btn.style.aspectRatio = '1 / 1';
      container.appendChild(btn);
    }
  }
}

function renderTigerGridStyles(showHumanVision = false) {
  const n = tigerState.gridSize;
  const tigerCells = new Set();
  for (let r = 0; r < tigerState.tigerHeight; r++) {
    for (let c = 0; c < tigerState.tigerWidth; c++) {
      tigerCells.add(`${tigerState.tigerR + r},${tigerState.tigerC + c}`);
    }
  }

  const decoyMap = new Map();
  tigerState.decoys.forEach(d => {
    decoyMap.set(`${d.r},${d.c}`, d);
  });

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const btn = document.getElementById(`tigerCell_${r}_${c}`);
      if (!btn) continue;
      const coordKey = `${r},${c}`;
      const isTiger = tigerCells.has(coordKey);
      const decoy = decoyMap.get(coordKey);

      if (showHumanVision) {
        btn.classList.remove('cursor-pointer', 'active:scale-90');
        if (isTiger) {
          btn.style.backgroundColor = 'rgb(249, 115, 22)';
          btn.classList.add('ring-2', 'ring-orange-400');
          btn.innerHTML = '<span class="absolute inset-0 flex items-center justify-center text-[10px] sm:text-sm font-black text-white drop-shadow">🐅</span>';
        } else if (decoy) {
          btn.style.backgroundColor = decoy.humanBg;
          btn.classList.remove('ring-2', 'ring-orange-400');
          btn.innerHTML = `<span class="absolute inset-0 flex items-center justify-center text-[10px] sm:text-xs drop-shadow">${decoy.emoji}</span>`;
        } else {
          btn.style.backgroundColor = 'rgb(34, 150, 60)';
          btn.classList.remove('ring-2', 'ring-orange-400');
          btn.innerHTML = '';
        }
      } else {
        // Deer Dichromat Vision (buttons remain untouched in DOM, only colors update)
        btn.innerHTML = '';
        btn.classList.remove('ring-2', 'ring-orange-400');
        if (isTiger) {
          btn.style.backgroundColor = 'rgb(134, 127, 56)';
        } else if (decoy) {
          btn.style.backgroundColor = decoy.deerBg;
        } else {
          const noise = ((r * 7 + c * 13) % 7) - 3;
          btn.style.backgroundColor = `rgb(${126 + noise}, ${124 + noise}, ${68 + noise})`;
        }
      }
    }
  }
}

function moveTigerStep() {
  if (tigerState.status !== 'playing') return;
  const n = tigerState.gridSize;
  const dirs = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
    [-1, -1], [1, 1], [-1, 1], [1, -1]
  ];
  const valid = dirs.filter(([dr, dc]) => {
    const nr = tigerState.tigerR + dr;
    const nc = tigerState.tigerC + dc;
    return nr >= 0 && nr <= (n - tigerState.tigerHeight) && nc >= 0 && nc <= (n - tigerState.tigerWidth);
  });

  if (valid.length > 0) {
    const [dr, dc] = valid[Math.floor(Math.random() * valid.length)];
    tigerState.tigerR += dr;
    tigerState.tigerC += dc;
    renderTigerGridStyles(false);
  }
}

function moveDecoyStep(decoy) {
  if (tigerState.status !== 'playing') return;
  const n = tigerState.gridSize;
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const valid = dirs.filter(([dr, dc]) => {
    const nr = decoy.r + dr;
    const nc = decoy.c + dc;
    return nr >= 0 && nr < n && nc >= 0 && nc < n;
  });

  if (valid.length > 0) {
    const [dr, dc] = valid[Math.floor(Math.random() * valid.length)];
    decoy.r += dr;
    decoy.c += dc;
    renderTigerGridStyles(false);
  }
}

let lastTigerInteractTime = 0;
function handleTigerCellInteraction(r, c) {
  if (tigerState.status !== 'playing') return;
  const now = Date.now();
  if (now - lastTigerInteractTime < 80) return; // Prevent double trigger
  lastTigerInteractTime = now;

  const isTiger = (
    r >= tigerState.tigerR &&
    r < tigerState.tigerR + tigerState.tigerHeight &&
    c >= tigerState.tigerC &&
    c < tigerState.tigerC + tigerState.tigerWidth
  );

  if (isTiger) {
    // Player successfully spotted and touched the tiger!
    clearTigerGameTimers();
    onTigerSurvived();
  } else {
    const decoy = tigerState.decoys.find(d => d.r === r && d.c === c);
    if (decoy) {
      if (decoy.type === 'wind') {
        playTone(280, 'sine', 0.1, 0.14);
        tigerState.timerRemainMs = Math.max(200, tigerState.timerRemainMs - 800);
      } else {
        playTone(820, 'triangle', 0.12, 0.18);
        tigerState.timerRemainMs = Math.max(200, tigerState.timerRemainMs - 1000);
      }
      showTigerAlertToast(decoy.alertMsg);
      updateTigerTimerDisplay();
    } else {
      playTone(320, 'triangle', 0.08, 0.08);
      tigerState.timerRemainMs = Math.max(200, tigerState.timerRemainMs - 500);
      updateTigerTimerDisplay();
    }
  }
}

function updateTigerTimerDisplay() {
  const secText = document.getElementById('tigerTimerText');
  const bar = document.getElementById('tigerTimerProgressBar');
  const remainSec = Math.max(0, tigerState.timerRemainMs / 1000).toFixed(1);

  if (secText) secText.innerText = remainSec + '초';
  if (bar) {
    const pct = Math.max(0, Math.min(100, (tigerState.timerRemainMs / 5000) * 100));
    bar.style.width = pct + '%';
  }
}

function playHeartbeatSound(isFast = false) {
  if (!soundEnabled) return;
  playTone(105, 'sine', 0.09, 0.18);
  setTimeout(() => {
    playTone(95, 'sine', 0.07, 0.14);
  }, isFast ? 100 : 160);
}

function showTigerAlertToast(msg) {
  const toast = document.getElementById('tigerAlertToast');
  if (!toast) return;
  toast.innerText = msg;
  toast.classList.remove('hidden');

  if (tigerState.toastTimeout) clearTimeout(tigerState.toastTimeout);
  tigerState.toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 1600);
}

function onTigerSurvived() {
  clearTigerGameTimers();
  tigerState.status = 'roundOver';
  tigerState.lastOutcome = 'survived';
  tigerState.survivedDays++;
  playSuccessChord();

  // Immediately transform colors on the spot to Human Vision
  renderTigerGridStyles(true);

  // Reveal inline Next Step bar
  showTigerInlineReview(true);
}

function onTigerCaught() {
  clearTigerGameTimers();
  tigerState.status = 'roundOver';
  tigerState.lastOutcome = 'caught';
  playTone(160, 'sawtooth', 0.4, 0.3);

  // Immediately transform colors on the spot to Human Vision
  renderTigerGridStyles(true);

  // Reveal inline Next Step bar
  showTigerInlineReview(false);
}

function showTigerInlineReview(isSurvived) {
  const reviewBar = document.getElementById('tigerRoundReviewBar');
  const deerHint = document.getElementById('tigerDeerHint');
  const icon = document.getElementById('tigerReviewIcon');
  const title = document.getElementById('tigerReviewTitle');
  const subtitle = document.getElementById('tigerReviewSubtitle');
  const nextBtnText = document.getElementById('tigerReviewNextBtnText');

  if (deerHint) deerHint.classList.add('hidden');

  if (isSurvived) {
    icon.innerText = '🦌💨';
    title.className = 'text-base sm:text-lg font-black text-emerald-600 block';
    title.innerText = `Day ${tigerState.currentDay} 생존 성공!`;
    subtitle.innerText = '토끼와 바람의 교란을 뚫고 진짜 호랑이를 포착했습니다!';
    if (tigerState.currentDay < 5) {
      nextBtnText.innerText = `다음 날로 이동 Day ${tigerState.currentDay + 1} ➔`;
    } else {
      nextBtnText.innerText = '최종 탈출 성공 결과 확인 🏆';
    }
  } else {
    icon.innerText = '🐅💥';
    title.className = 'text-base sm:text-lg font-black text-rose-600 block';
    title.innerText = `Day ${tigerState.currentDay} 사냥당했습니다!`;
    subtitle.innerText = '5초가 지나 호랑이가 덮쳤습니다! 숨어있던 호랑이(🐅)를 확인하세요.';
    nextBtnText.innerText = '🔄 Day 1부터 다시 도전하기';
  }

  if (reviewBar) {
    reviewBar.classList.remove('hidden');
    reviewBar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function nextTigerDayOrProceed() {
  playTone(550, 'sine', 0.05);
  const reviewBar = document.getElementById('tigerRoundReviewBar');
  if (reviewBar) reviewBar.classList.add('hidden');

  if (tigerState.lastOutcome === 'survived') {
    if (tigerState.currentDay < 5) {
      setupTigerDay(tigerState.currentDay + 1);
    } else {
      showTigerFinalResult();
    }
  } else {
    startTigerGame();
  }
}

function showTigerFinalResult() {
  clearTigerGameTimers();
  tigerState.status = 'finalResult';

  document.getElementById('tigerViewIntro').classList.add('hidden');
  document.getElementById('tigerViewGame').classList.add('hidden');
  document.getElementById('tigerRoundReviewBar')?.classList.add('hidden');
  document.getElementById('tigerViewFinalResult').classList.remove('hidden');

  playFanfare();

  const days = tigerState.survivedDays;
  const emojiEl = document.getElementById('tigerFinalEmoji');
  const badgeEl = document.getElementById('tigerFinalBadge');
  const titleEl = document.getElementById('tigerFinalTitle');
  const descEl = document.getElementById('tigerFinalDesc');
  const tagEl = document.getElementById('tigerFinalSurvivedTag');

  tagEl.innerText = `총 ${days}일 생존 완주`;

  if (days >= 5) {
    emojiEl.innerText = '🦌🏆';
    badgeEl.innerText = '👑 전설의 생존 사슴';
    titleEl.innerText = '5일간의 극한 생존 완주 성공!';
    descEl.innerText = '토끼, 다람쥐, 바람의 교란 속에서도 오직 호랑이의 살기만을 간파해 살아남았습니다!';
  } else if (days >= 3) {
    emojiEl.innerText = '🦌💨';
    badgeEl.innerText = '🐆 날렵한 노루';
    titleEl.innerText = '뛰어난 감각으로 위기를 돌파!';
    descEl.innerText = '미세한 풀숲의 움직임을 날카롭게 캐치해 맹수의 영역을 벗어났습니다!';
  } else {
    emojiEl.innerText = '🌿🦌';
    badgeEl.innerText = '🌸 풀 뜯던 꽃사슴';
    titleEl.innerText = '아쉬운 탈락, 다시 감각을 깨워보세요!';
    descEl.innerText = '토끼와 바람 소리에 낚이지 말고 침착하게 호랑이 덩치를 찾아보세요!';
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function shareTigerResult() {
  const days = tigerState.survivedDays;
  const title = document.getElementById('tigerFinalTitle').innerText;
  const url = window.location.origin + window.location.pathname;

  const shareText = `🦌 [사슴의 눈: 호랑이를 찾아라!]\n${title}\n생존 기록: ${days}일 / 5일 생존 완주\n\n👀 토끼와 바람의 교란을 뚫고 5초 안에 숨은 호랑이를 찾아보세요!\n${url}`;

  if (navigator.share) {
    navigator.share({
      title: '[사슴의 눈: 호랑이를 찾아라!] 내 생존 기록',
      text: shareText,
      url: url
    }).catch(() => {});
  } else {
    const t = document.createElement('textarea');
    t.value = shareText;
    document.body.appendChild(t);
    t.select();
    try {
      document.execCommand('copy');
      playTone(700, 'sine', 0.1);
      const btn = document.getElementById('tigerShareBtn');
      if (btn) {
        const old = btn.innerHTML;
        btn.innerHTML = '<span>✅ 생존 기록이 복사되었습니다!</span>';
        setTimeout(() => { btn.innerHTML = old; }, 2000);
      }
    } catch (e) {}
    document.body.removeChild(t);
  }
}

/* =========================================================================
  if (sharkState.gameLoopInterval) {
    clearInterval(sharkState.gameLoopInterval);
    sharkState.gameLoopInterval = null;
  }
  if (sharkState.animalMoveInterval) {
    clearInterval(sharkState.animalMoveInterval);
    sharkState.animalMoveInterval = null;
  }
  if (sharkState.debrisMoveInterval) {
    clearInterval(sharkState.debrisMoveInterval);
    sharkState.debrisMoveInterval = null;
  }
  if (sharkState.orcaMoveInterval) {
    clearInterval(sharkState.orcaMoveInterval);
    sharkState.orcaMoveInterval = null;
  }
  if (sharkState.sensoryPulseInterval) {
    clearInterval(sharkState.sensoryPulseInterval);
    sharkState.sensoryPulseInterval = null;
  }
  if (sharkState.toastTimeout) {
    clearTimeout(sharkState.toastTimeout);
    sharkState.toastTimeout = null;
  }
}


*/

// Safe stub so any legacy calls do not throw
function clearSharkGameTimers() {}

// ==========================================
