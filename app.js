// State Variables
let selectedMode = 'rgb';
let selectedMax = 3;
let currentRoundIndex = 1;
let totalHintsUsed = 0;
let roundStartTime = 0;
let roundActionCount = 0;
let testStartTime = 0;
let roundsData = []; // Array of round results
let currentAssignedAnimal = null;
let lastAssignedAnimal = null;
let sharedAnimalIndex = null;
let isFullBlindMode = false;
let testTargetColors = [];

let targetColor = { c1: 0, c2: 0, c3: 0 };
let userColor = { c1: 0, c2: 0, c3: 0 };

// Sandbox State Variables
let sandboxMode = 'rgb';
let sandboxMax = 3;
let sandboxColor = { c1: 0, c2: 0, c3: 0 };
let sandboxInitialized = false;

// Trivia Viewer State Variables
let triviaViewerIndex = 0;
let triviaViewerInitialized = false;

// --- Screen Navigation & Tabs ---
const allScreenIds = ['screenLobby', 'screenGame', 'screenReport', 'screenSandbox', 'screenTrivia', 'screenMemory', 'screenTiger', 'screenChameleon'];

function showScreen(screenId) {
  const chamModal = document.getElementById('chamResultModal');
  if (chamModal) chamModal.classList.add('hidden');
  const chamGuide = document.getElementById('chamIntroModal');
  if (chamGuide) chamGuide.classList.add('hidden');
  allScreenIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
  const target = document.getElementById(screenId);
  if (target) target.classList.remove('hidden');

  const statsBar = document.getElementById('headerGameStats');
  if (screenId === 'screenGame') {
    statsBar.classList.remove('hidden');
  } else {
    statsBar.classList.add('hidden');
  }
  updateNavTabUI(screenId);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

let isModeDropdownOpen = false;

function toggleModeDropdown(e) {
  if (e) e.stopPropagation();
  isModeDropdownOpen = !isModeDropdownOpen;
  const menu = document.getElementById('modeDropdownMenu');
  const arrow = document.getElementById('modeDropdownArrow');
  if (menu) {
    if (isModeDropdownOpen) {
      menu.classList.remove('hidden');
      if (arrow) arrow.style.transform = 'rotate(180deg)';
    } else {
      menu.classList.add('hidden');
      if (arrow) arrow.style.transform = 'rotate(0deg)';
    }
  }
}

function closeModeDropdown() {
  isModeDropdownOpen = false;
  const menu = document.getElementById('modeDropdownMenu');
  const arrow = document.getElementById('modeDropdownArrow');
  if (menu) menu.classList.add('hidden');
  if (arrow) arrow.style.transform = 'rotate(0deg)';
}

document.addEventListener('click', (e) => {
  const wrapper = document.getElementById('modeDropdownWrapper');
  if (wrapper && !wrapper.contains(e.target)) {
    closeModeDropdown();
  }
});

function selectModeFromDropdown(mode) {
  closeModeDropdown();
  switchNavTab(mode);
}

function updateNavTabUI(screenId) {
  const modeMap = {
    screenLobby: { id: 'test', name: '색감 테스트', icon: '🎯' },
    screenGame: { id: 'test', name: '색감 테스트', icon: '🎯' },
    screenReport: { id: 'test', name: '테스트 결과', icon: '🎯' },
    screenChameleon: { id: 'chameleon', name: '카멜레온', icon: '🦎' },
    screenTiger: { id: 'tiger', name: '사슴과 호랑이', icon: '🦌' },
    screenMemory: { id: 'memory', name: '순간기억', icon: '🧠' },
    screenSandbox: { id: 'sandbox', name: '자유 모드', icon: '🎨' },
    screenTrivia: { id: 'trivia', name: '토막상식', icon: '🐾' }
  };

  const info = modeMap[screenId] || { id: 'test', name: '모드 선택', icon: '🎮' };
  const currentIcon = document.getElementById('currentModeIcon');
  const currentName = document.getElementById('currentModeName');
  if (currentIcon) currentIcon.innerText = info.icon;
  if (currentName) currentName.innerText = info.name;

  // Update active checkmark in dropdown
  ['test', 'chameleon', 'tiger', 'memory', 'sandbox', 'trivia'].forEach(m => {
    const badge = document.getElementById('modeActiveBadge_' + m);
    if (badge) {
      if (m === info.id) {
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }
  });
}

function switchNavTab(tab) {
  playTone(500, 'sine', 0.04);
  if (tab !== 'memory') {
    clearMemoryTimer();
  }
  if (tab !== 'tiger') {
    clearTigerGameTimers();
  }
  if (tab !== 'chameleon') {
    clearChameleonTimer();
  }
  // if (tab !== 'shark') {
  //   clearSharkGameTimers();
  // }
  if (tab === 'test') {
    const gameEl = document.getElementById('screenGame');
    const reportEl = document.getElementById('screenReport');
    if (roundsData.length > 0 && currentRoundIndex <= TOTAL_ROUNDS && gameEl && !gameEl.classList.contains('hidden')) {
      showScreen('screenGame');
    } else if (roundsData.length === TOTAL_ROUNDS && reportEl && !reportEl.classList.contains('hidden')) {
      showScreen('screenReport');
    } else {
      showScreen('screenLobby');
    }
  } else if (tab === 'tiger') {
    initTigerGame();
    showScreen('screenTiger');
  } else if (tab === 'chameleon') {
    showScreen('screenChameleon');
    goToChameleonIntro();
  // } else if (tab === 'shark') {
  //   showScreen('screenShark');
  //   startSharkGame();
  } else if (tab === 'memory') {
    initMemoryMode();
    showScreen('screenMemory');
  } else if (tab === 'sandbox') {
    initSandbox();
    showScreen('screenSandbox');
  } else if (tab === 'trivia') {
    initTriviaViewer();
    showScreen('screenTrivia');
  }
}

// --- Sandbox (Free Color Mixing) Logic ---
function initSandbox() {
  applySandboxChannelThemes();
  renderSandboxSliders();
  updateSandboxDisplay();
  sandboxInitialized = true;
}

function setSandboxMode(mode) {
  sandboxMode = mode;
  playTone(460, 'sine', 0.04);

  const rgbBtn = document.getElementById('sandboxModeBtnRgb');
  const cmyBtn = document.getElementById('sandboxModeBtnCmy');

  if (mode === 'rgb') {
    rgbBtn.className = 'py-2.5 px-3 rounded-xl border-2 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 border-indigo-500 bg-indigo-50 text-indigo-800 shadow-xs touch-manipulation cursor-pointer';
    cmyBtn.className = 'py-2.5 px-3 rounded-xl border-2 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 border-slate-200 bg-white text-slate-600 hover:bg-slate-50 touch-manipulation cursor-pointer';
  } else {
    cmyBtn.className = 'py-2.5 px-3 rounded-xl border-2 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 border-fuchsia-500 bg-fuchsia-50 text-fuchsia-800 shadow-xs touch-manipulation cursor-pointer';
    rgbBtn.className = 'py-2.5 px-3 rounded-xl border-2 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 border-slate-200 bg-white text-slate-600 hover:bg-slate-50 touch-manipulation cursor-pointer';
  }

  applySandboxChannelThemes();
  renderSandboxSliders();
  updateSandboxDisplay();
}

function setSandboxMax(lvl) {
  sandboxMax = lvl;
  playTone(520, 'sine', 0.04);

  // Clamp current values to new max
  sandboxColor.c1 = Math.min(sandboxMax, sandboxColor.c1);
  sandboxColor.c2 = Math.min(sandboxMax, sandboxColor.c2);
  sandboxColor.c3 = Math.min(sandboxMax, sandboxColor.c3);

  // Update diff buttons UI
  [1, 3, 5, 7, 10].forEach(k => {
    const btn = document.getElementById(`sandboxDiff-${k}`);
    if (!btn) return;
    if (k === lvl) {
      btn.className = `py-2.5 px-1 rounded-xl text-center font-bold text-xs border transition-all ${diffConfigs[k].color} shadow-sm touch-manipulation cursor-pointer`;
    } else {
      btn.className = 'py-2.5 px-1 rounded-xl text-center font-bold text-xs border transition-all border-slate-200 bg-white/70 text-slate-600 hover:bg-white touch-manipulation cursor-pointer';
    }
  });
  document.getElementById('sandboxDiffDesc').innerText = diffConfigs[lvl].desc;

  renderSandboxSliders();
  updateSandboxDisplay();
}

function applySandboxChannelThemes() {
  const cfg = modeConfigs[sandboxMode];
  [1, 2, 3].forEach(idx => {
    const ch = cfg[`c${idx}`];
    const label = document.getElementById(`sbCh${idx}Label`);
    if (label) label.className = `font-bold flex items-center gap-1.5 ${ch.colorClass}`;
    const dot = document.getElementById(`sbCh${idx}Dot`);
    if (dot) dot.className = `w-3 h-3 rounded-full ${ch.dot} shadow-xs`;
    const title = document.getElementById(`sbCh${idx}Title`);
    if (title) title.innerText = `${ch.name}`;

    const minusBtn = document.getElementById(`sbCh${idx}Minus`);
    const plusBtn = document.getElementById(`sbCh${idx}Plus`);
    if (minusBtn) minusBtn.className = `w-10 sm:w-11 h-10 sm:h-11 rounded-xl font-bold active:scale-90 transition-all flex items-center justify-center text-xl border ${ch.btnBg} shadow-xs select-none touch-manipulation cursor-pointer`;
    if (plusBtn) plusBtn.className = `w-10 sm:w-11 h-10 sm:h-11 rounded-xl font-bold active:scale-90 transition-all flex items-center justify-center text-xl border ${ch.btnBg} shadow-xs select-none touch-manipulation cursor-pointer`;
  });
}

function renderSandboxSliders() {
  const cfg = modeConfigs[sandboxMode];
  const fontSizeClass = sandboxMax > 5 ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';

  [1, 2, 3].forEach(chNum => {
    const container = document.getElementById(`sbCh${chNum}ChipsContainer`);
    if (!container) return;
    container.innerHTML = '';
    container.setAttribute('aria-valuemin', '0');
    container.setAttribute('aria-valuemax', sandboxMax);
    container.setAttribute('aria-valuenow', sandboxColor[`c${chNum}`]);

    const activeStyles = cfg[`c${chNum}`].chipActive;

    for (let i = 0; i <= sandboxMax; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `sbchip-c${chNum}-${i}`;
      btn.dataset.step = i;
      btn.innerText = i;
      if (sandboxColor[`c${chNum}`] === i) {
        btn.className = `flex-1 h-full rounded-md sm:rounded-lg flex items-center justify-center font-black ${fontSizeClass} transition-all shadow-sm ${activeStyles} scale-[1.02] z-10 touch-manipulation cursor-pointer select-none active:scale-95`;
      } else {
        btn.className = `flex-1 h-full rounded-md sm:rounded-lg flex items-center justify-center font-bold ${fontSizeClass} transition-all text-slate-500 bg-white/80 hover:bg-white hover:text-slate-800 shadow-2xs touch-manipulation cursor-pointer select-none active:scale-95`;
      }
      container.appendChild(btn);
    }

    attachSandboxSliderEvents(container, chNum);
  });
}

function attachSandboxSliderEvents(container, chNum) {
  let isDragging = false;

  function getValFromPointerEvent(e) {
    const targetBtn = e.target.closest('[data-step]');
    if (targetBtn && targetBtn.parentElement === container) {
      return parseInt(targetBtn.dataset.step, 10);
    }
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const x = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(0.9999, x / rect.width));
    const totalCells = sandboxMax + 1;
    return Math.max(0, Math.min(sandboxMax, Math.floor(ratio * totalCells)));
  }

  container.onpointerdown = (e) => {
    isDragging = true;
    try { container.setPointerCapture(e.pointerId); } catch(err) {}
    const val = getValFromPointerEvent(e);
    setSandboxChannel(chNum, val, true);
  };

  container.onpointermove = (e) => {
    if (!isDragging) return;
    const val = getValFromPointerEvent(e);
    if (val !== sandboxColor[`c${chNum}`]) {
      setSandboxChannel(chNum, val, true);
    }
  };

  container.onpointerup = (e) => {
    if (isDragging) {
      isDragging = false;
      try { container.releasePointerCapture(e.pointerId); } catch(err) {}
    }
  };

  container.onpointercancel = (e) => {
    if (isDragging) {
      isDragging = false;
      try { container.releasePointerCapture(e.pointerId); } catch(err) {}
    }
  };

  container.tabIndex = 0;
  container.onkeydown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepSandboxChannel(chNum, 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepSandboxChannel(chNum, -1);
    }
  };
}

function setSandboxChannel(chNum, val, forceSound = false) {
  if (val < 0) val = 0;
  if (val > sandboxMax) val = sandboxMax;
  const prev = sandboxColor[`c${chNum}`];
  sandboxColor[`c${chNum}`] = val;

  if (forceSound || val !== prev) {
    playTone(280 + (val * 35), 'sine', 0.04, 0.04);
  }
  updateSandboxDisplay();
  highlightSandboxChips();
}

function stepSandboxChannel(chNum, delta) {
  setSandboxChannel(chNum, sandboxColor[`c${chNum}`] + delta, true);
}

function highlightSandboxChips() {
  const cfg = modeConfigs[sandboxMode];
  const fontSizeClass = sandboxMax > 5 ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';

  [1, 2, 3].forEach(chNum => {
    const container = document.getElementById(`sbCh${chNum}ChipsContainer`);
    if (container) {
      container.setAttribute('aria-valuenow', sandboxColor[`c${chNum}`]);
    }
    const activeStyles = cfg[`c${chNum}`].chipActive;
    for (let i = 0; i <= sandboxMax; i++) {
      const chip = document.getElementById(`sbchip-c${chNum}-${i}`);
      if (!chip) continue;
      if (sandboxColor[`c${chNum}`] === i) {
        chip.className = `flex-1 h-full rounded-md sm:rounded-lg flex items-center justify-center font-black ${fontSizeClass} transition-all shadow-sm ${activeStyles} scale-[1.02] z-10 touch-manipulation cursor-pointer select-none active:scale-95`;
      } else {
        chip.className = `flex-1 h-full rounded-md sm:rounded-lg flex items-center justify-center font-bold ${fontSizeClass} transition-all text-slate-500 bg-white/80 hover:bg-white hover:text-slate-800 shadow-2xs touch-manipulation cursor-pointer select-none active:scale-95`;
      }
    }
  });
}

function rgbToHex(r, g, b) {
  const toHex = (n) => n.toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function updateSandboxDisplay() {
  const rgb = computeRgb(sandboxColor, sandboxMax, sandboxMode);
  const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
  const rgbStr = formatRgbStr(rgb);

  const box = document.getElementById('sandboxColorBox');
  if (box) box.style.backgroundColor = rgbStr;

  const hexElem = document.getElementById('sandboxHexText');
  if (hexElem) hexElem.innerText = hex;

  const rgbElem = document.getElementById('sandboxRgbText');
  if (rgbElem) rgbElem.innerText = rgbStr;

  const cfg = modeConfigs[sandboxMode];
  const ch1Name = cfg.c1.name[0];
  const ch2Name = cfg.c2.name[0];
  const ch3Name = cfg.c3.name[0];

  const chText = document.getElementById('sandboxChannelsText');
  if (chText) {
    chText.innerText = `${ch1Name}:${sandboxColor.c1}  ${ch2Name}:${sandboxColor.c2}  ${ch3Name}:${sandboxColor.c3} (/${sandboxMax})`;
  }

  const d1 = document.getElementById('sbCh1ValDisplay');
  const d2 = document.getElementById('sbCh2ValDisplay');
  const d3 = document.getElementById('sbCh3ValDisplay');
  if (d1) d1.innerText = `${sandboxColor.c1} / ${sandboxMax}`;
  if (d2) d2.innerText = `${sandboxColor.c2} / ${sandboxMax}`;
  if (d3) d3.innerText = `${sandboxColor.c3} / ${sandboxMax}`;
}

function copySandboxHex() {
  const hex = document.getElementById('sandboxHexText').innerText;
  const btn = document.getElementById('sandboxCopyBtn');
  try {
    navigator.clipboard.writeText(hex).then(() => {
      playTone(700, 'sine', 0.08);
      btn.innerText = '복사됨!';
      setTimeout(() => { btn.innerText = '복사'; }, 1800);
    });
  } catch (e) {
    const temp = document.createElement('textarea');
    temp.value = hex;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    btn.innerText = '복사됨!';
    setTimeout(() => { btn.innerText = '복사'; }, 1800);
  }
}

function randomizeSandboxColor() {
  playTone(580, 'triangle', 0.1);
  sandboxColor = {
    c1: Math.floor(Math.random() * (sandboxMax + 1)),
    c2: Math.floor(Math.random() * (sandboxMax + 1)),
    c3: Math.floor(Math.random() * (sandboxMax + 1))
  };
  updateSandboxDisplay();
  highlightSandboxChips();
}

function resetSandboxColor() {
  playTone(320, 'sine', 0.08);
  sandboxColor = { c1: 0, c2: 0, c3: 0 };
  updateSandboxDisplay();
  highlightSandboxChips();
}

function startTestFromSandbox() {
  selectLobbyMode(sandboxMode);
  selectLobbyDiff(sandboxMax);
  showScreen('screenLobby');
}

// --- Trivia Viewer Logic ---
function initTriviaViewer() {
  renderTriviaDots();
  renderTriviaCard();
  triviaViewerInitialized = true;
}

function renderTriviaDots() {
  const bar = document.getElementById('triviaDotsBar');
  if (!bar) return;
  bar.innerHTML = '';
  animalTriviaList.forEach((_, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `w-2.5 h-2.5 rounded-full transition-all ${idx === triviaViewerIndex ? 'bg-emerald-600 scale-125 ring-2 ring-emerald-300' : 'bg-slate-300 hover:bg-slate-400'}`;
    dot.title = `${idx + 1}번째 상식 보기`;
    dot.onclick = () => jumpTrivia(idx);
    bar.appendChild(dot);
  });
}

function renderTriviaCard() {
  const item = animalTriviaList[triviaViewerIndex];
  if (!item) return;

  const tagElem = document.getElementById('triviaCardTag');
  if (tagElem) tagElem.innerText = item.tag;

  const counterElem = document.getElementById('triviaCardCounter');
  if (counterElem) counterElem.innerText = `${triviaViewerIndex + 1} / ${animalTriviaList.length}`;

  // Extract emoji from tag or use default
  const emojiMatch = item.tag.match(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/u);
  const emojiElem = document.getElementById('triviaCardEmoji');
  if (emojiElem) emojiElem.innerText = emojiMatch ? emojiMatch[0] : '🐾';

  const bodyElem = document.getElementById('triviaCardBody');
  if (bodyElem) bodyElem.innerText = item.fact;

  // Update dots
  const bar = document.getElementById('triviaDotsBar');
  if (bar) {
    const dots = bar.children;
    for (let i = 0; i < dots.length; i++) {
      dots[i].className = `w-2.5 h-2.5 rounded-full transition-all ${i === triviaViewerIndex ? 'bg-emerald-600 scale-125 ring-2 ring-emerald-300' : 'bg-slate-300 hover:bg-slate-400'}`;
    }
  }
}

function nextTrivia() {
  playTone(520, 'sine', 0.04);
  triviaViewerIndex = (triviaViewerIndex + 1) % animalTriviaList.length;
  renderTriviaCard();
}

function prevTrivia() {
  playTone(480, 'sine', 0.04);
  triviaViewerIndex = (triviaViewerIndex - 1 + animalTriviaList.length) % animalTriviaList.length;
  renderTriviaCard();
}

function randomTrivia() {
  playTone(600, 'triangle', 0.08);
  let nextIdx = Math.floor(Math.random() * animalTriviaList.length);
  if (nextIdx === triviaViewerIndex) nextIdx = (nextIdx + 1) % animalTriviaList.length;
  triviaViewerIndex = nextIdx;
  renderTriviaCard();
}

function jumpTrivia(idx) {
  playTone(500, 'sine', 0.04);
  triviaViewerIndex = idx;
  renderTriviaCard();
}

// Keyboard navigation for trivia
window.addEventListener('keydown', (e) => {
  const triviaScreen = document.getElementById('screenTrivia');
  if (triviaScreen && !triviaScreen.classList.contains('hidden')) {
    if (e.key === 'ArrowRight') nextTrivia();
    if (e.key === 'ArrowLeft') prevTrivia();
  }
});

function goToLobby() {
  clearMemoryTimer();
  clearTigerGameTimers();
  clearChameleonTimer();
  sharedAnimalIndex = null;
  document.getElementById('roundResultModal').classList.add('hidden');
  document.getElementById('shareCardModal').classList.add('hidden');
  try {
    const cleanUrl = window.location.origin + window.location.pathname;
    window.history.replaceState(null, '', cleanUrl);
  } catch (e) {}
  const chk = document.getElementById('lobbyFullBlindCheck');
  if (chk) isFullBlindMode = chk.checked;
  showScreen('screenLobby');
}

function toggleLobbyBlindMode() {
  const chk = document.getElementById('lobbyFullBlindCheck');
  isFullBlindMode = chk ? chk.checked : false;
  playTone(isFullBlindMode ? 560 : 440, 'sine', 0.05);
}

// --- Lobby Selections ---
function selectLobbyMode(mode) {
  selectedMode = mode;
  playTone(440, 'sine', 0.05);

  const rgbBtn = document.getElementById('lobbyBtnRgb');
  const cmyBtn = document.getElementById('lobbyBtnCmy');

  if (mode === 'rgb') {
    rgbBtn.className = 'p-4 rounded-xl border-2 text-left transition-all border-indigo-400 bg-indigo-50/70 shadow-sm relative overflow-hidden group';
    cmyBtn.className = 'p-4 rounded-xl border-2 text-left transition-all border-slate-200 bg-white/70 hover:border-slate-300 relative overflow-hidden group';
  } else {
    cmyBtn.className = 'p-4 rounded-xl border-2 text-left transition-all border-fuchsia-400 bg-fuchsia-50/70 shadow-sm relative overflow-hidden group';
    rgbBtn.className = 'p-4 rounded-xl border-2 text-left transition-all border-slate-200 bg-white/70 hover:border-slate-300 relative overflow-hidden group';
  }
}

function selectLobbyDiff(lvl) {
  selectedMax = lvl;
  playTone(520, 'sine', 0.05);

  document.querySelectorAll('.lobby-diff-btn').forEach(btn => {
    btn.className = 'lobby-diff-btn py-3 px-1 rounded-xl text-center font-bold text-xs sm:text-sm border transition-all border-slate-200 bg-white/70 text-slate-600 hover:bg-white shadow-xs';
  });

  const activeBtn = document.getElementById(`lobbyDiff-${lvl}`);
  if (activeBtn) {
    activeBtn.className = `lobby-diff-btn py-3 px-1 rounded-xl text-center font-bold text-xs sm:text-sm border transition-all ${diffConfigs[lvl].color} shadow-sm`;
  }
  document.getElementById('lobbyDiffDetail').innerText = diffConfigs[lvl].desc;
}

// --- Color Math Helpers ---
function computeRgb(vals, maxN, mode) {
  if (mode === 'rgb') {
    return {
      r: Math.round(255 * (vals.c1 / maxN)),
      g: Math.round(255 * (vals.c2 / maxN)),
      b: Math.round(255 * (vals.c3 / maxN))
    };
  } else {
    return {
      r: Math.round(255 * (1 - (vals.c1 / maxN))),
      g: Math.round(255 * (1 - (vals.c2 / maxN))),
      b: Math.round(255 * (1 - (vals.c3 / maxN)))
    };
  }
}

function formatRgbStr(rgb) {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}

// --- Diverse Non-repeating Target Colors Generator ---
function generateDiverseTargetColors(count, maxVal) {
  const totalCombos = Math.pow(maxVal + 1, 3);

  if (totalCombos <= count) {
    // When combinations are small (e.g. selectedMax = 1 has 8 combinations for 10 rounds)
    const allColors = [];
    for (let c1 = 0; c1 <= maxVal; c1++) {
      for (let c2 = 0; c2 <= maxVal; c2++) {
        for (let c3 = 0; c3 <= maxVal; c3++) {
          allColors.push({ c1, c2, c3 });
        }
      }
    }
    // Shuffle
    for (let i = allColors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allColors[i], allColors[j]] = [allColors[j], allColors[i]];
    }
    // Fill up to count with non-consecutive picks
    while (allColors.length < count) {
      const prev = allColors[allColors.length - 1];
      const candidates = allColors.slice(0, totalCombos).filter(c => c.c1 !== prev.c1 || c.c2 !== prev.c2 || c.c3 !== prev.c3);
      allColors.push({ ...candidates[Math.floor(Math.random() * candidates.length)] });
    }
    return allColors.slice(0, count);
  }

  // For maxVal >= 3 (64 ~ 1331 combinations):
  // Generate 10 strictly unique colors with good visual diversity
  const usedKeys = new Set();
  const result = [];

  let attempts = 0;
  while (result.length < count && attempts < 1000) {
    attempts++;
    const c1 = Math.floor(Math.random() * (maxVal + 1));
    const c2 = Math.floor(Math.random() * (maxVal + 1));
    const c3 = Math.floor(Math.random() * (maxVal + 1));
    const key = `${c1},${c2},${c3}`;

    if (usedKeys.has(key)) continue;

    // Visual spacing from immediately preceding color
    if (result.length > 0 && attempts < 300) {
      const prev = result[result.length - 1];
      const diff = Math.abs(c1 - prev.c1) + Math.abs(c2 - prev.c2) + Math.abs(c3 - prev.c3);
      if (diff < 2) continue;
    }

    usedKeys.add(key);
    result.push({ c1, c2, c3 });
  }

  // Fallback if needed
  while (result.length < count) {
    const c1 = Math.floor(Math.random() * (maxVal + 1));
    const c2 = Math.floor(Math.random() * (maxVal + 1));
    const c3 = Math.floor(Math.random() * (maxVal + 1));
    result.push({ c1, c2, c3 });
  }

  return result;
}

// --- Start Test ---
function startGameTest() {
  const chk = document.getElementById('lobbyFullBlindCheck');
  isFullBlindMode = chk ? chk.checked : false;

  playTone(600, 'triangle', 0.15, 0.15);
  currentRoundIndex = 1;
  totalHintsUsed = 0;
  roundsData = [];
  testStartTime = Date.now();

  // Pre-generate 10 diverse non-repeating target colors
  testTargetColors = generateDiverseTargetColors(TOTAL_ROUNDS, selectedMax);

  // Shuffle trivia pool so 10 rounds get fresh trivia facts
  unusedTriviaPool = [...animalTriviaList].sort(() => Math.random() - 0.5);

  // Setup UI Badges
  const modeCfg = modeConfigs[selectedMode];
  document.getElementById('gameModeBadge').innerText = modeCfg.badge;
  document.getElementById('gameDiffBadge').innerText = `${diffConfigs[selectedMax].name} (0~${selectedMax})`;
  document.getElementById('headerSubtitle').innerText = modeCfg.headerSub;

  const gameBlindBadge = document.getElementById('gameBlindBadge');
  if (gameBlindBadge) {
    if (isFullBlindMode) {
      gameBlindBadge.classList.remove('hidden');
      gameBlindBadge.innerText = '🕶️ 완전 블라인드';
    } else {
      gameBlindBadge.classList.add('hidden');
    }
  }

  applyChannelThemes();
  renderControlChips();
  showScreen('screenGame');
  setupRound(currentRoundIndex);
}

// Apply color palettes to channel buttons & labels
function applyChannelThemes() {
  const cfg = modeConfigs[selectedMode];

  [1, 2, 3].forEach(idx => {
    const ch = cfg[`c${idx}`];
    const label = document.getElementById(`ch${idx}Label`);
    label.className = `font-bold flex items-center gap-1.5 ${ch.colorClass}`;
    document.getElementById(`ch${idx}Dot`).className = `w-3 h-3 rounded-full ${ch.dot} shadow-xs`;
    document.getElementById(`ch${idx}Title`).innerText = `${ch.name}`;

    const minusBtn = document.getElementById(`ch${idx}Minus`);
    const plusBtn = document.getElementById(`ch${idx}Plus`);
    minusBtn.className = `w-10 sm:w-11 h-10 sm:h-11 rounded-xl font-bold active:scale-90 transition-all flex items-center justify-center text-xl border ${ch.btnBg} shadow-xs select-none touch-manipulation cursor-pointer`;
    plusBtn.className = `w-10 sm:w-11 h-10 sm:h-11 rounded-xl font-bold active:scale-90 transition-all flex items-center justify-center text-xl border ${ch.btnBg} shadow-xs select-none touch-manipulation cursor-pointer`;
  });
}

// Render stepped slider bar with discrete interactive cells filling the width
function renderControlChips() {
  const cfg = modeConfigs[selectedMode];
  const fontSizeClass = selectedMax > 5 ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';

  [1, 2, 3].forEach(chNum => {
    const container = document.getElementById(`ch${chNum}ChipsContainer`);
    if (!container) return;
    container.innerHTML = '';
    container.setAttribute('aria-valuemin', '0');
    container.setAttribute('aria-valuemax', selectedMax);
    container.setAttribute('aria-valuenow', userColor[`c${chNum}`]);

    const activeStyles = cfg[`c${chNum}`].chipActive;

    for (let i = 0; i <= selectedMax; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `chip-c${chNum}-${i}`;
      btn.dataset.step = i;
      btn.innerText = i;
      if (userColor[`c${chNum}`] === i) {
        btn.className = `flex-1 h-full rounded-md sm:rounded-lg flex items-center justify-center font-black ${fontSizeClass} transition-all shadow-sm ${activeStyles} scale-[1.02] z-10 touch-manipulation cursor-pointer select-none active:scale-95`;
      } else {
        btn.className = `flex-1 h-full rounded-md sm:rounded-lg flex items-center justify-center font-bold ${fontSizeClass} transition-all text-slate-500 bg-white/80 hover:bg-white hover:text-slate-800 shadow-2xs touch-manipulation cursor-pointer select-none active:scale-95`;
      }
      container.appendChild(btn);
    }

    attachSteppedSliderEvents(container, chNum);
  });
}

function attachSteppedSliderEvents(container, chNum) {
  let isDragging = false;
  let dragStartVal = userColor[`c${chNum}`];

  function getValFromPointerEvent(e) {
    // 1. Direct hit on button inside track
    const targetBtn = e.target.closest('[data-step]');
    if (targetBtn && targetBtn.parentElement === container) {
      return parseInt(targetBtn.dataset.step, 10);
    }
    // 2. Uniform equal-width mathematical division across track
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const x = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(0.9999, x / rect.width));
    const totalCells = selectedMax + 1;
    return Math.max(0, Math.min(selectedMax, Math.floor(ratio * totalCells)));
  }

  container.onpointerdown = (e) => {
    isDragging = true;
    dragStartVal = userColor[`c${chNum}`];
    try { container.setPointerCapture(e.pointerId); } catch(err) {}
    const val = getValFromPointerEvent(e);
    setChannelValue(chNum, val, true);
  };

  container.onpointermove = (e) => {
    if (!isDragging) return;
    const val = getValFromPointerEvent(e);
    if (val !== userColor[`c${chNum}`]) {
      setChannelValue(chNum, val, true);
    }
  };

  container.onpointerup = (e) => {
    if (isDragging) {
      isDragging = false;
      try { container.releasePointerCapture(e.pointerId); } catch(err) {}
      if (userColor[`c${chNum}`] !== dragStartVal) {
        roundActionCount++;
      }
    }
  };

  container.onpointercancel = (e) => {
    if (isDragging) {
      isDragging = false;
      try { container.releasePointerCapture(e.pointerId); } catch(err) {}
      if (userColor[`c${chNum}`] !== dragStartVal) {
        roundActionCount++;
      }
    }
  };

  // Keyboard arrow navigation support
  container.tabIndex = 0;
  container.onkeydown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepChannel(chNum, 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepChannel(chNum, -1);
    }
  };
}

// Setup Round
function setupRound(roundIdx) {
  roundStartTime = Date.now();
  roundActionCount = 0;
  dismissHintToast();

  const isBlindRound = isFullBlindMode || (roundIdx >= TOTAL_ROUNDS);

  // Pick pre-generated non-repeating diverse target color
  if (testTargetColors && testTargetColors[roundIdx - 1]) {
    targetColor = { ...testTargetColors[roundIdx - 1] };
  } else {
    targetColor = {
      c1: Math.floor(Math.random() * (selectedMax + 1)),
      c2: Math.floor(Math.random() * (selectedMax + 1)),
      c3: Math.floor(Math.random() * (selectedMax + 1))
    };
  }

  // Reset user values to 0
  userColor = { c1: 0, c2: 0, c3: 0 };

  // Update Round Indicator
  document.getElementById('roundIndicator').innerText = `${roundIdx} / ${TOTAL_ROUNDS}`;
  document.getElementById('roundHintsCount').innerText = `${totalHintsUsed}회`;

  // Update Swatches
  const targetRgb = computeRgb(targetColor, selectedMax, selectedMode);
  document.getElementById('targetColorBox').style.backgroundColor = formatRgbStr(targetRgb);

  // Handle Blind Mode UI for this round
  const blindMask = document.getElementById('blindMask');
  const blindRoundAlert = document.getElementById('blindRoundAlert');
  const gameBlindBadge = document.getElementById('gameBlindBadge');

  if (isBlindRound) {
    blindMask.classList.remove('hidden');
    if (gameBlindBadge) {
      gameBlindBadge.classList.remove('hidden');
      gameBlindBadge.innerText = isFullBlindMode ? '🕶️ 완전 블라인드' : '🕶️ 블라인드 라운드';
    }

    // Show Alert Banner
    if (roundIdx === TOTAL_ROUNDS && !isFullBlindMode) {
      if (blindRoundAlert) {
        blindRoundAlert.classList.remove('hidden');
        blindRoundAlert.innerHTML = `
          <div class="flex items-center gap-2">
            <span class="text-xl">🕶️</span>
            <div>
              <span class="font-extrabold text-rose-700 block">마지막 10번 [블라인드 문제] 발동!</span>
              <span class="text-[11px] text-rose-600">미리보기가 가려집니다. 머릿속 색채 감각과 배합 공식만으로 맞춰보세요!</span>
            </div>
          </div>
        `;
        playTone(480, 'sawtooth', 0.2);
      }
    } else if (isFullBlindMode && roundIdx === 1) {
      if (blindRoundAlert) {
        blindRoundAlert.classList.remove('hidden');
        blindRoundAlert.innerHTML = `
          <div class="flex items-center gap-2">
            <span class="text-xl">🕶️</span>
            <div>
              <span class="font-extrabold text-rose-700 block">완전 블라인드 모드 진행 중!</span>
              <span class="text-[11px] text-rose-600">10문제 전체 미리보기 없이 순수 색채 감각으로만 조색합니다.</span>
            </div>
          </div>
        `;
      }
    }
  } else {
    blindMask.classList.add('hidden');
    if (blindRoundAlert) blindRoundAlert.classList.add('hidden');
    if (gameBlindBadge) {
      gameBlindBadge.classList.add('hidden');
    }
  }

  updateUserColorDisplay();
  highlightActiveChips();
}

function setChannelValue(chNum, val, forceSound = false) {
  if (val < 0) val = 0;
  if (val > selectedMax) val = selectedMax;
  const prevVal = userColor[`c${chNum}`];
  userColor[`c${chNum}`] = val;

  if (forceSound || val !== prevVal) {
    playTone(280 + (val * 35), 'sine', 0.04, 0.04);
  }
  updateUserColorDisplay();
  highlightActiveChips();
}

function stepChannel(chNum, delta) {
  const prev = userColor[`c${chNum}`];
  setChannelValue(chNum, prev + delta, true);
  if (userColor[`c${chNum}`] !== prev) {
    roundActionCount++;
  }
}

function highlightActiveChips() {
  const cfg = modeConfigs[selectedMode];
  const fontSizeClass = selectedMax > 5 ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';

  [1, 2, 3].forEach(chNum => {
    const container = document.getElementById(`ch${chNum}ChipsContainer`);
    if (container) {
      container.setAttribute('aria-valuenow', userColor[`c${chNum}`]);
    }
    const activeStyles = cfg[`c${chNum}`].chipActive;
    for (let i = 0; i <= selectedMax; i++) {
      const chip = document.getElementById(`chip-c${chNum}-${i}`);
      if (!chip) continue;
      if (userColor[`c${chNum}`] === i) {
        chip.className = `flex-1 h-full rounded-md sm:rounded-lg flex items-center justify-center font-black ${fontSizeClass} transition-all shadow-sm ${activeStyles} scale-[1.02] z-10 touch-manipulation cursor-pointer select-none active:scale-95`;
      } else {
        chip.className = `flex-1 h-full rounded-md sm:rounded-lg flex items-center justify-center font-bold ${fontSizeClass} transition-all text-slate-500 bg-white/80 hover:bg-white hover:text-slate-800 shadow-2xs touch-manipulation cursor-pointer select-none active:scale-95`;
      }
    }
  });
}

function updateUserColorDisplay() {
  document.getElementById('ch1ValueDisplay').innerText = `${userColor.c1} / ${selectedMax}`;
  document.getElementById('ch2ValueDisplay').innerText = `${userColor.c2} / ${selectedMax}`;
  document.getElementById('ch3ValueDisplay').innerText = `${userColor.c3} / ${selectedMax}`;

  const userRgb = computeRgb(userColor, selectedMax, selectedMode);
  document.getElementById('currentColorBox').style.backgroundColor = formatRgbStr(userRgb);
}

// --- Dynamic Hint System ---
function requestHint() {
  const cfg = modeConfigs[selectedMode];
  const diffs = [
    { ch: 1, name: `${cfg.c1.name}`, diff: userColor.c1 - targetColor.c1 },
    { ch: 2, name: `${cfg.c2.name}`, diff: userColor.c2 - targetColor.c2 },
    { ch: 3, name: `${cfg.c3.name}`, diff: userColor.c3 - targetColor.c3 }
  ];

  // Filter only erroneous channels
  const wrongChannels = diffs.filter(d => d.diff !== 0);

  const toast = document.getElementById('hintToast');
  const textElem = document.getElementById('hintToastText');

  if (wrongChannels.length === 0) {
    playTone(650, 'triangle', 0.1, 0.1);
    textElem.innerHTML = '<strong>목표 색상과 일치합니다!</strong>';
  } else {
    totalHintsUsed += 1;
    document.getElementById('roundHintsCount').innerText = `${totalHintsUsed}회`;
    playTone(650, 'triangle', 0.1, 0.1);
    const pick = wrongChannels[Math.floor(Math.random() * wrongChannels.length)];
    const isLight = selectedMode === 'rgb';
    const noun = isLight ? '빛' : '물감';
    const absDiff = Math.abs(pick.diff);

    if (pick.diff > 0) {
      if (absDiff <= 2) {
        textElem.innerHTML = `[<strong>${pick.name}</strong>] ${noun}이 <strong>조금 많아요</strong>! 살짝 줄여보세요.`;
      } else {
        textElem.innerHTML = `[<strong>${pick.name}</strong>] ${noun}이 <strong>너무 많아요</strong>! 과감히 줄여보세요.`;
      }
    } else {
      if (absDiff <= 2) {
        textElem.innerHTML = `[<strong>${pick.name}</strong>] ${noun}이 <strong>조금 적어요</strong>! 살짝 올려보세요.`;
      } else {
        textElem.innerHTML = `[<strong>${pick.name}</strong>] ${noun}이 <strong>너무 적어요</strong>! 과감히 올려보세요.`;
      }
    }
  }

  toast.classList.remove('hidden');
}

function dismissHintToast() {
  document.getElementById('hintToast').classList.add('hidden');
}

// --- Submit Round & Popup ---
function submitRound() {
  const targetRgb = computeRgb(targetColor, selectedMax, selectedMode);
  const userRgb = computeRgb(userColor, selectedMax, selectedMode);

  // Euclidean distance in RGB color space
  const dist = Math.sqrt(
    Math.pow(targetRgb.r - userRgb.r, 2) +
    Math.pow(targetRgb.g - userRgb.g, 2) +
    Math.pow(targetRgb.b - userRgb.b, 2)
  );
  const accuracy = Math.max(0, Math.round(100 * (1 - (dist / 441.6729))));
  const isPerfect = (userColor.c1 === targetColor.c1 && userColor.c2 === targetColor.c2 && userColor.c3 === targetColor.c3);
  const isBlindRound = isFullBlindMode || (currentRoundIndex >= TOTAL_ROUNDS);

  // Save round data
  roundsData.push({
    round: currentRoundIndex,
    accuracy: accuracy,
    isPerfect: isPerfect,
    isBlind: isBlindRound,
    target: { ...targetColor },
    user: { ...userColor },
    targetRgb,
    userRgb,
    actions: roundActionCount
  });

  // Show Popup Modal
  const modal = document.getElementById('roundResultModal');
  const scoreBadge = document.getElementById('modalScoreBadge');
  const subtext = document.getElementById('modalSubtext');
  const diffDetails = document.getElementById('modalDiffBreakdown');
  const blindIndicator = document.getElementById('modalBlindIndicator');
  if (blindIndicator) {
    if (isBlindRound) {
      blindIndicator.classList.remove('hidden');
    } else {
      blindIndicator.classList.add('hidden');
    }
  }
  const cfg = modeConfigs[selectedMode];

  document.getElementById('modalTargetBox').style.backgroundColor = formatRgbStr(targetRgb);
  document.getElementById('modalUserBox').style.backgroundColor = formatRgbStr(userRgb);

  const labels = [cfg.c1.name[0], cfg.c2.name[0], cfg.c3.name[0]];
  document.getElementById('modalTargetValues').innerText = 
    `${labels[0]}:${targetColor.c1}  ${labels[1]}:${targetColor.c2}  ${labels[2]}:${targetColor.c3}`;
  document.getElementById('modalUserValues').innerText = 
    `${labels[0]}:${userColor.c1}  ${labels[1]}:${userColor.c2}  ${labels[2]}:${userColor.c3}`;

  const d1 = userColor.c1 - targetColor.c1;
  const d2 = userColor.c2 - targetColor.c2;
  const d3 = userColor.c3 - targetColor.c3;
  const fmt = (d) => (d === 0 ? '일치' : (d > 0 ? `+${d}` : `${d}`));

  diffDetails.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <div>
        <span class="text-slate-500 font-semibold">오차 분석:</span>
        <span class="font-mono text-slate-800 font-bold ml-1">${labels[0]}(${fmt(d1)}), ${labels[1]}(${fmt(d2)}), ${labels[2]}(${fmt(d3)})</span>
      </div>
      <div class="shrink-0 px-2.5 py-0.5 rounded-lg bg-white border border-slate-200/90 text-slate-700 font-bold text-[11px] flex items-center gap-1 shadow-2xs">
        <span>👆</span>
        <span>조작 <strong>${roundActionCount}</strong>회</span>
      </div>
    </div>
  `;

  // Pick a non-repeating Animal Color Trivia for this round
  if (unusedTriviaPool.length === 0) {
    unusedTriviaPool = [...animalTriviaList].sort(() => Math.random() - 0.5);
  }
  const roundTrivia = unusedTriviaPool.pop();
  document.getElementById('triviaAnimalTag').innerText = roundTrivia.tag;
  document.getElementById('triviaFactText').innerText = roundTrivia.fact;

  if (isPerfect) {
    scoreBadge.className = 'text-3xl sm:text-4xl font-black mb-3 text-emerald-600';
    scoreBadge.innerText = '🎉 100% 퍼펙트!';
    subtext.innerText = '';
    subtext.classList.add('hidden');
    playSuccessChord();
  } else {
    scoreBadge.className = `text-3xl sm:text-4xl font-black mb-1 ${accuracy >= 85 ? 'text-amber-600' : 'text-rose-600'}`;
    scoreBadge.innerText = `${accuracy}% 일치`;
    subtext.classList.remove('hidden');
    subtext.innerText = accuracy >= 85 ? '아주 근접했습니다! 훌륭한 색감각입니다.' : '조금 아쉽네요! 다음 문제에서 만회해 보세요.';
    playTone(280, 'sawtooth', 0.1);
  }

  // Next Button Label in Popup
  const nextBtnText = document.getElementById('modalNextBtnText');
  if (currentRoundIndex < TOTAL_ROUNDS) {
    nextBtnText.innerText = `다음 문제로 이동 (${currentRoundIndex + 1}/${TOTAL_ROUNDS})`;
  } else {
    nextBtnText.innerText = '최종 결과 분석 보기 ➔';
  }

  modal.classList.remove('hidden');
}

// Modal Action: advance next round or view report
function advanceNextRound() {
  document.getElementById('roundResultModal').classList.add('hidden');

  if (currentRoundIndex < TOTAL_ROUNDS) {
    currentRoundIndex += 1;
    setupRound(currentRoundIndex);
  } else {
    showFinalReport(false);
  }
}

// --- Animal Color Vision Persona Tiers (15 Animals across 5 Tiers) ---
const ANIMAL_TIERS = [
  {
    tierLevel: 1,
    tierName: "초월적 색각자",
    tierBadge: "👑 1티어 · 상위 2%",
    themeGrad: "from-amber-500 via-rose-500 to-indigo-600",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
    animals: [
      {
        name: "갯가재",
        emoji: "🦐",
        title: "경이로운 분해능의 갯가재",
        subtitle: "색수용체 16개로 원편광·자외선까지 분해하는 바다의 신",
        cardDesc: "인간보다 5배 많은 16개의 색각 수용체를 지닌 바다의 초월적 시각 지배자! 미세한 1스텝 오차까지 꿰뚫어 보는 절대색감입니다.",
        desc: "인간(3개)보다 무려 5배 이상 많은 16개의 색각 수용체로 바닷속을 지배하는 초월적 시각의 신입니다.\n가시광선은 물론 자외선과 전자기파의 비틀림(원편광)까지 분해해 감지하는 우주급 시각 해상도를 자랑합니다.\n당신의 눈은 미세한 1스텝의 채도와 명도 오차까지 픽셀 단위로 정확히 꿰뚫어 보았습니다.\n인간의 한계를 아득히 넘어선 절대색감으로, 당장 초정밀 디스플레이 검수나 조색 장인에 비견되는 눈입니다!"
      },
      {
        name: "금붕어",
        emoji: "🐠",
        title: "4색각 시각 천재 금붕어",
        subtitle: "4색각으로 적외선 영역까지 엿보는 어류계의 시각 천재",
        cardDesc: "RGB에 더해 자외선·적외선까지 4개 수용체로 빛의 파장을 감지하는 어류계 시각 천재! 스펙트럼 자체를 지배하는 색채 마스터입니다.",
        desc: "빨강·초록·파랑(RGB)에 더해 자외선까지 4개 원추세포로 빛의 파장을 감지하는 어류계의 시각 천재입니다.\n탁한 물속에서도 보이지 않는 적외선 파장과 자외선 굴절광을 명확히 분별해 먹이를 낚아챕니다.\n당신은 어떤 복잡한 3원색 혼합 조건에서도 베이스 컬러의 비율을 직관적으로 분해하고 완벽히 재현했습니다.\n인간계 평균을 가볍게 뛰어넘어 빛과 물감의 스펙트럼 자체를 지배하는 비범한 절대색각의 소유자입니다!"
      },
      {
        name: "푸른어치",
        emoji: "🪶",
        title: "자외선 깃털을 읽는 푸른어치",
        subtitle: "깃털의 미세한 자외선 반사광까지 꿰뚫어 보는 조류계의 눈",
        cardDesc: "나뭇잎 사이로 부서지는 미세한 자외선 스펙트럼과 깃털의 나노 반사광을 판별하는 조류계의 눈! 완벽한 시각 조화를 포착합니다.",
        desc: "나뭇잎 사이로 부서지는 미세한 자외선 스펙트럼과 깃털의 나노 반사광을 판별하는 조류계의 절대 시각입니다.\n인간의 눈에는 단순한 푸른색으로 보이는 깃털에서도 수만 가지 미묘한 파장 차이를 즉각 분석해냅니다.\n당신은 단 한 치의 오차도 허용하지 않는 매서운 눈으로 고난도 배색 문제를 완벽하게 짚어냈습니다.\n색채 예술과 디자인의 최정점에서 직관과 본능만으로 완벽한 조화를 창조해낼 수 있는 시각 재능입니다!"
      }
    ]
  },
  {
    tierLevel: 2,
    tierName: "초정밀 색각자",
    tierBadge: "🦋 2티어 · 상위 2~10%",
    themeGrad: "from-purple-600 via-indigo-600 to-blue-600",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-300",
    animals: [
      {
        name: "제비나비",
        emoji: "🦋",
        title: "꿀샘의 비밀을 읽는 제비나비",
        subtitle: "5~6개 색수용체로 꿀샘의 자외선 문양을 식별",
        cardDesc: "5~6종의 색각 수용체로 꽃잎 속 자외선 문양을 식별하는 정밀 감별사! 전문가급의 뛰어난 삼원색 분해 감각을 증명했습니다.",
        desc: "인간보다 많은 5~6종의 색각 수용체를 통해 꽃잎 깊숙이 숨겨진 꿀샘의 자외선 활주로를 식별합니다.\n바람에 흩날리는 야외 환경에서도 목표 색상의 순도와 미세한 채도 변화를 흐트러짐 없이 포착합니다.\n당신은 복합적인 삼원색 혼합 조건에서도 오차 없이 목표색의 핵심 성분을 척척 분리해냈습니다.\n전문 그래픽 디자이너나 컬러리스트로서 최상위권의 정밀한 색채 판별력을 가졌음을 입증했습니다!"
      },
      {
        name: "비둘기",
        emoji: "🕊️",
        title: "스펙트럼의 비행 안내자 비둘기",
        subtitle: "지자기와 미세한 파장의 스펙트럼을 읽는 비행 안내자",
        cardDesc: "5종류 원추세포와 특수 유적 필터로 수백만 가지 파장을 구별하는 항법사! 미세한 톤 앤 매너 조율에 최적화된 눈입니다.",
        desc: "5종류의 원추세포와 특수한 유적(oil droplet) 필터로 수백만 가지 파장의 미세 스펙트럼을 구별합니다.\n수천 킬로미터 떨어진 귀소길에서도 하늘과 대지의 미묘한 색채 변화를 나침반 삼아 흔들림 없이 날아갑니다.\n당신은 색의 농도와 비율 차이를 매우 빠른 직관과 높은 정확도로 거침없이 파악했습니다.\n정교한 톤 앤 매너 조율과 브랜드 컬러 감수에서 탁월한 역량을 발휘할 수 있는 우수한 눈입니다!"
      },
      {
        name: "카멜레온",
        emoji: "🦎",
        title: "360도 입체 색채 추적자 카멜레온",
        subtitle: "양 눈 독립 360도 회전 시야와 정밀 입체 색채 추적",
        cardDesc: "양 눈 360도 독립 회전과 나노결정 격자로 주변 색을 동기화하는 대가! 색의 입체적 대비와 배색 조화를 남다르게 읽어냅니다.",
        desc: "양쪽 눈을 독립적으로 360도 회전시키며 주변 환경의 색과 빛을 실시간으로 스캔하고 동기화합니다.\n피부 속 나노결정 격자를 조절해 주변 색을 즉각 시뮬레이션할 정도로 색채 인지에 극도로 민감합니다.\n당신은 슬라이더를 조작하며 목표 색상에 극도로 근접한 비율을 기민하고 섬세하게 찾아냈습니다.\n색의 상대적 대비와 배색 조화를 남들보다 훨씬 입체적이고 다각도로 인지하는 능력자입니다!"
      }
    ]
  },
  {
    tierLevel: 3,
    tierName: "영장류 우등생",
    tierBadge: "🐒 3티어 · 상위 10~40%",
    themeGrad: "from-emerald-600 via-teal-600 to-cyan-600",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
    animals: [
      {
        name: "침팬지",
        emoji: "🐒",
        title: "잘 익은 열매를 찾는 침팬지",
        subtitle: "3원색(RGB)으로 숲속의 잘 익은 과일을 귀신같이 탐색",
        cardDesc: "완전 3색각(RGB)으로 울창한 정글 속 붉은 과일을 정확히 찾는 우등생! 일상과 디자인 감각의 훌륭한 균형을 갖추었습니다.",
        desc: "인간과 동일한 완전 3색각(RGB) 시각을 진화시켜 울창한 초록 숲에서도 붉게 익은 과일을 귀신같이 찾아냅니다.\n생존과 직결된 자연의 색채 질서를 온몸으로 이해하고 능숙하게 활용하는 자연계의 우등생입니다.\n당신은 빛과 물감의 기본 삼원색 메커니즘을 훌륭하게 이해하고 안정적인 고득점을 기록했습니다.\n일상생활과 패션 스타일링, 시각 디자인에서 뛰어난 색 감각과 센스를 뽐낼 수 있는 균형 잡힌 눈입니다!"
      },
      {
        name: "투라코",
        emoji: "🦜",
        title: "고유 색소를 빚는 투라코",
        subtitle: "깃털 자체에 유일무이한 고유 녹색/적색 색소를 합성",
        cardDesc: "순수 붉은색과 초록색 고유 색소를 직접 합성하는 숲의 예술가! 색의 혼합비와 원리를 직관적으로 이해하고 있습니다.",
        desc: "자연계에서 유일하게 구리 기반의 순수 붉은색(투라신)과 초록색(투라코베르딘) 색소를 깃털에 합성합니다.\n빛의 간섭이 아닌 진짜 물리적 색소를 다루는 만큼 색의 믹싱과 농도에 탁월한 본능을 타고났습니다.\n당신은 가산혼합과 감산혼합의 혼합비를 정확히 이해하고 차분하게 색을 완성해갔습니다.\n조색 훈련과 경험을 조금만 더 쌓는다면 상위 초정밀 색각자로 껑충 도약할 잠재력이 풍부합니다!"
      },
      {
        name: "꿀벌",
        emoji: "🐝",
        title: "꽃의 비밀 유도선을 쫓는 꿀벌",
        subtitle: "3색각(자외선-청-녹)으로 꽃들의 비밀 유도선을 추적",
        cardDesc: "자외선·파랑·초록의 3색각으로 꽃잎의 비밀 활주로를 추적하는 비행사! 색상의 전체 톤과 배합 뉘앙스를 실용적으로 읽어냅니다.",
        desc: "빨간색 대신 자외선·파랑·초록의 3색각을 통해 인간이 보지 못하는 꽃잎 위의 비밀 활주로를 봅니다.\n빠른 비행 속에서도 자신이 찾고자 하는 꽃의 시각적 패턴과 색상 비율을 정확히 선별합니다.\n당신은 전체적인 색상의 톤과 뉘앙스를 재빠르게 캐치해 문제들을 훌륭하게 풀어냈습니다.\n색채의 명암과 기본 톤 배합에서 매우 실용적이고 안정적인 안목을 지니고 있습니다!"
      }
    ]
  },
  {
    tierLevel: 4,
    tierName: "야간/동체시력 특화",
    tierBadge: "🐅 4티어 · 상위 40~75%",
    themeGrad: "from-amber-600 via-orange-600 to-red-600",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    animals: [
      {
        name: "호랑이",
        emoji: "🐅",
        title: "밀림의 위장 마스터 호랑이",
        subtitle: "적록색각 이상이지만 주황 털로 초식동물 시야를 완벽 교란",
        cardDesc: "적록색각 이상이지만 주황 털로 초식동물 시야를 완벽 교란하는 맹수! 색의 디테일보다 실루엣과 분위기를 캐치하는 눈입니다.",
        desc: "녹색과 붉은색을 뚜렷이 구별하지 못하는 2색각 시야지만, 이를 역이용해 초식동물의 눈을 완벽히 속입니다.\n초식동물 눈에는 주황색 호랑이가 풀숲과 똑같은 녹색 실루엣으로 보여 완벽한 위장 기습이 가능합니다.\n당신은 미세한 색조 뉘앙스 분별에선 약간 헷갈렸지만, 명도와 전체적 실루엣 파악에 강점을 보였습니다.\n색의 디테일보다 전체적인 분위기와 형태, 움직임을 캐치하는 직관력이 더욱 돋보이는 눈입니다!"
      },
      {
        name: "시베리안 허스키",
        emoji: "🐺",
        title: "눈보라를 뚫는 시베리안 허스키",
        subtitle: "빨강은 못 봐도 어둠 속 명암비와 눈보라 속 동체시력 최강",
        cardDesc: "어둠 속 명암비와 눈보라 속 동체시력 최강의 설원 러너! 색채의 미세 조정보다 윤곽과 명암비 직관이 강점입니다.",
        desc: "파랑과 노랑 중심의 2색각 시야라 붉은색 계열은 구별하기 어렵지만, 막대세포가 발달해 어둠에 매우 강합니다.\n눈보라가 몰아치는 극지방에서도 1초에 수십 번 흔들리는 지형의 명암 굴곡을 정확히 읽어냅니다.\n당신은 특정 색상 조합이나 미세한 틴트 차이에서 살짝 고전했으나 전체 흐름을 놓치지 않았습니다.\n색채의 미세 조정보다는 실루엣과 대비, 빠른 직관으로 사물을 파악하는 스타일입니다!"
      },
      {
        name: "치타",
        emoji: "🐆",
        title: "고속 셔터의 눈 치타",
        subtitle: "색채 감각 대신 초당 수십 번의 궤적을 쫓는 고속 셔터의 눈",
        cardDesc: "초원을 질주하며 초당 수십 번의 궤적을 낚아채는 고속 셔터의 눈! 뚜렷한 대비와 형태를 즉각적으로 낚아챕니다.",
        desc: "아프리카 초원을 시속 100km로 질주하며 미세한 색감 대신 타겟의 고속 궤적을 망막에 맺히게 합니다.\n색의 화려함보다는 타겟의 윤곽선과 상대적인 밝기 변화를 누구보다 기민하게 낚아챕니다.\n당신은 색의 섬세한 스펙트럼보다는 명확하고 대비가 뚜렷한 색상에 반응하는 편입니다.\n슬라이더를 조금 더 천천히 비교하며 관찰하면 다음 테스트에서 훨씬 높은 점수를 얻을 수 있습니다!"
      }
    ]
  },
  {
    tierLevel: 5,
    tierName: "형태·명암 몰빵형",
    tierBadge: "🦈 5티어 · 하위 25%",
    themeGrad: "from-slate-700 via-cyan-800 to-slate-900",
    badgeClass: "bg-slate-100 text-slate-800 border-slate-300",
    animals: [
      {
        name: "백상아리",
        emoji: "🦈",
        title: "심해의 지배자 백상아리",
        subtitle: "색수용체가 1종류뿐인 흑백 시각이지만 바다의 절대 포식자",
        cardDesc: "원추세포 1종류로 세상을 흑백 명암과 실루엣으로만 보는 포식자! 색보단 명도와 윤곽 파악에 스탯이 몰려 있습니다.",
        desc: "원추세포가 1종류뿐이라 세상을 오직 흑백 명암과 실루엣으로만 바라보는 바다의 사냥꾼입니다.\n푸른 바다 아래서 알록달록한 색채는 사치일 뿐, 수면 위 먹잇감의 그림자 명암비 하나로 사냥합니다.\n당신의 눈은 알록달록한 색상 채도 차이보다는 명도와 형태 판별에 특화되어 있을 수 있습니다.\n빛의 가산혼합(RGB)과 물감의 감산혼합(CMY) 원리를 조금만 이해하고 재도전하면 극적인 반전이 가능합니다!"
      },
      {
        name: "올빼미",
        emoji: "🦉",
        title: "달빛 사냥꾼 올빼미",
        subtitle: "색은 포기하고 막대세포(명암)에 올인해 달빛 한 줄기로 사냥",
        cardDesc: "막대세포에 모든 스탯을 몰빵해 달빛 한 줄기로 사냥하는 밤의 제왕! 색 감각 훈련을 통해 빠르게 진화할 수 있습니다.",
        desc: "색을 감지하는 원추세포를 대폭 줄이고 명암을 감지하는 막대세포에 모든 스탯을 몰빵한 밤의 제왕입니다.\n달빛 한 줄기조차 없는 칠흑 같은 어둠 속에서도 100m 밖 쥐의 미세한 그림자 움직임을 낚아챕니다.\n당신은 색의 혼합 비율을 미세하게 맞추는 데 다소 어려움을 겪었지만, 이는 색에 둔감한 올빼미의 눈이기 때문입니다!\n색 감각은 훈련할수록 빠르게 진화하므로, 힌트를 활용해 다시 한번 도전해보세요!"
      },
      {
        name: "바다사자",
        emoji: "🦭",
        title: "심해 탐험가 바다사자",
        subtitle: "빛이 닿지 않는 심해에서 색 대신 실루엣과 수염 감각으로 포착",
        cardDesc: "빛 없는 심해에서 색 대신 실루엣과 수염 감각으로 형태를 스캔하는 다이버! 조색 원리를 익힌 후 재도전해보세요.",
        desc: "햇빛이 닿지 않는 깊은 바닷속으로 잠수하는 해양 포유류로, 색채에 의존하지 않고 감각을 총동원합니다.\n흐릿한 수중 시야 대신 예민한 수염의 수류 감각과 거대한 동공으로 형태를 스캔합니다.\n당신은 이번 테스트에서 빛과 물감의 슬라이더 혼합 법칙에 조금 낯설었을 수 있습니다.\n각 색상 슬라이더가 섞일 때 어떤 색으로 변하는지 찬찬히 눈에 익힌 뒤 다시 도전해 보세요!"
      }
    ]
  }
];

// --- Shareable URL Encoding & Decoding ---
function encodeResultsToUrl() {
  try {
    const totalSeconds = Math.max(1, Math.round((Date.now() - testStartTime) / 1000));
    const payload = {
      m: selectedMode === 'rgb' ? 'r' : 'c',
      d: selectedMax,
      h: totalHintsUsed,
      t: totalSeconds,
      a: currentAssignedAnimal ? currentAssignedAnimal.animalIdx : 0,
      b: isFullBlindMode ? 1 : 0,
      q: roundsData.map(r => [
        r.target.c1, r.target.c2, r.target.c3,
        r.user.c1, r.user.c2, r.user.c3,
        r.isBlind ? 1 : 0,
        r.actions || 0
      ])
    };
    const jsonStr = JSON.stringify(payload);
    const base64 = btoa(unescape(encodeURIComponent(jsonStr)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const url = new URL(window.location.href);
    url.search = `?res=${base64}`;
    url.hash = '';
    return url.toString();
  } catch (e) {
    console.error('Failed to encode results:', e);
    return window.location.href;
  }
}

function decodeResultsFromUrl() {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    let resParam = urlParams.get('res');
    if (!resParam && window.location.hash.includes('res=')) {
      resParam = window.location.hash.split('res=')[1];
    }
    if (!resParam) return false;

    let base64 = resParam.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const jsonStr = decodeURIComponent(escape(atob(base64)));
    const data = JSON.parse(jsonStr);

    if (!data.q || !Array.isArray(data.q) || data.q.length === 0) return false;

    selectedMode = data.m === 'c' ? 'cmy' : 'rgb';
    selectedMax = data.d || 3;
    totalHintsUsed = data.h || 0;
    const elapsedSecs = data.t || 60;
    testStartTime = Date.now() - (elapsedSecs * 1000);
    sharedAnimalIndex = (typeof data.a === 'number') ? data.a : null;
    isFullBlindMode = (data.b === 1);

    roundsData = data.q.map((row, idx) => {
      if (!Array.isArray(row) || row.length < 6 || row.slice(0, 6).some(v => !Number.isFinite(Number(v)))) {
        throw new Error('Invalid round payload');
      }
      const target = { c1: Number(row[0]), c2: Number(row[1]), c3: Number(row[2]) };
      const user = { c1: Number(row[3]), c2: Number(row[4]), c3: Number(row[5]) };
      const isBlind = row.length > 6 ? (row[6] === 1) : (isFullBlindMode || idx >= (TOTAL_ROUNDS - 1));
      const targetRgb = computeRgb(target, selectedMax, selectedMode);
      const userRgb = computeRgb(user, selectedMax, selectedMode);

      const dist = Math.sqrt(
        Math.pow(targetRgb.r - userRgb.r, 2) +
        Math.pow(targetRgb.g - userRgb.g, 2) +
        Math.pow(targetRgb.b - userRgb.b, 2)
      );
      const accuracy = Math.max(0, Math.round(100 * (1 - (dist / 441.6729))));
      const isPerfect = (user.c1 === target.c1 && user.c2 === target.c2 && user.c3 === target.c3);

      return {
        round: idx + 1,
        accuracy,
        isPerfect,
        isBlind,
        target,
        user,
        targetRgb,
        userRgb,
        actions: row.length > 7 ? (row[7] || 0) : 0
      };
    });

    return true;
  } catch (e) {
    console.error('Failed to decode results:', e);
    return false;
  }
}

// --- Final Report & Normal Distribution Calculation ---
function showFinalReport(isSharedView = false) {
  showScreen('screenReport');

  // Shared vs Own Test UI handling
  if (!isSharedView) {
    document.getElementById('sharedNoticeBanner').classList.add('hidden');
    document.getElementById('reportLobbyBtnText').innerText = '다시 도전하기';
    document.getElementById('unifiedShareBtnText').innerText = '공유하기';
  } else {
    document.getElementById('sharedNoticeBanner').classList.remove('hidden');
    document.getElementById('reportLobbyBtnText').innerText = '👉 나도 테스트해보기';
    document.getElementById('unifiedShareBtnText').innerText = '이 결과 공유하기';
  }

  // 1. Calculate Statistics
  const totalAccuracy = roundsData.reduce((acc, r) => acc + r.accuracy, 0);
  const avgAccuracy = Math.round((totalAccuracy / TOTAL_ROUNDS) * 10) / 10;
  const perfectHits = roundsData.filter(r => r.isPerfect).length;
  const totalSeconds = Math.max(1, Math.round((Date.now() - testStartTime) / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const timeSpentStr = mins > 0 ? `${mins}분 ${secs}초` : `${secs}초`;

  // 2. Normal Distribution Percentile with hint penalty
  const effectiveScore = Math.max(10, Math.min(100, Math.round((avgAccuracy - (totalHintsUsed * HINT_PENALTY)) * 10) / 10));
  
  // Standard Z-Score: z = (x - mean) / sd
  const zScore = (effectiveScore - POPULATION_MEAN) / POPULATION_SD;
  
  // Standard Normal CDF P(X <= x)
  function normalCDF(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp(-z * z / 2);
    const poly = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z >= 0 ? 1 - poly : poly;
  }

  // Top Percentile: e.g. CDF 0.98 -> Top 2.0%
  const cdfVal = normalCDF(zScore);
  const topPercentileVal = Math.max(0.1, Math.min(99.9, Math.round((1 - cdfVal) * 1000) / 10));

  // 3. Animal Tier Mapping based on Top Percentile
  // 👑 1티어: 상위 ~2%
  // 🦋 2티어: 상위 2~10%
  // 🐒 3티어: 상위 10~40%
  // 🐅 4티어: 상위 40~75%
  // 🦈 5티어: 하위 25% (상위 75~100%)
  let tierIdx = 0;
  if (topPercentileVal <= 2.0) {
    tierIdx = 0;
  } else if (topPercentileVal <= 10.0) {
    tierIdx = 1;
  } else if (topPercentileVal <= 40.0) {
    tierIdx = 2;
  } else if (topPercentileVal <= 75.0) {
    tierIdx = 3;
  } else {
    tierIdx = 4;
  }

  const tierObj = ANIMAL_TIERS[tierIdx];
  let animalIdx = 0;

  if (isSharedView && sharedAnimalIndex !== null && sharedAnimalIndex >= 0 && sharedAnimalIndex < tierObj.animals.length) {
    // Shared URL View: Preserve the exact animal received by the sender
    animalIdx = sharedAnimalIndex;
  } else {
    // Multi-play Randomization: If user plays again and gets the same tier, pick a different animal candidate!
    const totalCandidates = tierObj.animals.length;
    if (lastAssignedAnimal && lastAssignedAnimal.tierIdx === tierIdx && totalCandidates > 1) {
      const others = [];
      for (let i = 0; i < totalCandidates; i++) {
        if (i !== lastAssignedAnimal.animalIdx) others.push(i);
      }
      animalIdx = others[Math.floor(Math.random() * others.length)];
    } else {
      animalIdx = Math.floor(Math.random() * totalCandidates);
    }
  }

  currentAssignedAnimal = {
    tierIdx,
    animalIdx,
    tier: tierObj,
    animal: tierObj.animals[animalIdx]
  };
  lastAssignedAnimal = currentAssignedAnimal;

  // Update URL with newly assigned animal persona
  if (!isSharedView) {
    try {
      const shareUrl = encodeResultsToUrl();
      window.history.replaceState(null, '', shareUrl);
    } catch (e) {}
  }

  // Render Mode, Difficulty, and Blind Badges on Report Screen
  const modeCfg = modeConfigs[selectedMode];
  const diffCfg = diffConfigs[selectedMax];

  const reportModeBadge = document.getElementById('reportModeBadge');
  if (reportModeBadge) {
    reportModeBadge.innerText = modeCfg.badge;
  }

  const reportDiffBadge = document.getElementById('reportDiffBadge');
  if (reportDiffBadge) {
    reportDiffBadge.innerText = `난이도: ${diffCfg.name}`;
  }

  const reportBlindBadge = document.getElementById('reportBlindBadge');
  if (reportBlindBadge) {
    if (isFullBlindMode) {
      reportBlindBadge.className = 'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold border shadow-2xs bg-rose-50 border-rose-300 text-rose-700';
      reportBlindBadge.innerText = '🕶️ 완전 블라인드';
    } else {
      reportBlindBadge.className = 'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border shadow-2xs bg-slate-50 border-slate-300 text-slate-600';
      reportBlindBadge.innerText = '🎯 기본 모드 · 마지막 1문제 블라인드';
    }
  }

  // Render Animal Persona Card Elements
  const tierBadgeEl = document.getElementById('reportTierBadge');
  if (tierBadgeEl) {
    tierBadgeEl.className = `inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black shadow-xs mb-3.5 border ${tierObj.badgeClass}`;
    tierBadgeEl.innerText = tierObj.tierBadge;
  }
  const animalEmojiEl = document.getElementById('reportAnimalEmoji');
  if (animalEmojiEl) animalEmojiEl.innerText = currentAssignedAnimal.animal.emoji;

  const tierTitleEl = document.getElementById('reportTierTitle');
  if (tierTitleEl) tierTitleEl.innerText = currentAssignedAnimal.animal.title;

  const animalSubEl = document.getElementById('reportAnimalSubtitle');
  if (animalSubEl) animalSubEl.innerText = `"${currentAssignedAnimal.animal.subtitle}"`;

  const tierDescEl = document.getElementById('reportTierDescription');
  if (tierDescEl) tierDescEl.innerText = currentAssignedAnimal.animal.desc;

  const percentileEl = document.getElementById('reportPercentile');
  if (percentileEl) percentileEl.innerText = `${topPercentileVal}%`;

  document.getElementById('statAvgAccuracy').innerText = `${avgAccuracy}%`;
  document.getElementById('statPerfectCount').innerText = `${perfectHits} / ${TOTAL_ROUNDS}`;
  const totalActions = roundsData.reduce((acc, r) => acc + (r.actions || 0), 0);
  const statTotalClicks = document.getElementById('statTotalClicks');
  if (statTotalClicks) statTotalClicks.innerText = `${totalActions}회`;
  document.getElementById('statTotalHints').innerText = `${totalHintsUsed}회`;
  document.getElementById('statTimeSpent').innerText = timeSpentStr;

  // Render 10-round grid
  const summaryGrid = document.getElementById('roundsSummaryGrid');
  summaryGrid.innerHTML = '';
  roundsData.forEach(r => {
    const item = document.createElement('div');
    item.className = 'bg-slate-50 border border-slate-200/90 rounded-xl p-2.5 text-center flex flex-col justify-between shadow-xs relative overflow-hidden';
    item.innerHTML = `
      <div class="flex items-center justify-between text-[11px] text-slate-500 mb-1">
        <span class="flex items-center gap-1 font-bold">
          Q${r.round}
          ${r.isBlind ? '<span title="블라인드 문제" class="text-[10px] text-rose-600 font-extrabold">🕶️</span>' : ''}
        </span>
        <span class="font-bold ${r.isPerfect ? 'text-emerald-600' : 'text-slate-700'}">${r.accuracy}%</span>
      </div>
      <div class="flex h-5 rounded-md overflow-hidden border border-slate-300 my-1 shadow-inner">
        <div class="w-1/2 h-full" style="background-color: ${formatRgbStr(r.targetRgb)}" title="목표"></div>
        <div class="w-1/2 h-full" style="background-color: ${formatRgbStr(r.userRgb)}" title="내 제출"></div>
      </div>
      <div class="flex items-center justify-between text-[10px] mono text-slate-500 font-semibold mt-0.5">
        <span>${r.isPerfect ? '⭐ 퍼펙트' : (r.isBlind ? '🕶️ 블라인드' : '오차 있음')}</span>
        <span class="text-slate-400">👆 ${r.actions || 0}회</span>
      </div>
    `;
    summaryGrid.appendChild(item);
  });
  // Draw Bell Curve Canvas
  drawBellCurveChart(effectiveScore, topPercentileVal);

  // Celebration (only for personal test completion, not view only)
  if (!isSharedView) {
    if (effectiveScore >= 77) {
      playFanfare();
      try {
        confetti({
          particleCount: 120,
          spread: 90,
          origin: { y: 0.5 }
        });
      } catch (e) {}
    } else {
      playTone(380, 'sine', 0.25, 0.15);
    }
  }
}

// --- Bell Curve Normal Distribution Chart on Canvas (Light Mode) ---
function drawBellCurveChart(userScore, topPercentile) {
  const canvas = document.getElementById('bellCurveCanvas');
  if (!canvas) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;
  const padding = { top: 32, right: 25, bottom: 28, left: 25 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  ctx.clearRect(0, 0, width, height);

  const minX = 25;
  const maxX = 100;

  function gaussian(x, mean, sd) {
    return (1 / (sd * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow((x - mean) / sd, 2));
  }

  const maxGaussian = gaussian(POPULATION_MEAN, POPULATION_MEAN, POPULATION_SD);

  const toScreenX = (x) => padding.left + ((x - minX) / (maxX - minX)) * chartW;
  const toScreenY = (y) => padding.top + chartH - (y / maxGaussian) * chartH;

  // 1. Draw Baseline & Grid
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top + chartH);
  ctx.lineTo(padding.left + chartW, padding.top + chartH);
  ctx.stroke();

  // 2. Draw Population Normal Distribution Curve
  const points = [];
  const steps = 140;
  for (let i = 0; i <= steps; i++) {
    const xVal = minX + (i / steps) * (maxX - minX);
    const yVal = gaussian(xVal, POPULATION_MEAN, POPULATION_SD);
    points.push({ x: toScreenX(xVal), y: toScreenY(yVal), score: xVal });
  }

  // Draw Gradient Fill under the curve
  const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
  gradient.addColorStop(0, 'rgba(99, 102, 241, 0.28)');
  gradient.addColorStop(1, 'rgba(99, 102, 241, 0.02)');

  ctx.beginPath();
  ctx.moveTo(points[0].x, padding.top + chartH);
  points.forEach(pt => ctx.lineTo(pt.x, pt.y));
  ctx.lineTo(points[points.length - 1].x, padding.top + chartH);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  // Stroke curve line
  ctx.beginPath();
  points.forEach((pt, idx) => {
    if (idx === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.strokeStyle = '#6366f1';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 3. Mark Population Mean (72%)
  const meanX = toScreenX(POPULATION_MEAN);
  ctx.strokeStyle = '#94a3b8';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(meanX, padding.top + 10);
  ctx.lineTo(meanX, padding.top + chartH);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#64748b';
  ctx.font = '10px Pretendard, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('일반인 평균 72%', meanX, padding.top + chartH + 18);

  // 4. Mark User Position Pin
  const clampedUserScore = Math.max(minX, Math.min(maxX, userScore));
  const userScreenX = toScreenX(clampedUserScore);
  const userScreenY = toScreenY(gaussian(clampedUserScore, POPULATION_MEAN, POPULATION_SD));

  // User vertical line
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(userScreenX, padding.top);
  ctx.lineTo(userScreenX, padding.top + chartH);
  ctx.stroke();

  // Outer glow circle
  ctx.beginPath();
  ctx.arc(userScreenX, userScreenY, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#ec4899';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Pin Label above marker
  const animalEmoji = currentAssignedAnimal ? currentAssignedAnimal.animal.emoji + ' ' : '';
  const labelText = `당신 (${animalEmoji}상위 ${topPercentile}% · ${Math.round(userScore)}점)`;
  ctx.font = 'bold 11px Pretendard, sans-serif';
  const labelWidth = ctx.measureText(labelText).width;

  let badgeX = userScreenX;
  if (badgeX - (labelWidth / 2) < padding.left) badgeX = padding.left + (labelWidth / 2) + 5;
  if (badgeX + (labelWidth / 2) > padding.left + chartW) badgeX = padding.left + chartW - (labelWidth / 2) - 5;

  // Badge pill background
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 1.5;
  const pillW = labelWidth + 14;
  const pillH = 22;
  const pillY = Math.max(10, userScreenY - 32);

  ctx.beginPath();
  ctx.roundRect(badgeX - pillW / 2, pillY, pillW, pillH, 8);
  ctx.fill();
  ctx.stroke();

  // Text inside pill
  ctx.fillStyle = '#be185d';
  ctx.textAlign = 'center';
  ctx.fillText(labelText, badgeX, pillY + 15);
}

// --- Unified Share Logic (Native OS Share Sheet on Mobile, Link Copy on Desktop) ---
async function shareUnified() {
  const shareUrl = encodeResultsToUrl();
  const rank = document.getElementById('reportPercentile') ? document.getElementById('reportPercentile').innerText : '상위권';
  const animal = currentAssignedAnimal ? currentAssignedAnimal.animal : null;
  const tier = currentAssignedAnimal ? currentAssignedAnimal.tier : null;
  const animalName = animal ? animal.title : '초정밀 색각자';
  const animalEmoji = animal ? animal.emoji : '🎯';
  const tierBadge = tier ? tier.tierBadge : '종합 리포트';
  const subtitle = animal ? animal.subtitle : '';
  const btnText = document.getElementById('unifiedShareBtnText');

  const modeText = selectedMode === 'rgb' ? '빛 (RGB)' : '물감 (CMY)';
  const diffText = diffConfigs[selectedMax].name;
  const blindText = isFullBlindMode ? '🕶️ 완전 블라인드' : '마지막 1문제 블라인드';

  const shareData = {
    title: `[색감 테스트] 내 색각 동물: ${animalEmoji} ${animalName}`,
    text: `내 색 인지 감각은 상위 ${rank}! 🐾\n동물 유형: ${tierBadge} [${animalEmoji} ${animalName}]\n"${subtitle}"\n\n📌 난이도: ${diffText} (0~${selectedMax}배율) | 모드: ${modeText} | ${blindText}\n\n결과 확인하고 나도 테스트해보기:\n${shareUrl}`,
    url: shareUrl
  };

  // 1. Mobile Native OS Share Sheet (Instantly opens mobile share tray with KakaoTalk, Instagram, Message, etc.)
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return; // Share sheet opened smoothly
    } catch (err) {
      // If the user cancelled or closed the native share sheet, do nothing
      if (err.name === 'AbortError') return;
      console.warn('Native share error, fallback to copy:', err);
    }
  }

  // 2. Desktop PC or fallback: copy link to clipboard
  copyShareUrlToClipboard(shareUrl, btnText);
}

function copyShareUrlToClipboard(url, targetElem) {
  const tempInput = document.createElement('textarea');
  tempInput.value = url;
  document.body.appendChild(tempInput);
  tempInput.select();
  try {
    document.execCommand('copy');
    if (targetElem) targetElem.innerText = '✅ 링크 복사 완료!';
    playSuccessChord();
    setTimeout(() => {
      if (targetElem) targetElem.innerText = '공유하기';
    }, 2500);
  } catch (e) {
    if (targetElem) targetElem.innerText = '❌ 복사 실패';
    setTimeout(() => {
      if (targetElem) targetElem.innerText = '공유하기';
    }, 2000);
  }
  document.body.removeChild(tempInput);
}

// --- Instagram Story & Feed Share Card Logic ---
function openShareCardModal() {
  const modal = document.getElementById('shareCardModal');
  if (!modal) return;

  const modeCfg = modeConfigs[selectedMode];
  const diffCfg = diffConfigs[selectedMax];
  document.getElementById('cardModeBadge').innerText = `${modeCfg.badge.split(' ')[1]} (${selectedMode.toUpperCase()}) • ${diffCfg.name} (0~${selectedMax})`;

  const cardBlindBadge = document.getElementById('cardBlindBadge');
  if (cardBlindBadge) {
    if (isFullBlindMode) {
      cardBlindBadge.className = 'text-[9px] font-black px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-200 shadow-2xs';
      cardBlindBadge.innerText = '🕶️ 완전 블라인드';
    } else {
      cardBlindBadge.className = 'text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 shadow-2xs';
      cardBlindBadge.innerText = '🎯 마지막 문제 블라인드';
    }
  }

  if (currentAssignedAnimal) {
    const cardTierBadge = document.getElementById('cardTierBadge');
    if (cardTierBadge) {
      cardTierBadge.className = `inline-block px-3 py-0.5 rounded-full text-[10px] font-bold mb-2 border ${currentAssignedAnimal.tier.badgeClass}`;
      cardTierBadge.innerText = currentAssignedAnimal.tier.tierBadge;
    }
    const cardEmoji = document.getElementById('cardAnimalEmoji');
    if (cardEmoji) cardEmoji.innerText = currentAssignedAnimal.animal.emoji;

    const cardTitle = document.getElementById('cardTierTitle');
    if (cardTitle) cardTitle.innerText = currentAssignedAnimal.animal.title;

    const cardSub = document.getElementById('cardTierSubtitle');
    if (cardSub) cardSub.innerText = `"${currentAssignedAnimal.animal.subtitle}"`;

    const cardDesc = document.getElementById('cardAnimalDesc');
    if (cardDesc) cardDesc.innerText = currentAssignedAnimal.animal.cardDesc;
  }
  document.getElementById('cardPercentile').innerText = document.getElementById('reportPercentile').innerText;

  document.getElementById('cardStatAvg').innerText = document.getElementById('statAvgAccuracy').innerText;
  document.getElementById('cardStatPerfect').innerText = document.getElementById('statPerfectCount').innerText;
  document.getElementById('cardStatHints').innerText = document.getElementById('statTotalHints').innerText;

  // Render 10 palette mini items inside share card
  const paletteGrid = document.getElementById('cardPaletteGrid');
  paletteGrid.innerHTML = '';
  roundsData.forEach(r => {
    const item = document.createElement('div');
    item.className = 'flex flex-col items-center bg-white rounded-lg p-1 border border-slate-200/80 shadow-xs relative';
    item.innerHTML = `
      <div class="flex h-3 w-full rounded overflow-hidden border border-slate-300 shadow-inner">
        <div class="w-1/2 h-full" style="background-color: ${formatRgbStr(r.targetRgb)}" title="목표"></div>
        <div class="w-1/2 h-full" style="background-color: ${formatRgbStr(r.userRgb)}" title="내 제출"></div>
      </div>
      <span class="text-[9px] mono font-bold text-slate-700 mt-0.5 leading-none flex items-center gap-0.5">
        ${r.accuracy}%${r.isBlind ? '<span class="text-[8px] text-rose-600">🕶️</span>' : ''}
      </span>
    `;
    paletteGrid.appendChild(item);
  });

  playTone(550, 'sine', 0.06);
  modal.classList.remove('hidden');
}

function closeShareCardModal() {
  document.getElementById('shareCardModal').classList.add('hidden');
}

// Download High-Res Image Card via html2canvas
async function downloadShareCardImage() {
  const btn = document.getElementById('downloadCardBtn');
  const origHtml = btn.innerHTML;
  btn.innerHTML = '<span>⏳ 이미지 생성 중...</span>';
  btn.disabled = true;

  try {
    const cardEl = document.getElementById('shareCardExportContainer');
    const canvas = await html2canvas(cardEl, {
      scale: 3, // Ultra crisp resolution (Retina/Print ready)
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false
    });

    const imageUri = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `ColorLab_색감테스트_결과.png`;
    link.href = imageUri;
    link.click();

    playSuccessChord();
    btn.innerHTML = '<span>✅ 저장 완료!</span>';
    setTimeout(() => {
      btn.innerHTML = origHtml;
      btn.disabled = false;
    }, 2200);
  } catch (err) {
    console.error('Failed to export image card:', err);
    btn.innerHTML = '<span>❌ 저장 실패</span>';
    setTimeout(() => {
      btn.innerHTML = origHtml;
      btn.disabled = false;
    }, 2200);
  }
}

// Native Web Share API (Direct sharing to KakaoTalk, Instagram, etc. on mobile)
async function shareCardNative() {
  const btn = document.getElementById('nativeShareCardBtn');
  const origHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span>⏳ 공유 준비...</span>';

  let copiedDesktop = false;
  try {
    const cardEl = document.getElementById('shareCardExportContainer');
    const canvas = await html2canvas(cardEl, {
      scale: 2.5,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false
    });

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Blob conversion failed');

    const file = new File([blob], 'ColorLab_Result.png', { type: 'image/png' });
    const shareUrl = encodeResultsToUrl();

    const animalName = currentAssignedAnimal ? currentAssignedAnimal.animal.title : '결과';
    const animalEmoji = currentAssignedAnimal ? currentAssignedAnimal.animal.emoji : '🎯';
    const tierBadge = currentAssignedAnimal ? currentAssignedAnimal.tier.tierBadge : '';
    const subtitle = currentAssignedAnimal ? currentAssignedAnimal.animal.subtitle : '';
    const diffText = diffConfigs[selectedMax].name;
    const blindText = isFullBlindMode ? '🕶️ 완전 블라인드' : '마지막 1문제 블라인드';

    const shareData = {
      title: `[색감 테스트] 내 색각 동물: ${animalEmoji} ${animalName}`,
      text: `[색감 감각 테스트: Color Lab]\n동물 페르소나: ${tierBadge} [${animalEmoji} ${animalName}]\n"${subtitle}"\n난이도: ${diffText} (0~${selectedMax}배율) | ${blindText}\n색감 순위: 상위 ${document.getElementById('cardPercentile').innerText}!\n\n내 결과 확인하기:\n${shareUrl}`,
      files: [file]
    };

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if (err.name !== 'AbortError') console.warn('Native file share failed:', err);
      }
    } else if (navigator.share) {
      try {
        await navigator.share({
          title: shareData.title,
          text: shareData.text,
          url: shareUrl
        });
      } catch (err) {
        if (err.name !== 'AbortError') console.warn('Native share failed:', err);
      }
    } else {
      const link = encodeResultsToUrl();
      copyShareUrlToClipboard(link, null);
      copiedDesktop = true;
      btn.innerHTML = '<span>✅ 링크 복사됨!</span>';
      setTimeout(() => {
        btn.innerHTML = origHtml;
        btn.disabled = false;
      }, 2000);
    }
  } catch (err) {
    console.warn('Share card generation failed:', err);
  } finally {
    if (!copiedDesktop) {
      btn.innerHTML = origHtml;
      btn.disabled = false;
    }
  }
}

// --- Share / Copy Summary Text ---
function copyShareText() {
  const avg = document.getElementById('statAvgAccuracy').innerText;
  const rank = document.getElementById('reportPercentile').innerText;
  const animalName = currentAssignedAnimal ? currentAssignedAnimal.animal.title : document.getElementById('reportTierTitle').innerText;
  const animalEmoji = currentAssignedAnimal ? currentAssignedAnimal.animal.emoji : '🎯';
  const tierBadge = currentAssignedAnimal ? currentAssignedAnimal.tier.tierBadge : '';
  const subtitle = currentAssignedAnimal ? currentAssignedAnimal.animal.subtitle : '';
  const hints = document.getElementById('statTotalHints').innerText;
  const clicks = document.getElementById('statTotalClicks') ? document.getElementById('statTotalClicks').innerText : '';
  const mode = selectedMode === 'rgb' ? '빛 모드' : '물감 모드';
  const diffText = diffConfigs[selectedMax].name;
  const blindText = isFullBlindMode ? '🕶️ 완전 블라인드' : '기본 모드 - 마지막 1문제 블라인드';
  const shareUrl = encodeResultsToUrl();

  const text = `🎨 [색감 감각 테스트: Color Lab]\n동물 페르소나: ${tierBadge} [${animalEmoji} ${animalName}]\n"${subtitle}"\n난이도: ${diffText} (0~${selectedMax}배율) | 모드: ${mode} | ${blindText}\n평균 일치율: ${avg} | 상위 ${rank}\n조작: ${clicks} | 힌트 사용: ${hints}\n\n👉 내 결과 확인 & 나도 도전하기:\n${shareUrl}`;

  // Fallback-safe clipboard copy
  const tempInput = document.createElement('textarea');
  tempInput.value = text;
  document.body.appendChild(tempInput);
  tempInput.select();
  try {
    document.execCommand('copy');
    playTone(700, 'sine', 0.1);
  } catch (e) {}
  document.body.removeChild(tempInput);
}

// Responsive redraw of bell curve on resize
window.addEventListener('resize', () => {
  if (!document.getElementById('screenReport').classList.contains('hidden') && roundsData.length > 0) {
    const totalAccuracy = roundsData.reduce((acc, r) => acc + r.accuracy, 0);
    const avg = totalAccuracy / TOTAL_ROUNDS;
    const effectiveScore = Math.max(10, Math.min(100, avg - (totalHintsUsed * HINT_PENALTY)));
    const pct = parseFloat(document.getElementById('reportPercentile').innerText);
    drawBellCurveChart(effectiveScore, pct);
  }
});

// Initial Load - Check if shared link or fresh test
window.onload = function() {
  const randTheme = Math.floor(Math.random() * themes.length);
  applyTheme(randTheme);

  if (decodeResultsFromUrl()) {
    // Shared result detected from URL!
    applyChannelThemes();
    renderControlChips();
    showFinalReport(true);
  } else {
    selectLobbyMode('rgb');
    selectLobbyDiff(3);
    showScreen('screenLobby');
  }
};

// ============================================================
// --- COLOR MEMORY TEST MODE (순간기억 색감 테스트) ---
// ============================================================
// --- Global Clicker Like Button (Firebase RTDB) ---
(function initLikeClicker() {
  const likeBtns = Array.from(document.querySelectorAll('[data-like-btn]'));
  const likeCountEls = Array.from(document.querySelectorAll('[data-like-count]'));
  if (!likeBtns.length || !likeCountEls.length) return;

  let baseLikes = 0;
  let pendingLikes = 0;
  let likeFlushTimer = null;

  function formatCompactCount(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(n);
  }

  function renderLikeCount() {
    const text = formatCompactCount(baseLikes + pendingLikes);
    likeCountEls.forEach((el) => {
      el.textContent = text;
    });
  }

  if (window.ColorLabFirebase && window.ColorLabFirebase.isAvailable()) {
    window.ColorLabFirebase.subscribeLikes((serverLikes) => {
      baseLikes = serverLikes;
      renderLikeCount();
    });
  }

  likeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      pendingLikes += 1;
      renderLikeCount();
      btn.classList.remove('pop');
      void btn.offsetWidth;
      btn.classList.add('pop');
      setTimeout(() => btn.classList.remove('pop'), 120);

      if (likeFlushTimer) clearTimeout(likeFlushTimer);
      likeFlushTimer = setTimeout(() => {
        const delta = pendingLikes;
        pendingLikes = 0;
        likeFlushTimer = null;
        if (window.ColorLabFirebase && window.ColorLabFirebase.isAvailable()) {
          window.ColorLabFirebase.incrementLikes(delta);
        } else {
          baseLikes += delta;
          renderLikeCount();
        }
      }, 500);
    });
  });
})();

