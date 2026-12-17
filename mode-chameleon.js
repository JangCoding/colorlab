// SCREEN 8: Chameleon Camouflage Survival (카멜레온의 위장술) Logic
// ==========================================

let chameleonState = {
  status: 'idle', // 'idle', 'playing', 'evaluating', 'wave', 'roundResult'
  isPaused: false,
  score: 0,
  streak: 0,
  bestStreak: 0,
  round: 0,
  biomeIndex: 0,
  r: 4,
  c: 4,
  userR: 255,
  userG: 255,
  userB: 255,
  gridColors: [], // 100 RGB items
  neighbors: [], // adjacent targets { dir, name, r, c, color: {r,g,b}, matchPct: 0 }
  bestMatch: { pct: 0, dir: '', color: null },
  timerRemainMs: 12000,
  timerMaxMs: 12000,
  timerInterval: null,
  toastTimeout: null,
  waveInterval: null,
  waveTimeouts: [],
  biomes: [
    {
      name: '🪵 고목과 나뭇결',
      badgeBg: 'bg-stone-200 text-stone-800 border-stone-400',
      variations: [
        { r: 78, g: 52, b: 46 },
        { r: 109, g: 76, b: 65 },
        { r: 141, g: 110, b: 99 },
        { r: 62, g: 39, b: 35 },
        { r: 93, g: 64, b: 55 }
      ]
    },
    {
      name: '🪨 화강암과 도시 회색',
      badgeBg: 'bg-slate-200 text-slate-800 border-slate-400',
      variations: [
        { r: 71, g: 85, b: 105 },
        { r: 100, g: 116, b: 139 },
        { r: 148, g: 163, b: 184 },
        { r: 51, g: 65, b: 85 },
        { r: 30, g: 41, b: 59 }
      ]
    },
    {
      name: '🔮 신비로운 보라 자수정',
      badgeBg: 'bg-purple-100 text-purple-900 border-purple-300',
      variations: [
        { r: 106, g: 27, b: 154 },
        { r: 142, g: 36, b: 170 },
        { r: 171, g: 71, b: 188 },
        { r: 74, g: 20, b: 140 },
        { r: 123, g: 31, b: 162 }
      ]
    },
    {
      name: '🌅 황혼의 붉은 노을',
      badgeBg: 'bg-rose-100 text-rose-900 border-rose-300',
      variations: [
        { r: 198, g: 40, b: 40 },
        { r: 211, g: 47, b: 47 },
        { r: 229, g: 57, b: 53 },
        { r: 183, g: 28, b: 28 },
        { r: 216, g: 67, b: 21 }
      ]
    },
    {
      name: '🌊 빙하와 코발트 블루',
      badgeBg: 'bg-sky-100 text-sky-900 border-sky-300',
      variations: [
        { r: 21, g: 101, b: 192 },
        { r: 25, g: 118, b: 210 },
        { r: 2, g: 136, b: 209 },
        { r: 13, g: 71, b: 161 },
        { r: 0, g: 131, b: 143 }
      ]
    },
    {
      name: '🌸 벚꽃과 코랄 핑크',
      badgeBg: 'bg-pink-100 text-pink-900 border-pink-300',
      variations: [
        { r: 236, g: 72, b: 153 },
        { r: 244, g: 63, b: 94 },
        { r: 251, g: 113, b: 133 },
        { r: 219, g: 39, b: 119 },
        { r: 249, g: 168, b: 212 }
      ]
    },
    {
      name: '🌿 열대 정글 에메랄드',
      badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      variations: [
        { r: 22, g: 163, b: 74 },
        { r: 34, g: 197, b: 94 },
        { r: 21, g: 128, b: 61 },
        { r: 20, g: 83, b: 45 },
        { r: 74, g: 222, b: 128 }
      ]
    },
    {
      name: '🏜️ 사막의 테라코타',
      badgeBg: 'bg-orange-100 text-orange-900 border-orange-300',
      variations: [
        { r: 234, g: 88, b: 12 },
        { r: 249, g: 115, b: 22 },
        { r: 217, g: 119, b: 6 },
        { r: 194, g: 65, b: 12 },
        { r: 124, g: 45, b: 18 }
      ]
    },
    {
      name: '🌑 현무암과 흑요석',
      badgeBg: 'bg-zinc-200 text-zinc-900 border-zinc-400',
      variations: [
        { r: 39, g: 39, b: 42 },
        { r: 63, g: 63, b: 70 },
        { r: 82, g: 82, b: 91 },
        { r: 24, g: 24, b: 27 },
        { r: 113, g: 113, b: 122 }
      ]
    },
    {
      name: '🍁 가을 단풍과 황금 들판',
      badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
      variations: [
        { r: 217, g: 119, b: 6 },
        { r: 245, g: 158, b: 11 },
        { r: 180, g: 83, b: 9 },
        { r: 234, g: 88, b: 12 },
        { r: 251, g: 191, b: 36 }
      ]
    }
  ]
};

function goToChameleonIntro() {
  clearChameleonTimer();
  chameleonState.status = 'idle';
  const intro = document.getElementById('chamViewIntro');
  const game = document.getElementById('chamViewGame');
  const modal = document.getElementById('chamResultModal');
  if (intro) intro.classList.remove('hidden');
  if (game) game.classList.add('hidden');
  if (modal) modal.classList.add('hidden');
  playTone(460, 'sine', 0.04);
}

function startChameleonFromIntro() {
  const intro = document.getElementById('chamViewIntro');
  const game = document.getElementById('chamViewGame');
  if (intro) intro.classList.add('hidden');
  if (game) game.classList.remove('hidden');
  startChameleonGame();
}

function startChameleonGame() {
  clearChameleonTimer();
  chameleonState.score = 0;
  chameleonState.streak = 0;
  chameleonState.round = 0;
  chameleonState.isPaused = false;

  const intro = document.getElementById('chamViewIntro');
  const game = document.getElementById('chamViewGame');
  if (intro) intro.classList.add('hidden');
  if (game) game.classList.remove('hidden');

  setupChameleonRound();
}

function retryChameleonGame() {
  const modal = document.getElementById('chamResultModal');
  if (modal) modal.classList.add('hidden');
  startChameleonGame();
}

function onChamModalPrimaryClick() {
  const modal = document.getElementById('chamResultModal');
  if (modal) modal.classList.add('hidden');
  if (chameleonState.modalAction === 'continue') {
    setupChameleonRound();
  } else {
    startChameleonGame();
  }
}

function closeChamModalAndGoHome() {
  const modal = document.getElementById('chamResultModal');
  if (modal) modal.classList.add('hidden');
  goToChameleonIntro();
}

function setupChameleonRound() {
  clearChameleonTimer();
  const chamModal = document.getElementById('chamResultModal');
  if (chamModal) chamModal.classList.add('hidden');
  chameleonState.round++;
  chameleonState.status = 'playing';
  if (chameleonState.round === 1) {
    chameleonState.biomeIndex = Math.floor(Math.random() * chameleonState.biomes.length);
  } else {
    chameleonState.biomeIndex = (chameleonState.biomeIndex + 1 + Math.floor(Math.random() * (chameleonState.biomes.length - 1))) % chameleonState.biomes.length;
  }
  const biome = chameleonState.biomes[chameleonState.biomeIndex];

  // Reset timer (1.5x longer base: 12.0s, decreases very gently: -150ms per streak, min 7.5s)
  const baseMs = Math.max(7500, 12000 - Math.min(4500, chameleonState.streak * 150));
  chameleonState.timerRemainMs = baseMs;
  chameleonState.timerMaxMs = baseMs;

  // Chameleon starts white (rgb 255, 255, 255)
  chameleonState.userR = 255;
  chameleonState.userG = 255;
  chameleonState.userB = 255;

  // Random position on 10x10 grid (not constrained)
  chameleonState.r = Math.floor(Math.random() * 10);
  chameleonState.c = Math.floor(Math.random() * 10);

  // Generate 10x10 natural biome palette
  chameleonState.gridColors = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const v = biome.variations[(r * 3 + c * 7 + (r ^ c)) % biome.variations.length];
      const noiseR = ((r * 5 + c * 11) % 15) - 7;
      const noiseG = ((r * 7 + c * 13) % 15) - 7;
      const noiseB = ((r * 3 + c * 17) % 15) - 7;
      chameleonState.gridColors.push({
        r: Math.max(0, Math.min(255, v.r + noiseR)),
        g: Math.max(0, Math.min(255, v.g + noiseG)),
        b: Math.max(0, Math.min(255, v.b + noiseB))
      });
    }
  }

  // Calculate 4 neighbors
  chameleonState.neighbors = [];
  const { r, c } = chameleonState;
  if (r > 0) {
    chameleonState.neighbors.push({ dir: 'up', name: '위', r: r - 1, c: c, color: chameleonState.gridColors[(r - 1) * 10 + c] });
  }
  if (r < 9) {
    chameleonState.neighbors.push({ dir: 'down', name: '아래', r: r + 1, c: c, color: chameleonState.gridColors[(r + 1) * 10 + c] });
  }
  if (c > 0) {
    chameleonState.neighbors.push({ dir: 'left', name: '좌', r: r, c: c - 1, color: chameleonState.gridColors[r * 10 + (c - 1)] });
  }
  if (c < 9) {
    chameleonState.neighbors.push({ dir: 'right', name: '우', r: r, c: c + 1, color: chameleonState.gridColors[r * 10 + (c + 1)] });
  }

  // Reset UI elements
  const reviewBar = document.getElementById('chamRoundReviewBar');
  if (reviewBar) reviewBar.classList.add('hidden');

  const biomeBadge = document.getElementById('chamBiomeBadge');
  if (biomeBadge) {
    // Keep badge container and emoji only, remove text
    const emoji = biome.name.split(' ')[0] || '🌿';
    biomeBadge.innerText = emoji;
    biomeBadge.title = biome.name;
    biomeBadge.className = 'w-7 h-6 rounded-full font-black text-xs border flex items-center justify-center ' + biome.badgeBg;
  }

  const streakText = document.getElementById('chamStreakText');
  if (streakText) streakText.innerText = `${chameleonState.streak}회`;

  const scoreText = document.getElementById('chamScoreText');
  if (scoreText) scoreText.innerText = `🎯 ${chameleonState.score}점`;

  // Reset Sliders to 255
  const sliderR = document.getElementById('chamSliderR');
  const sliderG = document.getElementById('chamSliderG');
  const sliderB = document.getElementById('chamSliderB');
  if (sliderR) sliderR.value = '255';
  if (sliderG) sliderG.value = '255';
  if (sliderB) sliderB.value = '255';

  const valR = document.getElementById('chamSliderValR');
  const valG = document.getElementById('chamSliderValG');
  const valB = document.getElementById('chamSliderValB');
  if (valR) valR.innerText = '255';
  if (valG) valG.innerText = '255';
  if (valB) valB.innerText = '255';

  // Render Grid DOM
  renderChameleonGridDOM();

  // Update calculations
  recalcChameleonMatches();
  updateChameleonVisuals();

  playTone(440, 'sine', 0.08);

  // Countdown loop
  const stepMs = 100;
  chameleonState.timerInterval = setInterval(() => {
    if (chameleonState.status !== 'playing' || chameleonState.isPaused) return;

    chameleonState.timerRemainMs -= stepMs;
    if (chameleonState.timerRemainMs <= 0) {
      chameleonState.timerRemainMs = 0;
      updateChameleonTimerUI();
      evaluateChameleonCamouflage(false);
      return;
    }
    updateChameleonTimerUI();
  }, stepMs);
}

function renderChameleonGridDOM() {
  const container = document.getElementById('chamGridContainer');
  if (!container) return;
  container.innerHTML = '';

  const { r: chamR, c: chamC } = chameleonState;
  const frag = document.createDocumentFragment();

  // Set of neighbor coordinates
  const nbrCoords = new Set(chameleonState.neighbors.map(n => `${n.r},${n.c}`));

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const div = document.createElement('div');
      div.id = `chamCell_${r}_${c}`;
      div.className = 'w-full h-full aspect-square overflow-hidden rounded-md transition-all duration-75 flex items-center justify-center p-0 m-0 leading-none select-none border border-black/10';
      div.style.aspectRatio = '1 / 1';

      if (r === chamR && c === chamC) {
        // Chameleon Tile (starts white)
        div.style.backgroundColor = 'rgb(255, 255, 255)';
        div.style.boxShadow = '0 0 10px rgba(255, 255, 255, 0.9)';
        div.style.borderColor = 'rgba(255, 255, 255, 0.9)';
        div.innerHTML = '<span class="text-xs sm:text-sm font-black animate-pulse drop-shadow-md">🦎</span>';
      } else {
        // Background natural tile
        const col = chameleonState.gridColors[r * 10 + c];
        div.style.backgroundColor = `rgb(${col.r}, ${col.g}, ${col.b})`;

        if (nbrCoords.has(`${r},${c}`)) {
          // Neighbor target candidate
          div.style.border = '2px dashed rgba(255, 255, 255, 0.55)';
        }
      }

      frag.appendChild(div);
    }
  }
  container.appendChild(frag);

  // Update 4 neighbor preview boxes in HUD
  ['up', 'down', 'left', 'right'].forEach(dir => {
    const nbr = chameleonState.neighbors.find(n => n.dir === dir);
    const box = document.getElementById(`chamColorBox${dir.charAt(0).toUpperCase() + dir.slice(1)}`);
    const targetContainer = document.getElementById(`chamTarget${dir.charAt(0).toUpperCase() + dir.slice(1)}`);
    if (targetContainer) {
      if (nbr) {
        targetContainer.classList.remove('hidden');
        if (box) box.style.backgroundColor = `rgb(${nbr.color.r}, ${nbr.color.g}, ${nbr.color.b})`;
      } else {
        targetContainer.classList.add('hidden'); // edge cell has fewer neighbors
      }
    }
  });
}

function onChameleonSliderInput() {
  if (chameleonState.status !== 'playing') return;

  const sliderR = document.getElementById('chamSliderR');
  const sliderG = document.getElementById('chamSliderG');
  const sliderB = document.getElementById('chamSliderB');

  chameleonState.userR = parseInt(sliderR.value, 10);
  chameleonState.userG = parseInt(sliderG.value, 10);
  chameleonState.userB = parseInt(sliderB.value, 10);

  const valR = document.getElementById('chamSliderValR');
  const valG = document.getElementById('chamSliderValG');
  const valB = document.getElementById('chamSliderValB');
  if (valR) valR.innerText = chameleonState.userR;
  if (valG) valG.innerText = chameleonState.userG;
  if (valB) valB.innerText = chameleonState.userB;

  recalcChameleonMatches();
  updateChameleonVisuals();
}

function recalcChameleonMatches() {
  const { userR, userG, userB } = chameleonState;

  let highestPct = -1;
  let highestDir = '';
  let highestColor = null;

  chameleonState.neighbors.forEach(nbr => {
    const dist = Math.sqrt(
      Math.pow(nbr.color.r - userR, 2) +
      Math.pow(nbr.color.g - userG, 2) +
      Math.pow(nbr.color.b - userB, 2)
    );
    const matchPct = Math.max(0, Math.round(100 * (1 - (dist / 441.6729))));
    nbr.matchPct = matchPct;

    if (matchPct > highestPct) {
      highestPct = matchPct;
      highestDir = nbr.name;
      highestColor = nbr.color;
    }

    const pctSpan = document.getElementById(`chamPct${nbr.dir.charAt(0).toUpperCase() + nbr.dir.slice(1)}`);
    if (pctSpan) {
      pctSpan.innerText = `${matchPct}%`;
      pctSpan.className = matchPct >= 80 ? 'font-mono font-black text-emerald-600' : 'font-mono font-bold text-slate-700';
    }
  });

  chameleonState.bestMatch = {
    pct: Math.max(0, highestPct),
    dir: highestDir,
    color: highestColor || (chameleonState.neighbors[0] ? chameleonState.neighbors[0].color : { r: 0, g: 0, b: 0 })
  };
}

function updateChameleonVisuals() {
  const { userR, userG, userB, r, c } = chameleonState;
  const rgbStr = `rgb(${userR}, ${userG}, ${userB})`;

  // Update Chameleon cell on grid
  const chamCell = document.getElementById(`chamCell_${r}_${c}`);
  if (chamCell) {
    chamCell.style.backgroundColor = rgbStr;
    chamCell.style.borderColor = chameleonState.bestMatch.pct >= 80 ? 'rgba(52, 211, 153, 0.9)' : 'rgba(255, 255, 255, 0.8)';
    chamCell.style.boxShadow = chameleonState.bestMatch.pct >= 80 ? '0 0 12px rgba(52, 211, 153, 0.8)' : '0 0 6px rgba(255, 255, 255, 0.6)';
  }

  // Update Swatch & Text
  const swatch = document.getElementById('chamPreviewSwatch');
  const rgbText = document.getElementById('chamRgbValueText');
  if (swatch) swatch.style.backgroundColor = rgbStr;
  if (rgbText) rgbText.innerText = `R:${userR} G:${userG} B:${userB}`;

  // Update Match Status Text & Progress Bar
  const statusText = document.getElementById('chamMatchStatusText');
  const progressBar = document.getElementById('chamMatchProgressBar');
  const hideNowBtn = document.getElementById('chamHideNowBtn');

  const pct = chameleonState.bestMatch.pct;
  if (statusText) {
    if (pct >= 80) {
      statusText.innerHTML = `<span class="text-emerald-700">최고 싱크로율: <strong>${pct}%</strong></span>`;
    } else {
      statusText.innerHTML = `최고 싱크로율: <strong>${pct}%</strong>`;
    }
  }

  if (progressBar) {
    progressBar.style.width = `${Math.min(100, pct)}%`;
    if (pct >= 80) {
      progressBar.className = 'h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-100 ease-linear shadow-xs shadow-emerald-400/50';
    } else {
      progressBar.className = 'h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-100 ease-linear';
    }
  }

  if (hideNowBtn) {
    if (pct >= 80) {
      hideNowBtn.className = 'px-4 py-2 rounded-xl font-black text-xs sm:text-sm bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 active:scale-95 text-white shadow-lg shadow-emerald-400/50 transition-all flex items-center gap-1 touch-manipulation cursor-pointer animate-pulse';
    } else {
      hideNowBtn.className = 'px-4 py-2 rounded-xl font-black text-xs sm:text-sm bg-slate-200 text-slate-500 transition-all flex items-center gap-1 touch-manipulation cursor-pointer';
    }
  }
}

function updateChameleonTimerUI() {
  const timerText = document.getElementById('chamTimerText');
  if (timerText) {
    const sec = Math.max(0, chameleonState.timerRemainMs / 1000).toFixed(1);
    timerText.innerText = `⏱️ ${sec}초`;
  }
  const countdownBar = document.getElementById('chamEagleCountdownBar');
  if (countdownBar) {
    const pct = Math.max(0, Math.min(100, (chameleonState.timerRemainMs / (chameleonState.timerMaxMs || 12000)) * 100));
    countdownBar.style.width = pct + '%';
  }
}

function evaluateChameleonCamouflage(isManualSubmit) {
  if (chameleonState.status !== 'playing') return;
  clearChameleonTimer();
  chameleonState.status = 'evaluating';

  recalcChameleonMatches();
  const pct = chameleonState.bestMatch.pct;
  const isSuccess = pct >= 80;

  if (isSuccess) {
    // CAMOUFLAGE SUCCESS!
    playSuccessChord();
    chameleonState.streak++;
    if (chameleonState.streak > chameleonState.bestStreak) {
      chameleonState.bestStreak = chameleonState.streak;
    }

    // 점수 계산: 싱크로율이 가장 낮은 칸을 제외한 나머지 칸 모두와의 평균 싱크로율만큼 증가
    const sortedNbrs = [...chameleonState.neighbors].sort((a, b) => a.matchPct - b.matchPct);
    const remainingNbrs = sortedNbrs.slice(1);
    const roundGain = remainingNbrs.length > 0
      ? Math.round(remainingNbrs.reduce((sum, n) => sum + n.matchPct, 0) / remainingNbrs.length)
      : (sortedNbrs[0] ? sortedNbrs[0].matchPct : pct);

    chameleonState.score += roundGain;

    const hudScore = document.getElementById('chamScoreText');
    if (hudScore) hudScore.innerText = `🎯 ${chameleonState.score}점`;

    showChameleonAlertToast(`🎉 위장 성공! +${roundGain}점`);

    // Trigger ripple wave propagation from chameleon across entire grid, flash, then show success modal!
    triggerCamouflageWave(chameleonState.userR, chameleonState.userG, chameleonState.userB, () => {
      showChameleonSuccessModal();
    });

  } else {
    // CAMOUFLAGE FAILED! Trigger prominent Result Popup Modal
    showChameleonFailureModal();
  }
}

function showChameleonSuccessModal() {
  playTone(660, 'sine', 0.2, 0.15);

  const modal = document.getElementById('chamResultModal');
  const modalIcon = document.getElementById('chamModalIcon');
  const modalTitle = document.getElementById('chamModalTitle');
  const modalBestPctText = document.getElementById('chamModalBestPctText');
  const modalAvgPctText = document.getElementById('chamModalAvgPctText');
  const modalStreak = document.getElementById('chamModalStreakText');
  const modalScore = document.getElementById('chamModalScoreText');
  const modalBestPctBadge = document.getElementById('chamModalBestPctBadge');
  const userBox = document.getElementById('chamModalUserBox');
  const userVals = document.getElementById('chamModalUserValues');
  const targetBox = document.getElementById('chamModalTargetBox');
  const targetVals = document.getElementById('chamModalTargetValues');
  const targetLabel = document.getElementById('chamModalTargetLabel');
  const primaryBtn = document.getElementById('chamModalPrimaryBtn');
  const primaryBtnText = document.getElementById('chamModalPrimaryBtnText');

  const pct = chameleonState.bestMatch.pct;
  const avgPct = Math.round(chameleonState.neighbors.reduce((sum, n) => sum + n.matchPct, 0) / (chameleonState.neighbors.length || 1));

  if (modalIcon) {
    modalIcon.innerHTML = '🦎';
    modalIcon.className = 'w-16 h-16 mx-auto rounded-3xl bg-emerald-100 border border-emerald-200 text-3xl flex items-center justify-center mb-2 shadow-inner';
  }
  if (modalTitle) {
    modalTitle.innerText = '위장 성공!';
    modalTitle.className = 'text-lg sm:text-xl font-black text-emerald-700';
  }
  if (modalBestPctText) {
    modalBestPctText.innerText = `${pct}%`;
    modalBestPctText.className = 'text-emerald-700 font-black';
  }
  if (modalAvgPctText) {
    modalAvgPctText.innerText = `${avgPct}%`;
    modalAvgPctText.className = 'text-slate-700 font-black';
  }
  if (modalStreak) modalStreak.innerText = `${chameleonState.streak}회`;
  if (modalScore) modalScore.innerText = `${chameleonState.score}점`;

  if (modalBestPctBadge) {
    modalBestPctBadge.innerText = `최고 싱크로율 ${pct}%`;
    modalBestPctBadge.className = 'px-2 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200';
  }

  if (userBox) {
    userBox.style.backgroundColor = `rgb(${chameleonState.userR}, ${chameleonState.userG}, ${chameleonState.userB})`;
  }
  if (userVals) {
    userVals.innerText = `R:${chameleonState.userR} G:${chameleonState.userG} B:${chameleonState.userB}`;
  }

  if (chameleonState.bestMatch && chameleonState.bestMatch.color) {
    const col = chameleonState.bestMatch.color;
    if (targetBox) targetBox.style.backgroundColor = `rgb(${col.r}, ${col.g}, ${col.b})`;
    if (targetVals) targetVals.innerText = `R:${col.r} G:${col.g} B:${col.b}`;
    if (targetLabel) targetLabel.innerText = '주변 색';
  }

  if (primaryBtnText) primaryBtnText.innerText = '계속하기 ➔';
  if (primaryBtn) {
    primaryBtn.className = 'w-full py-3.5 rounded-xl font-black text-sm bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 hover:brightness-105 active:scale-98 text-white shadow-md shadow-emerald-400/40 transition-all flex items-center justify-center gap-1.5 touch-manipulation cursor-pointer';
  }
  chameleonState.modalAction = 'continue';

  if (modal) modal.classList.remove('hidden');
}

function showChameleonFailureModal() {
  playTone(180, 'sawtooth', 0.35, 0.3);

  const modal = document.getElementById('chamResultModal');
  const modalIcon = document.getElementById('chamModalIcon');
  const modalTitle = document.getElementById('chamModalTitle');
  const modalBestPctText = document.getElementById('chamModalBestPctText');
  const modalAvgPctText = document.getElementById('chamModalAvgPctText');
  const modalStreak = document.getElementById('chamModalStreakText');
  const modalScore = document.getElementById('chamModalScoreText');
  const modalBestPctBadge = document.getElementById('chamModalBestPctBadge');
  const userBox = document.getElementById('chamModalUserBox');
  const userVals = document.getElementById('chamModalUserValues');
  const targetBox = document.getElementById('chamModalTargetBox');
  const targetVals = document.getElementById('chamModalTargetValues');
  const targetLabel = document.getElementById('chamModalTargetLabel');
  const primaryBtn = document.getElementById('chamModalPrimaryBtn');
  const primaryBtnText = document.getElementById('chamModalPrimaryBtnText');

  const pct = chameleonState.bestMatch.pct;
  const avgPct = Math.round(chameleonState.neighbors.reduce((sum, n) => sum + n.matchPct, 0) / (chameleonState.neighbors.length || 1));

  if (modalIcon) {
    modalIcon.innerHTML = '🏹';
    modalIcon.className = 'w-16 h-16 mx-auto rounded-3xl bg-rose-100 border border-rose-200 text-3xl flex items-center justify-center mb-2 shadow-inner';
  }
  if (modalTitle) {
    modalTitle.innerText = '위장 실패! 사냥꾼의 눈에 들켰습니다!';
    modalTitle.className = 'text-lg sm:text-xl font-black text-slate-800';
  }
  if (modalBestPctText) {
    modalBestPctText.innerText = `${pct}%`;
    modalBestPctText.className = 'text-rose-600 font-black';
  }
  if (modalAvgPctText) {
    modalAvgPctText.innerText = `${avgPct}%`;
    modalAvgPctText.className = 'text-slate-700 font-black';
  }
  if (modalStreak) modalStreak.innerText = `${chameleonState.streak}회`;
  if (modalScore) modalScore.innerText = `${chameleonState.score}점`;

  if (modalBestPctBadge) {
    modalBestPctBadge.innerText = `최고 싱크로율 ${pct}%`;
    modalBestPctBadge.className = 'px-2 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-700 border border-rose-200';
  }

  if (userBox) {
    userBox.style.backgroundColor = `rgb(${chameleonState.userR}, ${chameleonState.userG}, ${chameleonState.userB})`;
  }
  if (userVals) {
    userVals.innerText = `R:${chameleonState.userR} G:${chameleonState.userG} B:${chameleonState.userB}`;
  }

  if (chameleonState.bestMatch && chameleonState.bestMatch.color) {
    const col = chameleonState.bestMatch.color;
    if (targetBox) targetBox.style.backgroundColor = `rgb(${col.r}, ${col.g}, ${col.b})`;
    if (targetVals) targetVals.innerText = `R:${col.r} G:${col.g} B:${col.b}`;
    if (targetLabel) targetLabel.innerText = '주변 색';
  }

  if (primaryBtnText) primaryBtnText.innerText = '다시 도전하기';
  if (primaryBtn) {
    primaryBtn.className = 'w-full py-3.5 rounded-xl font-black text-sm bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 hover:brightness-105 active:scale-98 text-white shadow-md shadow-emerald-400/30 transition-all flex items-center justify-center gap-1.5 touch-manipulation cursor-pointer';
  }
  chameleonState.modalAction = 'retry';

  if (modal) modal.classList.remove('hidden');
}

function triggerCamouflageWave(userR, userG, userB, onComplete) {
  chameleonState.status = 'wave';
  const chamR = chameleonState.r;
  const chamC = chameleonState.c;
  const camouColor = `rgb(${userR}, ${userG}, ${userB})`;

  // Calculate max Manhattan distance from chameleon
  const maxDist = Math.max(
    chamR + chamC,
    chamR + (9 - chamC),
    (9 - chamR) + chamC,
    (9 - chamR) + (9 - chamC)
  );

  const distBuckets = [];
  for (let d = 0; d <= maxDist; d++) distBuckets[d] = [];

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const d = Math.abs(r - chamR) + Math.abs(c - chamC);
      const cell = document.getElementById(`chamCell_${r}_${c}`);
      if (cell) distBuckets[d].push(cell);
    }
  }

  let currentDist = 0;
  clearChameleonWaveTimers();
  chameleonState.waveInterval = setInterval(() => {
    if (currentDist <= maxDist) {
      const cells = distBuckets[currentDist];
      if (cells) {
        cells.forEach(cell => {
          cell.style.transition = 'background-color 0.22s ease-out, transform 0.15s ease-out';
          cell.style.backgroundColor = camouColor;
          cell.style.border = 'none';
          cell.style.boxShadow = 'none';
          cell.style.transform = 'scale(1.08)';
          const t = setTimeout(() => {
            if (cell) cell.style.transform = 'scale(1)';
          }, 120);
          chameleonState.waveTimeouts.push(t);
        });
      }
      if (currentDist % 2 === 0) {
        playTone(320 + currentDist * 35, 'sine', 0.08, 0.08);
      }
      currentDist++;
    } else {
      clearInterval(chameleonState.waveInterval);
      chameleonState.waveInterval = null;

      // Flash effect when full map is covered
      const flash = document.getElementById('chamFlashOverlay');
      const outer = document.getElementById('chamGridOuter');

      playTone(880, 'triangle', 0.25, 0.18);
      chameleonState.waveTimeouts.push(setTimeout(() => playTone(1174, 'sine', 0.35, 0.2), 80));

      if (flash) flash.style.opacity = '0.9';
      if (outer) outer.style.boxShadow = '0 0 50px rgba(255, 255, 255, 0.95), 0 0 80px rgba(52, 211, 153, 0.8)';

      chameleonState.waveTimeouts.push(setTimeout(() => {
        if (flash) flash.style.opacity = '0';
        if (outer) outer.style.boxShadow = '';
        chameleonState.waveTimeouts.push(setTimeout(() => {
          if (typeof onComplete === 'function') onComplete();
        }, 200));
      }, 260));
    }
  }, 30);
}

function clearChameleonWaveTimers() {
  if (chameleonState.waveInterval) {
    clearInterval(chameleonState.waveInterval);
    chameleonState.waveInterval = null;
  }
  if (Array.isArray(chameleonState.waveTimeouts)) {
    chameleonState.waveTimeouts.forEach(t => clearTimeout(t));
  }
  chameleonState.waveTimeouts = [];
}

function showChameleonAlertToast(msg) {
  const toast = document.getElementById('chamAlertToast');
  if (!toast) return;
  toast.innerText = msg;
  toast.classList.remove('hidden');

  if (chameleonState.toastTimeout) clearTimeout(chameleonState.toastTimeout);
  chameleonState.toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2500);
}

function clearChameleonTimer() {
  clearChameleonWaveTimers();
  if (chameleonState.timerInterval) {
    clearInterval(chameleonState.timerInterval);
    chameleonState.timerInterval = null;
  }
  if (chameleonState.toastTimeout) {
    clearTimeout(chameleonState.toastTimeout);
    chameleonState.toastTimeout = null;
  }
}

function clearTigerGameTimers() {
  if (tigerState.timerInterval) {
    clearInterval(tigerState.timerInterval);
    tigerState.timerInterval = null;
  }
  if (tigerState.moveInterval) {
    clearInterval(tigerState.moveInterval);
    tigerState.moveInterval = null;
  }
  if (tigerState.decoyIntervals && tigerState.decoyIntervals.length > 0) {
    tigerState.decoyIntervals.forEach(interval => clearInterval(interval));
    tigerState.decoyIntervals = [];
  }
  if (tigerState.toastTimeout) {
    clearTimeout(tigerState.toastTimeout);
    tigerState.toastTimeout = null;
  }
}

