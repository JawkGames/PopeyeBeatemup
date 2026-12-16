// Popeye Papercraft Beat 'Em Up — Main Scene & Combat Loop
import { createHarness } from './harness.js';
import { PALETTE as C, WORLD_CFG, COMBAT_CFG } from './config.js';
import { buildBeachWorld } from './world.js';
import { createPopeye, createPirateEnemy } from './characters.js';
import { initControls } from './controls.js';
import { createAudio } from './audio.js';

// 1. Create Papercraft 3D Harness
const H = createHarness({
  ground: C.sand,
  view: { pitch: 44, dist: 54, target: [1, 1.4, -1.5] },
  bounds: WORLD_CFG.bounds,
  walkArea: WORLD_CFG.walkArea,
  camBox: WORLD_CFG.camBox,
  subject: WORLD_CFG.heroStart,
  play: true,
  light: {
    key: '#ffe2b8',
    keyIntensity: 3.1,
    fill: '#f5e2c6',
    fillIntensity: 0.85,
    leak: '#9c6230',
  },
  lens: {
    haze: '#e0cfa6',
    focusBand: 0.34,
    maxBlur: 14,
  },
});

// 2. Build Beach & Pirate Cove World
buildBeachWorld(H);

// 3. Create Popeye (Hero)
const popeyeDoll = createPopeye(H);
const heroHandle = H.popup(null, null, {
  node: popeyeDoll,
  height: 3.2,
  x: WORLD_CFG.heroStart[0],
  z: WORLD_CFG.heroStart[1],
  sway: 0.12,
  scale: 1.25,
});
let lastStepIdx = 0;
H.setHero(heroHandle, {
  stride: (walked, speed01) => {
    popeyeDoll.userData.stride(walked, speed01);
    const stepIdx = Math.floor(walked / 1.55);
    if (stepIdx > lastStepIdx) {
      lastStepIdx = stepIdx;
      audio.playStep();
    }
  },
  steps: false,
});

// 4. Create Pirate Enemy
const pirateDoll = createPirateEnemy(H);
const pirateHandle = H.popup(null, null, {
  node: pirateDoll,
  height: 3.2,
  x: WORLD_CFG.enemyStart[0],
  z: WORLD_CFG.enemyStart[1],
  sway: 0.12,
  scale: 1.25,
});

const enemy = {
  pos: new H.THREE.Vector3(WORLD_CFG.enemyStart[0], 0, WORLD_CFG.enemyStart[1]),
  vel: new H.THREE.Vector3(0, 0, 0),
  hp: COMBAT_CFG.enemyMaxHp,
  walked: 0,
  hitTimer: 0,
  ko: false,
  respawnTimer: 0,
  koCount: 0,
};

let punchCooldown = 0;
const audio = createAudio();

// Sound 3-state toggle button (0: All ON, 1: Music OFF / SFX ON, 2: All OFF)
const soundBtn = document.getElementById('btn-sound');
const SOUND_LABELS = ['🔊 Ses + Müzik', '🔉 Sadece Efekt', '🔇 Sessiz'];
if (soundBtn) {
  soundBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const m = audio.cycleMode();
    soundBtn.textContent = SOUND_LABELS[m];
  });
}

// 5. Controls & HUD
const hud = initControls({
  onMove: (x, z) => {
    window.__papercraft?.steer(x, z);
  },
  onPunch: () => {
    if (punchCooldown > 0) return;
    punchCooldown = COMBAT_CFG.punchCooldown;
    popeyeDoll.userData.triggerPunch();
    audio.punchSwing();

    if (enemy.ko) return;
    const hp = heroHandle.group.position;
    const dx = enemy.pos.x - hp.x;
    const dz = enemy.pos.z - hp.z;
    const dist = Math.hypot(dx, dz);

    if (dist <= COMBAT_CFG.punchRange) {
      // Face the enemy when landing a punch
      heroHandle.group.rotation.y = Math.atan2(dx, dz);

      enemy.hp = Math.max(0, enemy.hp - COMBAT_CFG.punchDamage);
      enemy.hitTimer = 0.26;
      const nx = dist > 0.01 ? dx / dist : 1;
      const nz = dist > 0.01 ? dz / dist : 0;
      enemy.vel.set(nx * COMBAT_CFG.knockbackForce * 4.5, 0, nz * COMBAT_CFG.knockbackForce * 4.5);

      hud.setEnemyHp(enemy.hp, COMBAT_CFG.enemyMaxHp);
      hud.flashHit(enemy.hp <= 0 ? 'KO!' : 'BAM!');

      if (enemy.hp <= 0) {
        enemy.ko = true;
        enemy.respawnTimer = COMBAT_CFG.enemyRespawnDelay;
        enemy.koCount += 1;
        hud.setKoCount(enemy.koCount);
        audio.enemyKo();
      } else {
        audio.punchHit();
      }
    }
  },
});

// 6. Per-frame Combat & Pirate AI Step
H.onStep((t, dt) => {
  if (punchCooldown > 0) punchCooldown = Math.max(0, punchCooldown - dt);
  popeyeDoll.userData.updatePunch(dt);

  const hp = heroHandle.group.position;
  const pGroup = pirateHandle.group;
  const pBody = pirateDoll.userData.body;

  if (enemy.ko) {
    // Fold flat on the beach like a knocked-over paper cutout!
    pBody.rotation.x += (-Math.PI / 2 - pBody.rotation.x) * Math.min(1, dt * 10);
    enemy.respawnTimer -= dt;
    if (enemy.respawnTimer <= 0) {
      // Respawn on the opposite side of the beach
      const spawnX = hp.x > 0 ? Math.max(WORLD_CFG.walkArea.x0 + 4, hp.x - 12) : Math.min(WORLD_CFG.walkArea.x1 - 4, hp.x + 12);
      const spawnZ = Math.max(WORLD_CFG.walkArea.z0 + 2, Math.min(WORLD_CFG.walkArea.z1 - 2, hp.z));
      enemy.pos.set(spawnX, 0, spawnZ);
      enemy.vel.set(0, 0, 0);
      enemy.hp = COMBAT_CFG.enemyMaxHp;
      enemy.ko = false;
      enemy.hitTimer = 0;
      hud.setEnemyHp(enemy.hp, COMBAT_CFG.enemyMaxHp);
    }
  } else {
    // Stand upright (or tilt back briefly on hit)
    const targetTilt = enemy.hitTimer > 0 ? -0.42 : 0;
    pBody.rotation.x += (targetTilt - pBody.rotation.x) * Math.min(1, dt * 14);
    if (enemy.hitTimer > 0) enemy.hitTimer = Math.max(0, enemy.hitTimer - dt);

    // Apply knockback velocity with damping
    if (enemy.vel.lengthSq() > 0.01) {
      H.walk.move(enemy.pos, enemy.vel.x * dt, enemy.vel.z * dt);
      enemy.vel.multiplyScalar(Math.pow(0.04, dt));
    }

    // Chase Popeye when not stunned
    const dx = hp.x - enemy.pos.x;
    const dz = hp.z - enemy.pos.z;
    const dist = Math.hypot(dx, dz);

    if (enemy.hitTimer <= 0 && dist > COMBAT_CFG.enemyStopDist) {
      const step = COMBAT_CFG.enemySpeed * dt;
      const mx = (dx / dist) * step;
      const mz = (dz / dist) * step;
      const x0 = enemy.pos.x;
      const z0 = enemy.pos.z;
      H.walk.move(enemy.pos, mx, mz);
      const moved = Math.hypot(enemy.pos.x - x0, enemy.pos.z - z0);
      enemy.walked += moved;
      pirateDoll.userData.animateWalk(enemy.walked, Math.min(1, moved / Math.max(0.001, step)));
    } else {
      pirateDoll.userData.animateWalk(enemy.walked, 0);
    }

    // Face Popeye
    const targetYaw = Math.atan2(dx, dz);
    let diff = targetYaw - pGroup.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    pGroup.rotation.y += diff * Math.min(1, dt * 8);
  }

  // Clamp enemy inside walkable beach
  enemy.pos.x = Math.max(WORLD_CFG.walkArea.x0, Math.min(WORLD_CFG.walkArea.x1, enemy.pos.x));
  enemy.pos.z = Math.max(WORLD_CFG.walkArea.z0, Math.min(WORLD_CFG.walkArea.z1, enemy.pos.z));
  pGroup.position.set(enemy.pos.x, enemy.pos.y + 0.02, enemy.pos.z);
});

H.start();
