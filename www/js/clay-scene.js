// "Popeye Claymation Beat 'Em Up: a stop-motion plasticine pirate beach brawl on twos."
import { COMBAT_CFG } from './config.js';
import { buildClayPopeye, buildClayPirate } from './clay-characters.js';
import { initControls } from './controls.js';
import { createAudio } from './audio.js';

export const meta = {
  size: [1280, 720],
  fps: 12,
  seconds: 12,
  loop: false,
  still: 0,
  light: 'morning',
  set: { backdrop: 0xd8ebe8, size: 18, sweep: false },
  lens: { focus: 0.48, band: 0.26, blur: 1.8, vignette: 0.22 },
};

const ARENA = { x0: -6.8, x1: 6.8, z0: -2.2, z1: 3.0 };

export function build({ THREE, kit, scene, camera, set, aspect }) {
  const { sd, op, piece, clay } = kit;
  set.backdrop.visible = false;
  scene.background = new THREE.Color(0xcde5e2);
  scene.fog = new THREE.Fog(0xcde5e2, 16, 30);

  // ---- 1. Clay Beach Floor & Turquoise Sea ----
  const sandMat = clay(0xe5cfa0, { scale: 2.2, detail: 1.2, prints: 0.35, shine: 0.08 });
  const sandGeo = new THREE.PlaneGeometry(34, 16, 48, 24).rotateX(-Math.PI / 2);
  const posAttr = sandGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const bump = Math.sin(x * 0.6) * Math.cos(z * 0.7) * 0.045 + Math.sin(x * 1.9 + z * 1.5) * 0.018;
    posAttr.setY(i, bump);
  }
  sandGeo.computeVertexNormals();
  const sandMesh = new THREE.Mesh(sandGeo, sandMat);
  sandMesh.position.set(0, 0, 2.2);
  sandMesh.receiveShadow = true;
  scene.add(sandMesh);

  // Turquoise plasticine sea behind the beach
  const seaMat = clay(0x4ca6a8, { scale: 2.4, detail: 1.3, prints: 0.25, shine: 0.35 });
  const seaMesh = new THREE.Mesh(new THREE.PlaneGeometry(36, 16, 32, 16).rotateX(-Math.PI / 2), seaMat);
  seaMesh.position.set(0, -0.06, -9.5);
  seaMesh.receiveShadow = true;
  scene.add(seaMesh);

  // Rolled cream clay foam line along the shore
  const foamPts = [];
  for (let x = -11; x <= 11; x += 1.4) {
    foamPts.push([x, 0.04, -3.1 + Math.sin(x * 0.45) * 0.35]);
  }
  const foam = piece(
    sd.coil(foamPts, 0.16, 0.14),
    [-11.5, -0.2, -4.0, 11.5, 0.35, -2.2],
    0xf5ecd8,
    { seed: 70, lumps: 0.8, dents: 2, detail: 10, floor: null }
  );
  scene.add(foam);

  // ---- 2. Sculpted Clay Beach & Pirate Props (sculpted once, cloned around set) ----
  const palmProto = new THREE.Group();
  const trunk = piece(
    sd.coil([[0, 0, 0], [0.15, 1.1, -0.05], [0.35, 2.2, 0.05]], 0.16, 0.11),
    [-0.3, -0.1, -0.35, 0.65, 2.4, 0.35],
    0x8c5f3c,
    { seed: 71, lumps: 0.9, dents: 3, detail: 14 }
  );
  palmProto.add(trunk);
  const crown = piece(
    op.blend(0.08,
      sd.ellipsoid(0.35, 2.35, 0.05, 0.72, 0.22, 0.28),
      sd.ellipsoid(0.35, 2.35, 0.05, 0.28, 0.22, 0.72),
      sd.ellipsoid(0.35, 2.5, 0.05, 0.35, 0.2, 0.35)
    ),
    [-0.5, 2.0, -0.8, 1.2, 2.85, 0.9],
    0x5d8d4a,
    { seed: 72, lumps: 0.9, dents: 3, detail: 14, floor: null }
  );
  palmProto.add(crown);

  for (const [px, pz, ry, sc] of [
    [-6.6, -2.5, 0.4, 1.1],
    [6.4, -2.6, -0.8, 1.15],
    [-8.5, 1.2, 1.2, 1.0],
    [8.2, 1.0, -1.5, 1.05],
  ]) {
    const p = palmProto.clone();
    p.position.set(px, 0, pz);
    p.rotation.y = ry;
    p.scale.setScalar(sc);
    scene.add(p);
  }

  // Clay Pirate Barrel
  const barrelProto = piece(
    op.blend(0.04,
      sd.cylinder(0, 0.36, 0, 0.28, 0.36, 0.08),
      sd.ellipsoid(0, 0.36, 0, 0.32, 0.34, 0.32)
    ),
    [-0.4, -0.05, -0.4, 0.4, 0.8, 0.4],
    0x945d36,
    { seed: 73, lumps: 0.7, dents: 2, detail: 16 }
  );
  for (const [bx, bz, ry] of [[-5.2, -2.2, 0.2], [4.9, -2.3, -0.4], [-7.2, 2.6, 0.8]]) {
    const b = barrelProto.clone();
    b.position.set(bx, 0, bz);
    b.rotation.y = ry;
    scene.add(b);
  }

  // Clay Beach Rock
  const rockProto = piece(
    op.blend(0.1,
      sd.ellipsoid(0, 0.22, 0, 0.55, 0.32, 0.42),
      sd.sphere(0.32, 0.18, 0.1, 0.26)
    ),
    [-0.65, -0.05, -0.55, 0.7, 0.65, 0.55],
    0xa69b88,
    { seed: 74, lumps: 1.0, dents: 3, detail: 14 }
  );
  for (const [rx, rz, ry, sc] of [[-2.4, -2.6, 0.5, 1.0], [2.8, -2.7, -0.6, 0.9], [6.8, 2.7, 1.1, 1.1]]) {
    const r = rockProto.clone();
    r.position.set(rx, 0, rz);
    r.rotation.y = ry;
    r.scale.setScalar(sc);
    scene.add(r);
  }

  // ---- 3. Characters: Clay Popeye & Clay Pirate ----
  const popeye = buildClayPopeye({ THREE, kit });
  popeye.position.set(-2.2, 0, 0.6);
  popeye.rotation.y = Math.PI / 2;
  scene.add(popeye);

  const pirate = buildClayPirate({ THREE, kit });
  pirate.position.set(2.4, 0, 0.5);
  pirate.rotation.y = -Math.PI / 2;
  scene.add(pirate);

  // ---- 4. Input, Audio & Combat State ----
  const audio = createAudio();
  const soundBtn = document.getElementById('btn-sound');
  const SOUND_LABELS = ['🔊 Ses + Müzik', '🔉 Sadece Efekt', '🔇 Sessiz'];
  if (soundBtn) {
    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      soundBtn.textContent = SOUND_LABELS[audio.cycleMode()];
    });
  }

  const keys = new Set();
  window.addEventListener('keydown', (e) => keys.add(e.code));
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  let joyVec = [0, 0];
  let punchCooldown = 0;
  let heroWalked = 0;
  let lastStepIdx = 0;

  const enemy = {
    hp: COMBAT_CFG.enemyMaxHp,
    vx: 0,
    vz: 0,
    walked: 0,
    hitTimer: 0,
    ko: false,
    respawnTimer: 0,
    koCount: 0,
  };

  const hud = initControls({
    onMove: (x, z) => {
      joyVec = x == null ? [0, 0] : [x, z];
    },
    onPunch: () => {
      if (punchCooldown > 0) return;
      punchCooldown = COMBAT_CFG.punchCooldown;
      popeye.userData.triggerPunch(COMBAT_CFG.punchDuration);
      audio.punchSwing();

      if (enemy.ko) return;
      const dx = pirate.position.x - popeye.position.x;
      const dz = pirate.position.z - popeye.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 1.95) {
        popeye.rotation.y = Math.atan2(dx, dz);
        enemy.hp = Math.max(0, enemy.hp - COMBAT_CFG.punchDamage);
        enemy.hitTimer = 0.28;
        const nx = dist > 0.01 ? dx / dist : 1;
        const nz = dist > 0.01 ? dz / dist : 0;
        enemy.vx = nx * 5.2;
        enemy.vz = nz * 5.2;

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

  // Camera framing
  const fit = (a) => {
    kit.frame(camera, a, {
      target: [popeye.position.x * 0.45, 0.7, 0.2],
      dir: [0, 0.62, 1.0],
      width: 11.5,
      height: 6.4,
    });
  };
  fit(aspect);

  // ---- 5. Stop-Motion Game Update (12 fps on twos) ----
  let lastT = 0;
  return {
    resize: fit,
    update(t) {
      const dt = Math.min(0.12, Math.max(0.01, t - lastT || 1 / 12));
      lastT = t;

      if (punchCooldown > 0) punchCooldown = Math.max(0, punchCooldown - dt);

      // Hero movement (keyboard + touch joystick)
      let mx = joyVec[0];
      let mz = joyVec[1];
      if (keys.has('ArrowLeft') || keys.has('KeyA')) mx -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) mx += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW')) mz -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) mz += 1;

      const mLen = Math.hypot(mx, mz);
      let speed01 = 0;
      if (mLen > 0.05) {
        const nx = mx / Math.max(1, mLen);
        const nz = mz / Math.max(1, mLen);
        const speed = 3.8;
        popeye.position.x = Math.max(ARENA.x0, Math.min(ARENA.x1, popeye.position.x + nx * speed * dt));
        popeye.position.z = Math.max(ARENA.z0, Math.min(ARENA.z1, popeye.position.z + nz * speed * dt));
        popeye.rotation.y = Math.atan2(nx, nz);
        const stepDist = Math.hypot(nx, nz) * speed * dt;
        heroWalked += stepDist;
        speed01 = 1;

        const stepIdx = Math.floor(heroWalked / 0.85);
        if (stepIdx > lastStepIdx) {
          lastStepIdx = stepIdx;
          audio.playStep();
        }
      }
      popeye.userData.updateAnim(dt, heroWalked, speed01);

      // Pirate AI & KO physics
      const pBody = pirate.userData.body;
      if (enemy.ko) {
        pBody.rotation.x += (-Math.PI / 2 - pBody.rotation.x) * Math.min(1, dt * 8);
        enemy.respawnTimer -= dt;
        if (enemy.respawnTimer <= 0) {
          const sx = popeye.position.x > 0 ? -4.5 : 4.5;
          pirate.position.set(sx, 0, popeye.position.z);
          enemy.hp = COMBAT_CFG.enemyMaxHp;
          enemy.ko = false;
          enemy.hitTimer = 0;
          enemy.vx = 0;
          enemy.vz = 0;
          pBody.rotation.x = 0;
          hud.setEnemyHp(enemy.hp, COMBAT_CFG.enemyMaxHp);
        }
      } else {
        const tilt = enemy.hitTimer > 0 ? -0.45 : 0;
        pBody.rotation.x += (tilt - pBody.rotation.x) * Math.min(1, dt * 10);
        if (enemy.hitTimer > 0) enemy.hitTimer = Math.max(0, enemy.hitTimer - dt);

        if (Math.hypot(enemy.vx, enemy.vz) > 0.05) {
          pirate.position.x = Math.max(ARENA.x0, Math.min(ARENA.x1, pirate.position.x + enemy.vx * dt));
          pirate.position.z = Math.max(ARENA.z0, Math.min(ARENA.z1, pirate.position.z + enemy.vz * dt));
          enemy.vx *= Math.pow(0.05, dt);
          enemy.vz *= Math.pow(0.05, dt);
        }

        const dx = popeye.position.x - pirate.position.x;
        const dz = popeye.position.z - pirate.position.z;
        const dist = Math.hypot(dx, dz);
        if (enemy.hitTimer <= 0 && dist > 1.35) {
          const es = 1.9 * dt;
          pirate.position.x += (dx / dist) * es;
          pirate.position.z += (dz / dist) * es;
          enemy.walked += es;
          pirate.userData.animateWalk(enemy.walked, 1);
        } else {
          pirate.userData.animateWalk(enemy.walked, 0);
        }
        pirate.rotation.y = Math.atan2(dx, dz);
      }

      // Gentle camera follow on twos
      camera.lookAt(popeye.position.x * 0.35, 0.7, 0.2);
    },
  };
}
