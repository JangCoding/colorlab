const MEMORY_DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: '쉬움',
    badge: '🟢 쉬움',
    pctMin: 0.10,
    pctMax: 0.15,
    desc: '눈으로 쉽게 구분 가능한 입문용',
    btnActive: 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-400/30 shadow-xs',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200'
  },
  normal: {
    id: 'normal',
    name: '보통',
    badge: '🟡 보통',
    pctMin: 0.05,
    pctMax: 0.10,
    desc: '평균 색채 기억력을 시험하는 표준',
    btnActive: 'bg-amber-50/80 border-amber-400 ring-2 ring-amber-400/30 shadow-xs',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200'
  },
  hard: {
    id: 'hard',
    name: '어려움',
    badge: '🔴 어려움',
    pctMin: 0.03,
    pctMax: 0.05,
    desc: '미세한 뉘앙스까지 외우는 상급자용',
    btnActive: 'bg-rose-50/80 border-rose-400 ring-2 ring-rose-400/30 shadow-xs',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200'
  },
  hell: {
    id: 'hell',
    name: '헬',
    badge: '😈 헬',
    pctMin: 0.01,
    pctMax: 0.015,
    desc: '오직 1%의 극한 차이, 신의 색각 기억자',
    btnActive: 'bg-purple-50/80 border-purple-400 ring-2 ring-purple-400/30 shadow-xs',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200'
  }
};

let memoryState = {
  difficulty: 'normal',
  totalRounds: 5,
  currentRound: 1,
  score: 0,
  timerInterval: null,
  timerRemainMs: 5000,
  phase: 'lobby', // 'lobby' | 'memorize' | 'question' | 'feedback' | 'result'
  targetColor: null, // { r, g, b }
  options: [], // [{ id, r, g, b, isCorrect }]
  selectedOptionIdx: null,
  history: []
};

function initMemoryMode() {
  clearMemoryTimer();
  goToMemoryLobby();
}

function goToMemoryLobby() {
  clearMemoryTimer();
  memoryState.phase = 'lobby';
  document.getElementById('memoryViewLobby').classList.remove('hidden');
  document.getElementById('memoryViewGame').classList.add('hidden');
  document.getElementById('memoryViewResult').classList.add('hidden');
  updateMemoryDiffUI();
}

function setMemoryDifficulty(diffKey) {
  if (!MEMORY_DIFFICULTIES[diffKey]) return;
  memoryState.difficulty = diffKey;
  playTone(520, 'sine', 0.04);
  updateMemoryDiffUI();
}

function updateMemoryDiffUI() {
  const diffKeys = ['easy', 'normal', 'hard', 'hell'];
  const current = MEMORY_DIFFICULTIES[memoryState.difficulty];
  
  const badge = document.getElementById('memoryDiffSelectedBadge');
  if (badge) {
    badge.innerText = current.badge;
    badge.className = `text-xs font-bold px-2.5 py-0.5 rounded-full border ${current.badgeClass}`;
  }

  diffKeys.forEach(k => {
    const btn = document.getElementById('memDiffBtn_' + k);
    if (!btn) return;
    if (k === memoryState.difficulty) {
      btn.className = `p-3.5 rounded-2xl border text-left transition-all active:scale-98 flex items-start gap-3 ${MEMORY_DIFFICULTIES[k].btnActive} touch-manipulation cursor-pointer`;
    } else {
      btn.className = 'p-3.5 rounded-2xl border text-left transition-all active:scale-98 flex items-start gap-3 bg-white/70 hover:bg-white border-slate-200/90 shadow-2xs touch-manipulation cursor-pointer';
    }
  });
}

function startMemoryGame() {
  clearMemoryTimer();
  memoryState.currentRound = 1;
  memoryState.score = 0;
  memoryState.history = [];
  
  document.getElementById('memoryViewLobby').classList.add('hidden');
  document.getElementById('memoryViewGame').classList.remove('hidden');
  document.getElementById('memoryViewResult').classList.add('hidden');

  const diff = MEMORY_DIFFICULTIES[memoryState.difficulty];
  const diffBadge = document.getElementById('memInGameDiffBadge');
  if (diffBadge) {
    diffBadge.innerText = diff.badge;
    diffBadge.className = `px-2.5 py-0.5 rounded-full font-bold border ${diff.badgeClass}`;
  }

  setupMemoryRound();
}

function setupMemoryRound() {
  clearMemoryTimer();
  memoryState.selectedOptionIdx = null;

  // Update In-game Status
  document.getElementById('memCurrentRoundNum').innerText = memoryState.currentRound;
  document.getElementById('memCurrentScoreNum').innerText = memoryState.score;

  // Pick random vibrant target color with safe margin (50 ~ 210) so jitter won't clip
  memoryState.targetColor = {
    r: Math.floor(50 + Math.random() * 160),
    g: Math.floor(50 + Math.random() * 160),
    b: Math.floor(50 + Math.random() * 160)
  };

  // Generate 4 options (1 exact match + 3 jittered distractors)
  memoryState.options = generateMemoryDistractors(memoryState.targetColor, memoryState.difficulty);

  // Start Memorize Phase (5 seconds)
  startMemoryMemorizePhase();
}

function generateMemoryDistractors(target, diffKey) {
  const diff = MEMORY_DIFFICULTIES[diffKey];
  const { pctMin, pctMax } = diff;

  const correctOpt = {
    r: target.r,
    g: target.g,
    b: target.b,
    isCorrect: true
  };

  const distractors = [];
  const dirSets = [
    [1, -1, 1],
    [-1, 1, -1],
    [1, 1, -1],
    [-1, -1, 1]
  ];

  for (let i = 0; i < 3; i++) {
    const dirs = dirSets[i % dirSets.length];
    let dR, dG, dB;
    let attempts = 0;

    do {
      attempts++;
      const pR = pctMin + Math.random() * (pctMax - pctMin);
      const pG = pctMin + Math.random() * (pctMax - pctMin);
      const pB = pctMin + Math.random() * (pctMax - pctMin);

      // Jitter proportional to each channel (base minimum 70)
      // For target 100 100 100 in normal (5~10%), delta is 5~10 (options 90~110)
      const baseR = Math.max(70, target.r);
      const baseG = Math.max(70, target.g);
      const baseB = Math.max(70, target.b);

      const deltaR = Math.max(1, Math.round(baseR * pR));
      const deltaG = Math.max(1, Math.round(baseG * pG));
      const deltaB = Math.max(1, Math.round(baseB * pB));

      dR = Math.min(255, Math.max(0, target.r + (dirs[0] * deltaR)));
      dG = Math.min(255, Math.max(0, target.g + (dirs[1] * deltaG)));
      dB = Math.min(255, Math.max(0, target.b + (dirs[2] * deltaB)));

      if (dR === target.r && dG === target.g && dB === target.b) {
        dR = target.r > 128 ? target.r - deltaR : target.r + deltaR;
      }
    } while (attempts < 12 && distractors.some(d => d.r === dR && d.g === dG && d.b === dB));

    distractors.push({
      r: dR,
      g: dG,
      b: dB,
      isCorrect: false
    });
  }

  // Combine and shuffle
  const combined = [correctOpt, ...distractors];
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }

  return combined.map((item, idx) => ({ ...item, id: idx }));
}

function startMemoryMemorizePhase() {
  memoryState.phase = 'memorize';
  
  const phaseMemorize = document.getElementById('memPhaseMemorize');
  const phaseQuestion = document.getElementById('memPhaseQuestion');
  const feedbackCard = document.getElementById('memFeedbackModal');
  
  phaseMemorize.classList.remove('hidden');
  phaseQuestion.classList.add('hidden');
  feedbackCard.classList.add('hidden');

  const targetBox = document.getElementById('memTargetColorBox');
  const targetRgbStr = `rgb(${memoryState.targetColor.r}, ${memoryState.targetColor.g}, ${memoryState.targetColor.b})`;
  targetBox.style.backgroundColor = targetRgbStr;

  // 5-second countdown timer
  memoryState.timerRemainMs = 5000;
  updateMemoryTimerDisplay();
  playTone(580, 'sine', 0.08);

  const intervalStepMs = 100;
  let lastSecondBeep = 5;

  memoryState.timerInterval = setInterval(() => {
    memoryState.timerRemainMs -= intervalStepMs;

    const currentSecInt = Math.ceil(memoryState.timerRemainMs / 1000);
    if (currentSecInt > 0 && currentSecInt !== lastSecondBeep) {
      lastSecondBeep = currentSecInt;
      playTone(600, 'sine', 0.04, 0.06);
    }

    if (memoryState.timerRemainMs <= 0) {
      clearMemoryTimer();
      transitionToMemoryQuestion();
    } else {
      updateMemoryTimerDisplay();
    }
  }, intervalStepMs);
}

function updateMemoryTimerDisplay() {
  const secText = document.getElementById('memTimerSecText');
  const bar = document.getElementById('memTimerProgressBar');
  const remainSec = Math.max(0, memoryState.timerRemainMs / 1000).toFixed(1);
  
  if (secText) secText.innerText = remainSec + '초';
  if (bar) {
    const pct = Math.max(0, Math.min(100, (memoryState.timerRemainMs / 5000) * 100));
    bar.style.width = pct + '%';
  }
}

function skipMemoryTimer() {
  clearMemoryTimer();
  playTone(720, 'sine', 0.06);
  transitionToMemoryQuestion();
}

function clearMemoryTimer() {
  if (memoryState.timerInterval) {
    clearInterval(memoryState.timerInterval);
    memoryState.timerInterval = null;
  }
}

function transitionToMemoryQuestion() {
  clearMemoryTimer();
  memoryState.phase = 'question';
  playTone(480, 'triangle', 0.15);

  const phaseMemorize = document.getElementById('memPhaseMemorize');
  const phaseQuestion = document.getElementById('memPhaseQuestion');
  const feedbackModal = document.getElementById('memFeedbackModal');

  phaseMemorize.classList.add('hidden');
  phaseQuestion.classList.remove('hidden');
  if (feedbackModal) feedbackModal.classList.add('hidden');

  renderMemoryOptions();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderMemoryOptions() {
  const container = document.getElementById('memOptionsContainer');
  if (!container) return;
  container.innerHTML = '';

  memoryState.options.forEach((opt, idx) => {
    const rgbStr = `rgb(${opt.r}, ${opt.g}, ${opt.b})`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'memOptionBtn_' + idx;
    btn.onclick = () => selectMemoryOption(idx);
    btn.className = 'group relative p-3 sm:p-4 rounded-3xl bg-white/90 hover:bg-white border-2 border-slate-200/90 hover:border-purple-400 transition-all duration-150 active:scale-95 shadow-sm text-center flex flex-col items-center gap-2 select-none touch-manipulation cursor-pointer';

    btn.innerHTML = `
      <div class="w-full h-24 sm:h-28 rounded-2xl border border-slate-200 relative overflow-hidden transition-transform group-hover:scale-[1.02]" style="background-color: ${rgbStr};">
        <span class="absolute top-2 left-2 w-6 h-6 rounded-full bg-black/40 backdrop-blur-xs text-white text-xs font-black flex items-center justify-center">
          ${idx + 1}
        </span>
        <div id="memOptBadge_${idx}" class="hidden absolute inset-0 flex items-center justify-center font-black text-xs sm:text-sm text-white backdrop-blur-xs"></div>
      </div>
      <div class="flex items-center gap-1.5 text-xs font-bold text-slate-700">
        <span>${idx + 1}번 보기</span>
      </div>
    `;

    container.appendChild(btn);
  });
}

function selectMemoryOption(chosenIdx) {
  if (memoryState.phase !== 'question') return;
  memoryState.phase = 'feedback';
  memoryState.selectedOptionIdx = chosenIdx;

  const chosenOpt = memoryState.options[chosenIdx];
  const isCorrect = chosenOpt.isCorrect;
  if (isCorrect) {
    memoryState.score++;
    playSuccessChord();
  } else {
    playTone(260, 'sawtooth', 0.25);
  }

  // Record round history
  memoryState.history.push({
    round: memoryState.currentRound,
    target: { ...memoryState.targetColor },
    selected: { ...chosenOpt },
    isCorrect: isCorrect,
    options: memoryState.options
  });

  // Update In-Game score display
  document.getElementById('memCurrentScoreNum').innerText = memoryState.score;

  // Reveal visual borders & badges on all 4 options
  memoryState.options.forEach((opt, idx) => {
    const btn = document.getElementById('memOptionBtn_' + idx);
    const badge = document.getElementById('memOptBadge_' + idx);
    if (!btn || !badge) return;

    btn.disabled = true;
    btn.classList.remove('cursor-pointer', 'active:scale-95', 'hover:border-purple-400');

    if (opt.isCorrect) {
      btn.className += ' border-emerald-500 ring-4 ring-emerald-300/50 bg-emerald-50/60';
      badge.classList.remove('hidden');
      badge.className = 'absolute inset-0 bg-emerald-900/60 flex items-center justify-center font-black text-xs sm:text-sm text-white';
      badge.innerHTML = '<span>⭐ 정답</span>';
    } else if (idx === chosenIdx) {
      btn.className += ' border-rose-500 ring-4 ring-rose-300/50 bg-rose-50/60';
      badge.classList.remove('hidden');
      badge.className = 'absolute inset-0 bg-rose-900/60 flex items-center justify-center font-black text-xs sm:text-sm text-white';
      badge.innerHTML = '<span>❌ 오답</span>';
    } else {
      btn.className += ' opacity-50';
    }
  });

  // Reveal feedback card
  const feedbackModal = document.getElementById('memFeedbackModal');
  const feedbackIcon = document.getElementById('memFeedbackIcon');
  const feedbackBadge = document.getElementById('memFeedbackBadge');
  const deltaText = document.getElementById('memFeedbackDeltaText');
  const targetBox = document.getElementById('memFeedbackTargetBox');
  const userBox = document.getElementById('memFeedbackUserBox');
  const targetRgbText = document.getElementById('memFeedbackTargetRgb');
  const userRgbText = document.getElementById('memFeedbackUserRgb');
  const nextBtnText = document.getElementById('memNextRoundBtnText');

  const target = memoryState.targetColor;
  const dist = Math.sqrt(
    Math.pow(target.r - chosenOpt.r, 2) +
    Math.pow(target.g - chosenOpt.g, 2) +
    Math.pow(target.b - chosenOpt.b, 2)
  );
  const accuracyPct = Math.max(0, Math.round(100 * (1 - (dist / 441.6729))));

  if (isCorrect) {
    if (feedbackIcon) feedbackIcon.innerText = '🎉';
    if (feedbackBadge) feedbackBadge.innerText = '정답입니다! +1점';
    if (feedbackBadge) feedbackBadge.className = 'text-lg sm:text-xl font-black text-emerald-600';
    if (deltaText) deltaText.innerText = '오차: 0% · 100% 일치';
  } else {
    if (feedbackIcon) feedbackIcon.innerText = '😱';
    if (feedbackBadge) feedbackBadge.innerText = '아쉽네요! 오답입니다.';
    if (feedbackBadge) feedbackBadge.className = 'text-lg sm:text-xl font-black text-rose-600';
    if (deltaText) deltaText.innerText = `정답과의 일치율: ${accuracyPct}%`;
  }

  targetBox.style.backgroundColor = `rgb(${target.r}, ${target.g}, ${target.b})`;
  userBox.style.backgroundColor = `rgb(${chosenOpt.r}, ${chosenOpt.g}, ${chosenOpt.b})`;
  targetRgbText.innerText = `RGB(${target.r}, ${target.g}, ${target.b})`;
  userRgbText.innerText = `RGB(${chosenOpt.r}, ${chosenOpt.g}, ${chosenOpt.b})`;

  if (memoryState.currentRound < memoryState.totalRounds) {
    nextBtnText.innerText = `다음 문제로 이동 ${memoryState.currentRound + 1}/${memoryState.totalRounds} ➔`;
  } else {
    nextBtnText.innerText = '최종 결과 리포트 확인하기 🏆';
  }

  const fModal = document.getElementById('memFeedbackModal'); if (fModal) fModal.classList.remove('hidden');
}

function nextMemoryRound() {
  playTone(550, 'sine', 0.05);
  if (memoryState.currentRound < memoryState.totalRounds) {
    memoryState.currentRound++;
    setupMemoryRound();
  } else {
    showMemoryResult();
  }
}

function showMemoryResult() {
  clearMemoryTimer();
  memoryState.phase = 'result';

  document.getElementById('memoryViewLobby').classList.add('hidden');
  document.getElementById('memoryViewGame').classList.add('hidden');
  document.getElementById('memoryViewResult').classList.remove('hidden');

  playFanfare();

  const score = memoryState.score;
  const total = memoryState.totalRounds;
  const pct = Math.round((score / total) * 100);

  document.getElementById('memFinalScoreText').innerText = `${score} / ${total}`;
  document.getElementById('memFinalPctText').innerText = `${pct}% 정답률`;

  const diff = MEMORY_DIFFICULTIES[memoryState.difficulty];
  document.getElementById('memResultDiffTag').innerText = `난이도: ${diff.name} (${Math.round(diff.pctMin * 100)}~${Math.round(diff.pctMax * 100)}% 오차)`;

  // Determine Persona / Title
  let title = '';
  let desc = '';
  let badge = '';

  if (score === 5) {
    if (memoryState.difficulty === 'hell') {
      badge = '👑 신의 시각 기억자';
      title = '단 1%도 놓치지 않는 신의 기억력!';
      desc = '단 1%의 미세한 색차마저 5초 만에 뇌리에 영구 각인하는 초월적 색각 기억의 절대자입니다.';
    } else if (memoryState.difficulty === 'hard') {
      badge = '🦅 예리한 매의 눈';
      title = '극미세 뉘앙스를 간파하는 초정밀 기억력!';
      desc = '3~5%의 까다로운 톤 차이를 완벽히 포착해 기억해낸 상위 1%의 색채 감각입니다.';
    } else {
      badge = '🐱 명탐정 고양이';
      title = '티끌 하나 놓치지 않는 또렷한 눈썰미!';
      desc = '5초 동안 색상을 머릿속에 또렷하게 보존하여 만점을 달성했습니다. 상위 난이도에도 도전해보세요!';
    }
  } else if (score >= 3) {
    badge = '🦉 감각적인 올빼미';
    title = '높은 집중력의 뛰어난 색채 기억자!';
    desc = '비슷한 보기들의 교묘한 유혹 속에서도 높은 확률로 진짜 색상을 짚어냈습니다!';
  } else if (score >= 1) {
    badge = '🦔 탐색하는 고슴도치';
    title = '감각을 예리하게 벼리는 중!';
    desc = '찰나의 색채 착시에 아쉽게 속았지만, 몇 번 더 집중해보면 기억력이 빠르게 상승할 것입니다.';
  } else {
    badge = '🙈 깜빡하는 아기원숭이';
    title = '색이 사라지자 뇌도 함께 리셋?!';
    desc = '5초 동안 색의 밝기와 채도를 한 번 더 마음속으로 읊어보세요! 다시 도전해보시겠어요?';
  }

  document.getElementById('memResultTierBadge').innerText = badge;
  document.getElementById('memFinalPersonaTitle').innerText = title;
  document.getElementById('memFinalPersonaDesc').innerText = desc;

  // Render 5 review cards
  const reviewContainer = document.getElementById('memRoundsReviewContainer');
  reviewContainer.innerHTML = '';

  memoryState.history.forEach((h, idx) => {
    const row = document.createElement('div');
    row.className = 'p-3 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex items-center justify-between gap-3 text-xs';

    const statusTag = h.isCorrect
      ? '<span class="px-2 py-0.5 rounded-full font-black bg-emerald-100 text-emerald-800 border border-emerald-200">✅ 정답</span>'
      : '<span class="px-2 py-0.5 rounded-full font-black bg-rose-100 text-rose-800 border border-rose-200">❌ 오답</span>';

    row.innerHTML = `
      <div class="flex items-center gap-2.5">
        <span class="font-extrabold text-slate-700 w-5">${idx + 1}번</span>
        <div class="flex items-center gap-1.5">
          <div class="flex flex-col items-center">
            <div class="w-8 h-8 rounded-lg border border-slate-300 shadow-inner" style="background-color: rgb(${h.target.r},${h.target.g},${h.target.b});" title="목표 색상"></div>
            <span class="text-[9px] text-slate-500 font-semibold mt-0.5">목표</span>
          </div>
          <span class="text-slate-400">vs</span>
          <div class="flex flex-col items-center">
            <div class="w-8 h-8 rounded-lg border border-slate-300 shadow-inner" style="background-color: rgb(${h.selected.r},${h.selected.g},${h.selected.b});" title="선택한 색상"></div>
            <span class="text-[9px] text-slate-500 font-semibold mt-0.5">선택</span>
          </div>
        </div>
      </div>
      <div>${statusTag}</div>
    `;
    reviewContainer.appendChild(row);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function restartMemoryGame() {
  playTone(520, 'sine', 0.05);
  startMemoryGame();
}

function shareMemoryResult() {
  const diffCfg = MEMORY_DIFFICULTIES[memoryState.difficulty];
  const title = document.getElementById('memFinalPersonaTitle').innerText;
  const score = `${memoryState.score} / ${memoryState.totalRounds}`;
  const pct = Math.round((memoryState.score / memoryState.totalRounds) * 100);
  const url = window.location.origin + window.location.pathname;

  const shareText = `🧠 [색채 순간기억력 테스트: Color Memory]\n칭호: ${title}\n난이도: ${diffCfg.name} (오차범위 ${Math.round(diffCfg.pctMin * 100)}~${Math.round(diffCfg.pctMax * 100)}%)\n정답률: ${score} (${pct}%)\n\n👉 5초간 색을 외우고 당신의 색채 기억력을 시험해보세요:\n${url}`;

  if (navigator.share) {
    navigator.share({
      title: '[색채 순간기억력 테스트] 내 결과',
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
      const btn = document.getElementById('memShareBtn');
      if (btn) {
        const old = btn.innerHTML;
        btn.innerHTML = '<span>✅ 결과 텍스트가 복사되었습니다!</span>';
        setTimeout(() => { btn.innerHTML = old; }, 2000);
      }
    } catch (e) {}
    document.body.removeChild(t);
  }
}


// ============================================================
