// Papercraft Audio Manager: Crisp Paper Foley (punch/hit/KO) + Nautical Felt-Piano Music
import { PaperSound } from 'papercraft/lib/paper-sound.js';
import { FeltPianoPlayer } from 'papercraft/lib/paper-music.js';

// Warm nautical storybook score (4-bar loop in D major, sea-shanty lilt)
const PIRATE_COVE_SCORE = {
  bpm: 96,
  gain: 0.52,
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

export function createAudio() {
  const sfx = new PaperSound({ minSpacing: 0.05 });
  const music = new FeltPianoPlayer(PIRATE_COVE_SCORE);
  let ctx = null;
  let unlocked = false;
  let muted = false;
  let punchBuf = null;

  const ensureCtx = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  // Preload user's punch.mp3 into Web Audio buffer for instant zero-latency playback
  const loadPunchSfx = async () => {
    try {
      const res = await fetch('./sfx/punch.mp3');
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      const c = ensureCtx();
      punchBuf = await c.decodeAudioData(arr);
    } catch (_) {}
  };

  const playPunchFile = (gainVal = 0.85, rate = 1.0) => {
    const c = ensureCtx();
    if (punchBuf) {
      const src = c.createBufferSource();
      src.buffer = punchBuf;
      src.playbackRate.value = rate;
      const g = c.createGain();
      g.gain.value = gainVal;
      src.connect(g).connect(c.destination);
      src.start(0);
    } else {
      const a = new Audio('./sfx/punch.mp3');
      a.volume = Math.min(1, gainVal);
      a.playbackRate = rate;
      a.play().catch(() => {});
    }
  };

  // Filtered noise burst for audible paper-whoosh / cardboard-thud
  const playNoiseBurst = ({ freq = 600, q = 1.2, dur = 0.11, gain = 0.35, pitchDrop = 0.5 }) => {
    const c = ensureCtx();
    const now = c.currentTime;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 1.8);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;

    const filt = c.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(freq, now);
    filt.frequency.exponentialRampToValueAtTime(Math.max(80, freq * pitchDrop), now + dur);
    filt.Q.value = q;

    const g = c.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filt).connect(g).connect(c.destination);
    src.start(now);
  };

  const unlock = () => {
    const c = ensureCtx();
    if (!unlocked) {
      unlocked = true;
      sfx.unlock();
      music.unlock(c);
      if (!muted) music.start();
      loadPunchSfx();
    }
  };

  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });

  return {
    unlock,
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      music.setMuted(muted);
      if (!muted && unlocked && !music.running) music.start();
      return muted;
    },
    punchSwing() {
      if (muted) return;
      unlock();
      playPunchFile(0.75, 0.96 + Math.random() * 0.08);
    },
    punchHit() {
      if (muted) return;
      unlock();
      playPunchFile(1.0, 0.92 + Math.random() * 0.1);
    },
    enemyKo() {
      if (muted) return;
      unlock();
      playPunchFile(1.0, 0.84);
      music.chime([62, 66, 69, 74], { vel: 0.24, step: 0.06 });
    },
  };
}
