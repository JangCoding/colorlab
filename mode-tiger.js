// --- ANIMAL VISION HIDDEN-OBJECT MODE (동물의 눈: 숨은그림찾기) ---
// ============================================================
const ANIMAL_HIDDEN_STAGES = [
  {
    stage: 1,
    kind: 'composite',
    title: '풀숲 속 호랑이',
    icon: '🐅',
    prompt: '사슴 시야에서 숨은 호랑이를 터치하세요!',
    fact: '인간 눈엔 선명한 주황 호랑이지만, 사슴 눈엔 풀숲과 같은 올리브색으로 보입니다.',
    src: 'assets/stage1_tiger.jpg',
    hitbox: { xMin: 0.47, xMax: 0.97, yMin: 0.59, yMax: 0.86 },
  },
  {
    stage: 2,
    kind: 'composite',
    title: '잔디밭 빨간 공',
    icon: '🔴',
    prompt: '강아지 시야에서 숨은 빨간 공을 터치하세요!',
    fact: '강아지도 적록색맹이라 초록 잔디 위의 빨간 공을 색으로 구분하기 어렵습니다.',
    src: 'assets/stage2_ball.jpg',
    hitbox: { xMin: 0.21, xMax: 0.44, yMin: 0.23, yMax: 0.46 },
  },
  {
    stage: 3,
    kind: 'layered',
    title: '나뭇잎 속 빨간 딸기',
    icon: '🍓',
    prompt: '초록 나뭇잎 사이에 숨은 딸기를 빠르게 찾으세요!',
    fact: '초식동물 눈에는 빨간 열매와 초록 잎의 대비가 크게 줄어듭니다.',
    bgSrc: 'assets/bg_leaves.jpg',
    objSrc: 'assets/obj_berry.jpg',
    objScale: 0.15,
  },
  {
    stage: 4,
    kind: 'layered',
    title: '이끼 숲 속 붉은 여우',
    icon: '🦊',
    prompt: '이끼 숲에 몸을 숨긴 붉은 여우를 찾으세요!',
    fact: '붉은 여우의 털색 역시 2색각 동물 시야에서는 이끼·바닥과 섞여 보입니다.',
    bgSrc: 'assets/bg_moss.jpg',
    objSrc: 'assets/obj_fox.jpg',
    objScale: 0.16,
  },
  {
    stage: 5,
    kind: 'layered',
    title: '수초 사이 흰동가리',
    icon: '🐠',
    prompt: '수초 숲에 숨은 주황 흰동가리를 찾으세요!',
    fact: '주황과 초록의 대비는 인간에겐 뚜렷하지만 적색맹 시야에선 비슷하게 보입니다.',
    bgSrc: 'assets/bg_seaweed.jpg',
    objSrc: 'assets/obj_clownfish.jpg',
    objScale: 0.13,
  },
];

const tigerImageCache = new Map();

let tigerState = {
  stageIdx: 0,
  status: 'idle', // 'idle', 'playing', 'revealed', 'finished'
  timerInterval: null,
  toastTimeout: null,
  stageStartMs: 0,
  stagePenaltyMs: 0,
  totalTimeMs: 0,
  totalMisses: 0,
  stageResults: [],
  activeHitbox: null,
  humanCanvas: null,
  animalCanvas: null,
  showingHuman: false,
};

function loadTigerImage(src) {
  if (tigerImageCache.has(src)) return tigerImageCache.get(src);
  const p = new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  tigerImageCache.set(src, p);
  return p;
}

function applyProtanopiaFilter(sourceCanvas) {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const octx = out.getContext('2d');
  octx.drawImage(sourceCanvas, 0, 0);

  const imgData = octx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    d[i] = Math.min(255, Math.round(0.56667 * r + 0.43333 * g));
    d[i + 1] = Math.min(255, Math.round(0.55833 * r + 0.44167 * g));
    d[i + 2] = Math.min(255, Math.round(0.24167 * g + 0.75833 * b));
  }
  octx.putImageData(imgData, 0, 0);
  return out;
}

function createKeyedObjectCanvas(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || img.width;
  c.height = img.naturalHeight || img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const minC = Math.min(d[i], d[i + 1], d[i + 2]);
    if (minC >= 235) {
      d[i + 3] = 0;
    } else if (minC > 210) {
      d[i + 3] = Math.round(((235 - minC) / 25) * 255);
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return c;
}

function clearTigerGameTimers() {
  if (tigerState.timerInterval) {
    clearInterval(tigerState.timerInterval);
    tigerState.timerInterval = null;
  }
  if (tigerState.toastTimeout) {
    clearTimeout(tigerState.toastTimeout);
    tigerState.toastTimeout = null;
  }
}

function initTigerGame() {
  goToTigerIntro();
}

function goToTigerIntro() {
  clearTigerGameTimers();
  tigerState.status = 'idle';
  document.getElementById('tigerViewIntro').classList.remove('hidden');
  document.getElementById('tigerViewGame').classList.add('hidden');
  document.getElementById('tigerViewFinalResult').classList.add('hidden');
}

function startTigerGame() {
  clearTigerGameTimers();
  tigerState.stageIdx = 0;
  tigerState.totalTimeMs = 0;
  tigerState.totalMisses = 0;
  tigerState.stageResults = [];

  document.getElementById('tigerViewIntro').classList.add('hidden');
  document.getElementById('tigerViewGame').classList.remove('hidden');
  document.getElementById('tigerViewFinalResult').classList.add('hidden');

  setupTigerStage(0);
}

async function setupTigerStage(idx) {
  clearTigerGameTimers();
  const cfg = ANIMAL_HIDDEN_STAGES[idx];
  if (!cfg) return;

  tigerState.stageIdx = idx;
  tigerState.status = 'loading';
  tigerState.stagePenaltyMs = 0;
  tigerState.showingHuman = false;

  document.getElementById('tigerDayBadge').innerText = `Stage ${cfg.stage} / ${ANIMAL_HIDDEN_STAGES.length}`;
  document.getElementById('tigerStageTitle').innerText = cfg.title;
  document.getElementById('tigerTargetIcon').innerText = cfg.icon;
  document.getElementById('tigerTargetPrompt').innerText = cfg.prompt;
  document.getElementById('tigerTimerText').innerText = '0.00초';
  document.getElementById('tigerRoundReviewBar').classList.add('hidden');
  document.getElementById('tigerFoundRing').classList.add('hidden');
  document.getElementById('tigerAlertToast').classList.add('hidden');
  document.getElementById('tigerLoadingOverlay').classList.remove('hidden');
  updateVisionChipUI(false);

  const canvas = document.getElementById('animalVisionCanvas');
  const SIZE = 720;
  canvas.width = SIZE;
  canvas.height = SIZE;

  try {
    const humanCanvas = document.createElement('canvas');
    humanCanvas.width = SIZE;
    humanCanvas.height = SIZE;
    const hctx = humanCanvas.getContext('2d');

    if (cfg.kind === 'composite') {
      const img = await loadTigerImage(cfg.src);
      hctx.drawImage(img, 0, 0, SIZE, SIZE);
      tigerState.activeHitbox = { ...cfg.hitbox };
    } else {
      const [bgImg, objImg] = await Promise.all([loadTigerImage(cfg.bgSrc), loadTigerImage(cfg.objSrc)]);
      hctx.drawImage(bgImg, 0, 0, SIZE, SIZE);

      const keyedObj = createKeyedObjectCanvas(objImg);
      const objPx = Math.round(SIZE * cfg.objScale);
      const margin = Math.round(objPx * 0.75);
      const cx = margin + Math.random() * (SIZE - margin * 2);
      const cy = margin + Math.random() * (SIZE - margin * 2);
      const flip = Math.random() < 0.5 ? -1 : 1;

      hctx.save();
      hctx.translate(cx, cy);
      hctx.scale(flip, 1);
      hctx.globalAlpha = 0.96;
      hctx.drawImage(keyedObj, -objPx / 2, -objPx / 2, objPx, objPx);
      hctx.restore();

      const pad = (objPx * 0.58) / SIZE;
      tigerState.activeHitbox = {
        xMin: cx / SIZE - pad,
        xMax: cx / SIZE + pad,
        yMin: cy / SIZE - pad,
        yMax: cy / SIZE + pad,
      };
    }

    const animalCanvas = applyProtanopiaFilter(humanCanvas);
    tigerState.humanCanvas = humanCanvas;
    tigerState.animalCanvas = animalCanvas;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(animalCanvas, 0, 0);

    document.getElementById('tigerLoadingOverlay').classList.add('hidden');
    tigerState.status = 'playing';
    tigerState.stageStartMs = performance.now();

    canvas.onclick = handleAnimalCanvasClick;
    tigerState.timerInterval = setInterval(() => {
      if (tigerState.status !== 'playing') return;
      const elapsed = (performance.now() - tigerState.stageStartMs + tigerState.stagePenaltyMs) / 1000;
      document.getElementById('tigerTimerText').innerText = `${elapsed.toFixed(2)}초`;
    }, 50);
  } catch (err) {
    console.error('Failed to load stage assets:', err);
    document.getElementById('tigerLoadingOverlay').innerText = '이미지를 불러오지 못했습니다.';
  }
}

function updateVisionChipUI(isHuman) {
  const chip = document.getElementById('tigerVisionChip');
  if (!chip) return;
  if (isHuman) {
    chip.innerText = '👁️ 인간 시야';
    chip.className = 'shrink-0 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200';
  } else {
    chip.innerText = '👁️ 동물 시야';
    chip.className = 'shrink-0 text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200';
  }
}

function handleAnimalCanvasClick(e) {
  if (tigerState.status !== 'playing' || !tigerState.activeHitbox) return;
  const canvas = document.getElementById('animalVisionCanvas');
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const nx = (e.clientX - rect.left) / rect.width;
  const ny = (e.clientY - rect.top) / rect.height;
  const hb = tigerState.activeHitbox;

  if (nx >= hb.xMin && nx <= hb.xMax && ny >= hb.yMin && ny <= hb.yMax) {
    onAnimalTargetFound();
  } else {
    tigerState.stagePenaltyMs += 1500;
    tigerState.totalMisses += 1;
    playTone(170, 'sawtooth', 0.12, 0.14);
    const toast = document.getElementById('tigerAlertToast');
    toast.classList.remove('hidden');
    if (tigerState.toastTimeout) clearTimeout(tigerState.toastTimeout);
    tigerState.toastTimeout = setTimeout(() => toast.classList.add('hidden'), 1200);
  }
}

function onAnimalTargetFound() {
  clearTigerGameTimers();
  tigerState.status = 'revealed';
  playSuccessChord();

  const elapsedMs = performance.now() - tigerState.stageStartMs + tigerState.stagePenaltyMs;
  tigerState.totalTimeMs += elapsedMs;

  const cfg = ANIMAL_HIDDEN_STAGES[tigerState.stageIdx];
  tigerState.stageResults.push({
    stage: cfg.stage,
    title: cfg.title,
    icon: cfg.icon,
    timeMs: elapsedMs,
  });

  document.getElementById('tigerTimerText').innerText = `${(elapsedMs / 1000).toFixed(2)}초`;

  // Show found ring over target
  const hb = tigerState.activeHitbox;
  const ring = document.getElementById('tigerFoundRing');
  const cx = ((hb.xMin + hb.xMax) / 2) * 100;
  const cy = ((hb.yMin + hb.yMax) / 2) * 100;
  const sizePct = Math.max(16, Math.min(48, Math.max(hb.xMax - hb.xMin, hb.yMax - hb.yMin) * 105));
  ring.style.width = `${sizePct}%`;
  ring.style.height = `${sizePct}%`;
  ring.style.left = `${cx - sizePct / 2}%`;
  ring.style.top = `${cy - sizePct / 2}%`;
  ring.classList.remove('hidden');

  // Switch canvas to Human Vision so the player sees the stark contrast immediately
  tigerState.showingHuman = true;
  const canvas = document.getElementById('animalVisionCanvas');
  canvas.getContext('2d').drawImage(tigerState.humanCanvas, 0, 0);
  updateVisionChipUI(true);

  const toggleBtn = document.getElementById('tigerVisionToggleBtn');
  if (toggleBtn) toggleBtn.innerText = '👁️ 동물 시야 보기';

  document.getElementById('tigerReviewIcon').innerText = cfg.icon;
  document.getElementById('tigerReviewTitle').innerText = `찾았습니다! (${(elapsedMs / 1000).toFixed(2)}초)`;
  document.getElementById('tigerReviewSubtitle').innerText = cfg.fact;

  const nextBtnText = document.getElementById('tigerReviewNextBtnText');
  nextBtnText.innerText =
    tigerState.stageIdx < ANIMAL_HIDDEN_STAGES.length - 1
      ? `다음 스테이지 (${tigerState.stageIdx + 2}/${ANIMAL_HIDDEN_STAGES.length}) ➔`
      : '최종 기록 확인하기 🏆';

  document.getElementById('tigerRoundReviewBar').classList.remove('hidden');
}

function toggleAnimalHumanPreview() {
  if (tigerState.status !== 'revealed' || !tigerState.humanCanvas || !tigerState.animalCanvas) return;
  tigerState.showingHuman = !tigerState.showingHuman;
  const canvas = document.getElementById('animalVisionCanvas');
  const ctx = canvas.getContext('2d');
  ctx.drawImage(tigerState.showingHuman ? tigerState.humanCanvas : tigerState.animalCanvas, 0, 0);
  updateVisionChipUI(tigerState.showingHuman);

  const toggleBtn = document.getElementById('tigerVisionToggleBtn');
  if (toggleBtn) {
    toggleBtn.innerText = tigerState.showingHuman ? '👁️ 동물 시야 보기' : '👁️ 인간 시야 보기';
  }
}

function nextTigerDayOrProceed() {
  if (tigerState.stageIdx < ANIMAL_HIDDEN_STAGES.length - 1) {
    setupTigerStage(tigerState.stageIdx + 1);
  } else {
    showTigerFinalResult();
  }
}

function showTigerFinalResult() {
  clearTigerGameTimers();
  tigerState.status = 'finished';
  playFanfare();
  if (typeof confetti === 'function') {
    confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
  }

  document.getElementById('tigerViewGame').classList.add('hidden');
  document.getElementById('tigerViewFinalResult').classList.remove('hidden');

  const totalSec = tigerState.totalTimeMs / 1000;
  let badge = '🦉 숲의 관찰자';
  let desc = '적록색맹의 위장을 뚫고 5개 스테이지를 모두 찾아냈습니다!';
  if (totalSec <= 12) {
    badge = '🦅 초월적 매의 눈';
    desc = '놀라운 속도! 적록색맹 필터 속 미세한 명암 차이까지 순식간에 포착했습니다!';
  } else if (totalSec <= 22) {
    badge = '🦊 예리한 사냥꾼';
    desc = '훌륭한 관찰력! 위장된 타겟들을 빠르고 정확하게 찾아냈습니다.';
  }

  document.getElementById('tigerFinalBadge').innerText = badge;
  document.getElementById('tigerFinalTitle').innerText = `총 ${totalSec.toFixed(2)}초 클리어!`;
  document.getElementById('tigerFinalDesc').innerText = desc;
  document.getElementById('tigerFinalMissTag').innerText = `오답 터치 ${tigerState.totalMisses}회`;

  const breakdown = document.getElementById('tigerStageBreakdown');
  breakdown.innerHTML = tigerState.stageResults
    .map(
      (r) => `
      <div class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80">
        <span class="font-bold text-slate-700">${r.icon} Stage ${r.stage} · ${r.title}</span>
        <span class="mono font-black text-amber-700">${(r.timeMs / 1000).toFixed(2)}초</span>
      </div>`
    )
    .join('');
}

function shareTigerResult() {
  const totalSec = (tigerState.totalTimeMs / 1000).toFixed(2);
  const badge = document.getElementById('tigerFinalBadge').innerText;
  const text = `🦌 [Color Ground · 동물의 눈: 숨은그림찾기]\n등급: ${badge}\n총 기록: ${totalSec}초 (오답 ${tigerState.totalMisses}회)\n\n적록색맹 동물 시야로 숨은그림찾기 도전하기:\nhttps://colorground.pages.dev/`;

  if (navigator.share) {
    navigator.share({ title: 'Color Ground · 동물의 눈: 숨은그림찾기', text }).catch(() => {});
  } else if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      const btn = document.getElementById('tigerShareBtn');
      if (btn) {
        const old = btn.innerHTML;
        btn.innerHTML = '<span>✅ 기록이 복사되었습니다!</span>';
        setTimeout(() => { btn.innerHTML = old; }, 2000);
      }
    }).catch(() => {});
  }
}
