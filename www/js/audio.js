// Papercraft Audio Manager: Real Paper SFX (punch.mp3, ko.mp3, walk.mp3) + Nautical Felt-Piano Music
import { FeltPianoPlayer } from 'papercraft/lib/paper-music.js';

// Warm nautical storybook score (4-bar loop in D major, sea-shanty lilt)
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

export function createAudio() {
  const music = new FeltPianoPlayer(PIRATE_COVE_SCORE);
  let ctx = null;
  let unlocked = false;
  let muted = false;

  const buffers = { punch: null, ko: null };
  const walkEl = new Audio('./sfx/walk.mp3');
  walkEl.loop = true;
  walkEl.volume = 0.7;
  let isWalking = false;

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
      buffers[key] = await c.decodeAudioData(arr);
    } catch (_) {}
  };

  const playOneShot = (key, url, gainVal = 0.9, rate = 1.0) => {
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
      if (!muted) music.start();
      loadBuffer('punch', './sfx/punch.mp3');
      loadBuffer('ko', './sfx/ko.mp3');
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
      if (muted) {
        walkEl.pause();
      } else if (unlocked) {
        if (!music.running) music.start();
        if (isWalking) walkEl.play().catch(() => {});
      }
      return muted;
    },
    setWalking(active) {
      if (active === isWalking) return;
      isWalking = active;
      if (muted || !unlocked) return;
      if (active) {
        walkEl.play().catch(() => {});
      } else {
        walkEl.pause();
      }
    },
    punchSwing() {
      if (muted) return;
      unlock();
      playOneShot('punch', './sfx/punch.mp3', 0.85, 0.96 + Math.random() * 0.08);
    },
    punchHit() {
      if (muted) return;
      unlock();
      playOneShot('punch', './sfx/punch.mp3', 1.0, 0.9 + Math.random() * 0.1);
    },
    enemyKo() {
      if (muted) return;
      unlock();
      playOneShot('ko', './sfx/ko.mp3', 1.0, 1.0);
    },
  };
}
