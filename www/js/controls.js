// Mobile & Browser Touch Controls, Keyboard Punch, HUD & Fullscreen Button
import { VERSION } from './config.js';

function isNativeApp() {
  return Boolean(
    window.Capacitor?.isNativePlatform?.() ||
    window.cordova ||
    navigator.userAgent.includes('wv') ||
    window.matchMedia('(display-mode: standalone)').matches
  );
}

export function initControls({ onMove, onPunch }) {
  // Version tag
  const verEl = document.getElementById('version-tag');
  if (verEl) verEl.textContent = `v${VERSION}`;

  // Fullscreen button (browser only, hidden in native app)
  const fsBtn = document.getElementById('btn-fullscreen');
  if (fsBtn) {
    if (isNativeApp()) {
      fsBtn.style.display = 'none';
    } else {
      fsBtn.addEventListener('click', async () => {
        try {
          if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
            if (screen.orientation?.lock) {
              await screen.orientation.lock('landscape').catch(() => {});
            }
          } else {
            await document.exitFullscreen();
          }
        } catch (_) {}
      });
    }
  }

  // Virtual Joystick (bottom-left, works with both touch and mouse)
  const joyBase = document.getElementById('joy-base');
  const joyKnob = document.getElementById('joy-knob');
  let joyActive = false;
  let joyId = null;

  const updateJoy = (clientX, clientY) => {
    const r = joyBase.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const maxR = r.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    const nx = dx / maxR;
    const nz = dy / maxR;
    if (Math.hypot(nx, nz) > 0.14) {
      onMove(nx, nz);
    } else {
      onMove(null, null);
    }
  };

  const resetJoy = () => {
    joyActive = false;
    joyId = null;
    joyKnob.style.transform = 'translate(0px, 0px)';
    onMove(null, null);
  };

  if (joyBase && joyKnob) {
    joyBase.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      joyActive = true;
      joyId = e.pointerId;
      joyBase.setPointerCapture(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });
    joyBase.addEventListener('pointermove', (e) => {
      if (!joyActive || e.pointerId !== joyId) return;
      e.preventDefault();
      updateJoy(e.clientX, e.clientY);
    });
    joyBase.addEventListener('pointerup', (e) => {
      if (e.pointerId === joyId) resetJoy();
    });
    joyBase.addEventListener('pointercancel', (e) => {
      if (e.pointerId === joyId) resetJoy();
    });
  }

  // Punch button (bottom-right)
  const punchBtn = document.getElementById('btn-punch');
  if (punchBtn) {
    const fire = (e) => {
      e.preventDefault();
      e.stopPropagation();
      punchBtn.classList.add('pressed');
      onPunch();
      setTimeout(() => punchBtn.classList.remove('pressed'), 140);
    };
    punchBtn.addEventListener('pointerdown', fire);
  }

  // Keyboard punch (Space / J / Z)
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ') {
      e.preventDefault();
      onPunch();
    }
  });

  // HUD updater
  const hpFill = document.getElementById('enemy-hp-fill');
  const koCount = document.getElementById('ko-count');
  const hitToast = document.getElementById('hit-toast');
  let toastTimer = null;

  return {
    setEnemyHp(hp, maxHp) {
      if (!hpFill) return;
      const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
      hpFill.style.width = `${pct}%`;
    },
    setKoCount(n) {
      if (koCount) koCount.textContent = String(n);
    },
    flashHit(text) {
      if (!hitToast) return;
      hitToast.textContent = text;
      hitToast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => hitToast.classList.remove('show'), 500);
    },
  };
}
