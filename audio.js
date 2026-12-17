let audioCtx = null;
let soundEnabled = true;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, type = 'sine', duration = 0.08, gainVal = 0.1) {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gainNode.gain.setValueAtTime(gainVal, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {}
}

function playSuccessChord() {
  if (!soundEnabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.50];
  notes.forEach((freq, idx) => {
    setTimeout(() => playTone(freq, 'triangle', 0.2, 0.12), idx * 60);
  });
}

function playFanfare() {
  if (!soundEnabled) return;
  const fanfare = [
    { f: 523.25, d: 0.12 },
    { f: 659.25, d: 0.12 },
    { f: 783.99, d: 0.15 },
    { f: 1046.50, d: 0.35 }
  ];
  let delay = 0;
  fanfare.forEach(item => {
    setTimeout(() => playTone(item.f, 'triangle', item.d, 0.15), delay);
    delay += 120;
  });
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  const icon = document.getElementById('soundIcon');
  if (icon) {
    icon.innerText = soundEnabled ? '🔊' : '🔇';
  }
}
