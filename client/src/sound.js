// Synthesized Web Audio chess sound effects (zero external assets, instant & offline-safe)
const MUTE_KEY = 'unichess_sfx_muted';

let ctx = null;
let noiseBuf = null;
let unlocked = false;

function getCtx() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!ctx) {
    ctx = new Ctx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

// Unlock AudioContext on first user gesture (crucial on mobile browsers)
function ensureUnlockListener() {
  if (unlocked || typeof window === 'undefined') return;
  const unlock = () => {
    const c = getCtx();
    if (c && c.state === 'running') {
      unlocked = true;
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    }
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('touchstart', unlock, true);
  window.addEventListener('keydown', unlock, true);
}
ensureUnlockListener();

function getNoiseBuffer(c) {
  if (noiseBuf) return noiseBuf;
  const length = Math.floor(c.sampleRate * 0.2);
  const buffer = c.createBuffer(1, length, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuf = buffer;
  return buffer;
}

export function isSfxMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSfxMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    /* ignore storage errors */
  }
}

function tone(c, { freq, to, type = 'sine', gain = 0.14, delay = 0, duration = 0.12 }) {
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + duration);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

function noiseBurst(c, { freq = 1400, q = 1.6, gain = 0.12, delay = 0, duration = 0.05, filterType = 'bandpass' }) {
  const t = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = getNoiseBuffer(c);
  const filter = c.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freq, t);
  filter.Q.setValueAtTime(q, t);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(filter).connect(g).connect(c.destination);
  src.start(t);
  src.stop(t + duration + 0.02);
}

function play(fn) {
  if (isSfxMuted()) return;
  const c = getCtx();
  if (!c) return;
  try {
    fn(c);
  } catch {
    /* ignore audio errors on locked autoplay */
  }
}

export function playMove(bot = false) {
  play(c => {
    const base = bot ? 265 : 240;
    tone(c, { freq: base, to: 105, type: 'triangle', gain: 0.22, duration: 0.085 });
    noiseBurst(c, { freq: 1850, q: 1.8, gain: 0.11, duration: 0.032 });
  });
}

export function playCapture() {
  play(c => {
    // Punchy wooden knock + crisp impact snap
    tone(c, { freq: 195, to: 68, type: 'triangle', gain: 0.32, duration: 0.12 });
    tone(c, { freq: 420, to: 180, type: 'sine', gain: 0.14, duration: 0.07 });
    noiseBurst(c, { freq: 1350, q: 1.0, gain: 0.26, duration: 0.065 });
    noiseBurst(c, { freq: 2900, q: 2.0, gain: 0.12, delay: 0.008, duration: 0.04 });
  });
}

export function playCastle() {
  play(c => {
    // King move thock
    tone(c, { freq: 245, to: 110, type: 'triangle', gain: 0.22, duration: 0.08 });
    noiseBurst(c, { freq: 1800, q: 1.7, gain: 0.1, duration: 0.03 });
    // Rook slide/clack slightly after
    tone(c, { freq: 215, to: 95, type: 'triangle', gain: 0.2, delay: 0.11, duration: 0.08 });
    noiseBurst(c, { freq: 1600, q: 1.5, gain: 0.12, delay: 0.11, duration: 0.035 });
  });
}

export function playCheck(withCapture = false) {
  play(c => {
    if (withCapture) {
      tone(c, { freq: 190, to: 70, type: 'triangle', gain: 0.28, duration: 0.11 });
      noiseBurst(c, { freq: 1400, q: 1.1, gain: 0.22, duration: 0.06 });
    } else {
      tone(c, { freq: 250, to: 110, type: 'triangle', gain: 0.18, duration: 0.07 });
      noiseBurst(c, { freq: 1900, q: 1.8, gain: 0.08, duration: 0.025 });
    }
    // Tense alert ping
    tone(c, { freq: 660, to: 650, type: 'sine', gain: 0.13, delay: 0.02, duration: 0.16 });
    tone(c, { freq: 880, to: 865, type: 'triangle', gain: 0.11, delay: 0.09, duration: 0.22 });
  });
}

export function playCheckmate(withCapture = false) {
  play(c => {
    if (withCapture) {
      tone(c, { freq: 180, to: 62, type: 'triangle', gain: 0.32, duration: 0.13 });
      noiseBurst(c, { freq: 1300, q: 1.0, gain: 0.25, duration: 0.07 });
    } else {
      tone(c, { freq: 230, to: 90, type: 'triangle', gain: 0.22, duration: 0.09 });
      noiseBurst(c, { freq: 1700, q: 1.4, gain: 0.12, duration: 0.04 });
    }
    // Dramatic low punch + sharp checkmate ring
    tone(c, { freq: 146.83, to: 110, type: 'triangle', gain: 0.22, delay: 0.04, duration: 0.32 });
    tone(c, { freq: 659.25, type: 'triangle', gain: 0.14, delay: 0.05, duration: 0.22 });
    tone(c, { freq: 880, type: 'triangle', gain: 0.13, delay: 0.13, duration: 0.3 });
    tone(c, { freq: 1174.66, type: 'sine', gain: 0.1, delay: 0.2, duration: 0.4 });
  });
}

export function playPromote(withCapture = false) {
  play(c => {
    if (withCapture) {
      tone(c, { freq: 190, to: 70, type: 'triangle', gain: 0.28, duration: 0.11 });
      noiseBurst(c, { freq: 1350, q: 1.1, gain: 0.22, duration: 0.06 });
    } else {
      tone(c, { freq: 240, to: 110, type: 'triangle', gain: 0.16, duration: 0.07 });
    }
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(c, { freq: f, type: 'triangle', gain: 0.12, delay: 0.04 + i * 0.055, duration: 0.2 });
    });
  });
}

export function playStart() {
  play(c => {
    tone(c, { freq: 440, type: 'triangle', gain: 0.12, delay: 0, duration: 0.16 });
    tone(c, { freq: 587.33, type: 'triangle', gain: 0.14, delay: 0.1, duration: 0.26 });
  });
}

export function playWin() {
  play(c => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(c, { freq: f, type: 'triangle', gain: 0.15, delay: i * 0.09, duration: 0.35 });
    });
    tone(c, { freq: 1318.5, type: 'sine', gain: 0.09, delay: 0.36, duration: 0.55 });
  });
}

export function playLose() {
  play(c => {
    [392.0, 349.23, 311.13, 261.63].forEach((f, i) => {
      tone(c, { freq: f, type: 'triangle', gain: 0.13, delay: i * 0.11, duration: 0.3 });
    });
  });
}

export function playDraw() {
  play(c => {
    tone(c, { freq: 440, type: 'sine', gain: 0.13, delay: 0, duration: 0.24 });
    tone(c, { freq: 440, type: 'sine', gain: 0.12, delay: 0.18, duration: 0.28 });
  });
}

export function playStalemate() {
  play(c => {
    tone(c, { freq: 440, type: 'triangle', gain: 0.12, delay: 0, duration: 0.2 });
    tone(c, { freq: 392, type: 'triangle', gain: 0.12, delay: 0.14, duration: 0.2 });
    tone(c, { freq: 392, type: 'sine', gain: 0.11, delay: 0.28, duration: 0.32 });
  });
}

export function playTimeout() {
  play(c => {
    tone(c, { freq: 780, to: 620, type: 'square', gain: 0.07, delay: 0, duration: 0.11 });
    tone(c, { freq: 620, to: 440, type: 'square', gain: 0.07, delay: 0.13, duration: 0.16 });
  });
}

export function playAbort() {
  play(c => {
    tone(c, { freq: 320, to: 210, type: 'sine', gain: 0.12, duration: 0.16 });
  });
}

export function playLowTime() {
  play(c => {
    noiseBurst(c, { freq: 3200, q: 4.5, gain: 0.09, duration: 0.025 });
    tone(c, { freq: 920, to: 740, type: 'sine', gain: 0.08, duration: 0.045 });
  });
}

export function playPremove() {
  play(c => {
    tone(c, { freq: 340, to: 230, type: 'sine', gain: 0.08, duration: 0.05 });
  });
}

export function playIllegal() {
  play(c => {
    tone(c, { freq: 185, to: 140, type: 'sawtooth', gain: 0.06, delay: 0, duration: 0.08 });
    tone(c, { freq: 155, to: 115, type: 'sawtooth', gain: 0.06, delay: 0.085, duration: 0.09 });
  });
}

export function playFlip() {
  play(c => {
    noiseBurst(c, { freq: 1200, q: 1.4, gain: 0.08, delay: 0, duration: 0.05 });
    tone(c, { freq: 360, to: 520, type: 'triangle', gain: 0.06, delay: 0.01, duration: 0.07 });
  });
}

export function playNav() {
  play(c => {
    noiseBurst(c, { freq: 2100, q: 2.4, gain: 0.06, duration: 0.02 });
    tone(c, { freq: 310, to: 180, type: 'triangle', gain: 0.08, duration: 0.04 });
  });
}

export function playClick() {
  play(c => {
    tone(c, { freq: 520, to: 380, type: 'sine', gain: 0.06, duration: 0.04 });
  });
}

export function playNotify() {
  play(c => {
    tone(c, { freq: 587.33, type: 'sine', gain: 0.1, delay: 0, duration: 0.1 });
    tone(c, { freq: 880, type: 'sine', gain: 0.09, delay: 0.06, duration: 0.16 });
  });
}

export function playOffer() {
  play(c => {
    tone(c, { freq: 523.25, type: 'sine', gain: 0.1, delay: 0, duration: 0.14 });
    tone(c, { freq: 659.25, type: 'sine', gain: 0.1, delay: 0.1, duration: 0.18 });
  });
}

export function playMoveSound(san, bot = false) {
  if (!san) {
    playMove(bot);
    return;
  }
  const hasCapture = san.includes('x');
  const isMate = san.includes('#');
  const hasCheck = san.includes('+');
  const isPromo = san.includes('=');
  if (isMate) {
    playCheckmate(hasCapture);
  } else if (hasCheck) {
    playCheck(hasCapture);
  } else if (isPromo) {
    playPromote(hasCapture);
  } else if (san.startsWith('O-O')) {
    playCastle();
  } else if (hasCapture) {
    playCapture();
  } else {
    playMove(bot);
  }
}

export function playNotes(...notes) {
  play(c => {
    notes.forEach((f, i) => {
      tone(c, { freq: f, type: 'sine', gain: 0.12, delay: i * 0.12, duration: 0.15 });
    });
  });
}
