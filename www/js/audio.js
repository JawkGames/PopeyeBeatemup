// Papercraft Audio Manager:
// - Real Paper SFX (punch.mp3, ko.mp3, walk.mp3 sliced into individual steps with shuffle-bag)
// - Nautical Felt-Piano Music
// - 3-state sound toggle: 0 = All ON, 1 = Music OFF (SFX ON), 2 = All OFF
import { FeltPianoPlayer } from 'papercraft/lib/paper-music.js';

const PIRATE_COVE_SCORE = {
  bpm: 96,
  gain: 0.42,
  bars: [
    {
      beats: 4,
      chord: [50, 57, 62],
      bass: [[0, 38], [2, 45]],
      melody: [[0, 62], [1, 66], [2, 69], [3, 66]],
    },
    {
      beats: 4,
      chord: [55, 59, 62],
      bass: [[0, 43], [2, 47]],
      melody: [[0, 71], [1.5, 69], [2.5, 67], [3.5, 66]],
    },
    {
      beats: 4,
      chord: [57, 61, 64],
      bass: [[0, 45], [2, 40]],
      melody: [[0, 64], [1, 67], [2, 69], [3, 64]],
    },
    {
      beats: 4,
      chord: [50, 54, 57],
      bass: [[0, 38], [2, 45]],
      melody: [[0, 66], [1.5, 64], [2.5, 62]],
    },
  ],
};

// Detect individual footstep slices [startSec, durSec] inside walk.mp3
function sliceSteps(audioBuffer) {
  const sr = audioBuffer.sampleRate;
  const ch = audioBuffer.getChannelData(0);
  const win = Math.max(1, Math.floor(sr * 0.02)); // 20 ms window
  const energies = [];
  let maxE = 0;

  for (let i = 0; i < ch.length; i += win) {
    let sum = 0;
    const end = Math.min(ch.length, i + win);
    for (let j = i; j < end; j++) sum += ch[j] * ch[j];
    const rms = Math.sqrt(sum / (end - i));
    energies.push(rms);
    if (rms > maxE) maxE = rms;
  }

  const thresh = Math.max(0.015, maxE * 0.14);
  const slices = [];
  let inStep = false;
  let startIdx = 0;
  let quietCount = 0;

  for (let i = 0; i < energies.length; i++) {
    if (!inStep) {
      if (energies[i] >= thresh) {
        inStep = true;
        startIdx = Math.max(0, i - 1);
        quietCount = 0;
      }
    } else {
      if (energies[i] < thresh * 0.55) {
        quietCount++;
        if (quietCount >= 6) { // 120 ms quiet -> end of step
          const startSec = (startIdx * win) / sr;
          const endSec = Math.min(audioBuffer.duration, ((i - 3) * win) / sr);
          if (endSec - startSec >= 0.06) {
            slices.push([startSec, Math.min(0.45, endSec - startSec)]);
          }
          inStep = false;
        }
      } else {
        quietCount = 0;
      }
    }
  }
  if (inStep) {
    const startSec = (startIdx * win) / sr;
    const dur = Math.min(0.45, audioBuffer.duration - startSec);
    if (dur >= 0.06) slices.push([startSec, dur]);
  }

  // Fallback: evenly split into 6 steps if detection found < 2
  if (slices.length < 2) {
    const n = 6;
    const seg = audioBuffer.duration / n;
    for (let k = 0; k < n; k++) slices.push([k * seg, Math.min(0.4, seg)]);
  }
  return slices;
}

export function createAudio() {
  const music = new FeltPianoPlayer(PIRATE_COVE_SCORE);
  let ctx = null;
  let unlocked = false;
  // 0 = All ON, 1 = Music OFF (SFX ON), 2 = All OFF
  let mode = 0;

  const buffers = { punch: null, ko: null, walk: null };
  let stepSlices = [];
  let stepBag = [];

  const ensureCtx = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  const loadBuffer = async (key, url) => {
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      const c = ensureCtx();
      const decoded = await c.decodeAudioData(arr);
      buffers[key] = decoded;
      if (key === 'walk') {
        stepSlices = sliceSteps(decoded);
        stepBag = [];
      }
    } catch (_) {}
  };

  const nextStepSlice = () => {
    if (!stepSlices.length) return null;
    if (!stepBag.length) {
      stepBag = stepSlices.map((_, i) => i);
      for (let i = stepBag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [stepBag[i], stepBag[j]] = [stepBag[j], stepBag[i]];
      }
    }
    return stepSlices[stepBag.pop()];
  };

  const playOneShot = (key, url, gainVal = 0.9, rate = 1.0) => {
    if (mode === 2) return;
    const c = ensureCtx();
    if (buffers[key]) {
      const src = c.createBufferSource();
      src.buffer = buffers[key];
      src.playbackRate.value = rate;
      const g = c.createGain();
      g.gain.value = gainVal;
      src.connect(g).connect(c.destination);
      src.start(0);
    } else {
      const a = new Audio(url);
      a.volume = Math.min(1, gainVal);
      a.playbackRate = rate;
      a.play().catch(() => {});
    }
  };

  const unlock = () => {
    const c = ensureCtx();
    if (!unlocked) {
      unlocked = true;
      music.unlock(c);
      if (mode === 0) music.start();
      loadBuffer('punch', './sfx/punch.mp3');
      loadBuffer('ko', './sfx/ko.mp3');
      loadBuffer('walk', './sfx/walk.mp3');
    }
  };

  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });

  return {
    unlock,
    getMode: () => mode,
    cycleMode() {
      mode = (mode + 1) % 3;
      const musicOff = mode !== 0;
      music.setMuted(musicOff);
      if (!musicOff && unlocked && !music.running) music.start();
      return mode;
    },
    playStep() {
      if (mode === 2) return;
      unlock();
      if (!buffers.walk) return;
      const slice = nextStepSlice();
      if (!slice) return;
      const [offset, dur] = slice;
      const c = ensureCtx();
      const src = c.createBufferSource();
      src.buffer = buffers.walk;
      src.playbackRate.value = 0.95 + Math.random() * 0.1;
      const g = c.createGain();
      g.gain.value = 0.85;
      src.connect(g).connect(c.destination);
      src.start(0, offset, dur);
    },
    punchSwing() {
      if (mode === 2) return;
      unlock();
      playOneShot('punch', './sfx/punch.mp3', 0.85, 0.96 + Math.random() * 0.08);
    },
    punchHit() {
      if (mode === 2) return;
      unlock();
      playOneShot('punch', './sfx/punch.mp3', 1.0, 0.9 + Math.random() * 0.1);
    },
    enemyKo() {
      if (mode === 2) return;
      unlock();
      playOneShot('ko', './sfx/ko.mp3', 1.0, 1.0);
    },
  };
}
