// 3D Papercraft Characters: Popeye (Hero) & Pirate Enemy
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { PALETTE as C, COMBAT_CFG } from './config.js';

const D = P2.draw2;

function createCardHelper(H, T = 0.05) {
  return ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent, back = 'mirror', name = '' } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [] });
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.name = name;
    parent.add(m);
    return m;
  };
}

const plainBack = (col) => (P) => {
  P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.1), 0.5);
  P.innerShade(P2.shade(col, -0.5), { alpha: 0.25, blurPx: 8 });
};

/**
 * Popeye 3D Paper Model:
 * - Navy sailor shirt with red collar & gold buttons
 * - Chunky Popeye forearms with anchor tattoos
 * - Iconic jaw, squint eye, corncob pipe & white sailor cap
 * - Supports walking stride + right-arm punch animation
 */
export function createPopeye(H) {
  const g = new H.THREE.Group();
  const body = new H.THREE.Group();
  g.add(body);

  const card = createCardHelper(H, 0.05);
  const PROFILE = -Math.PI / 2;

  // Torso (Navy sailor shirt + red collar)
  const torsoFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.navy);
    D.rect(gg, -0.44, 0, 0.88, 1.24, 0.2);
    // Red sailor collar
    gg.fillStyle = ink(C.popeyeRed);
    D.poly(gg, [[-0.36, 1.24], [0.36, 1.24], [0.16, 0.94], [-0.16, 0.94]]);
    // Gold buttons
    gg.fillStyle = ink(C.gold, 'print');
    D.ell(gg, -0.14, 0.72, 0.05, 0.05);
    D.ell(gg, 0.14, 0.72, 0.05, 0.05);
    D.ell(gg, -0.14, 0.44, 0.05, 0.05);
    D.ell(gg, 0.14, 0.44, 0.05, 0.05);
    // Belt
    gg.fillStyle = ink(C.pirateDark, 'print');
    D.rect(gg, -0.44, 0.06, 0.88, 0.12);
    gg.fillStyle = ink(C.gold, 'print');
    D.rect(gg, -0.1, 0.05, 0.2, 0.14, 0.03);
  }, { w: 0.96, h: 1.32, name: 'popeye-torso' });
  card(torsoFront, 501, { y: 0.82, z: 0, parent: body, back: plainBack(C.navy), name: 'torso' });

  const torsoSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.navyLight);
    D.rect(gg, -0.22, 0, 0.44, 1.2, 0.15);
    gg.fillStyle = ink(C.popeyeRed, 'print');
    D.rect(gg, -0.22, 1.0, 0.44, 0.2);
  }, { w: 0.5, h: 1.25, name: 'popeye-torso-side' });
  card(torsoSide, 502, { y: 0.84, z: -0.28, ry: PROFILE, parent: body, name: 'torso-side' });

  // Legs (Navy bell-bottoms + dark boots)
  const legPiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.navyLight);
    D.rect(gg, -0.13, 0.2, 0.26, 0.78, 0.06);
    gg.fillStyle = ink(C.pirateDark);
    D.rect(gg, -0.15, 0, 0.3, 0.24, 0.08);
  }, { w: 0.36, h: 1.0, name: 'popeye-leg' });

  const legs = [-0.22, 0.22].map((lx, i) => {
    const hip = new H.THREE.Group();
    hip.position.set(lx, 0.92, -0.14);
    body.add(hip);
    card(legPiece, 510 + i, { y: -0.94, parent: hip, name: `leg-${i}` });
    return hip;
  });

  // Head (Popeye chin, squint eye, pipe)
  const facePiece = P2.drawnPiece((gg, ink) => {
    // Big Popeye jaw & face
    gg.fillStyle = ink(C.skin);
    D.ell(gg, 0, 0.42, 0.38, 0.4);
    D.rect(gg, -0.32, 0.08, 0.64, 0.34, 0.14);
    // Eyes (classic squint on one side)
    gg.fillStyle = ink(C.ink, 'print');
    D.ell(gg, -0.13, 0.46, 0.045, 0.055);
    D.rect(gg, 0.06, 0.45, 0.14, 0.035);
    // Nose
    gg.fillStyle = ink(P2.shade(C.skin, -0.18), 'print');
    D.ell(gg, 0, 0.35, 0.07, 0.055);
    // Mouth + Corncob pipe sticking to side
    gg.fillStyle = ink(C.ink, 'print');
    D.rect(gg, -0.14, 0.2, 0.26, 0.04);
    gg.fillStyle = ink(C.pipe);
    D.rect(gg, 0.1, 0.18, 0.34, 0.06, 0.02);
    D.rect(gg, 0.36, 0.18, 0.14, 0.2, 0.04);
  }, { w: 1.05, h: 0.88, name: 'popeye-face' });
  card(facePiece, 504, { y: 1.98, z: 0.08, parent: body, back: plainBack(C.skin), name: 'face' });

  // White Sailor Cap
  const capPiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.cream);
    D.ell(gg, 0, 0.22, 0.42, 0.22);
    gg.fillStyle = ink(C.navy);
    D.rect(gg, -0.38, 0, 0.76, 0.14, 0.04);
    gg.fillStyle = ink(C.gold, 'print');
    D.ell(gg, 0, 0.07, 0.05, 0.04);
  }, { w: 0.9, h: 0.5, name: 'popeye-cap' });
  card(capPiece, 505, { y: 2.66, z: 0.15, parent: body, back: plainBack(C.cream), name: 'cap' });

  // Chunky Popeye Forearms & Fists (left & right shoulder pivots)
  const armPiece = P2.drawnPiece((gg, ink) => {
    // Upper sleeve
    gg.fillStyle = ink(C.navy);
    D.rect(gg, -0.13, 0.62, 0.26, 0.34, 0.08);
    // Huge Popeye forearm
    gg.fillStyle = ink(C.skin);
    D.ell(gg, 0, 0.36, 0.24, 0.32);
    // Anchor mark on forearm
    gg.fillStyle = ink(C.navy, 'print');
    D.rect(gg, -0.025, 0.28, 0.05, 0.16);
    D.rect(gg, -0.08, 0.38, 0.16, 0.04);
    // Big fist
    gg.fillStyle = ink(P2.shade(C.skin, -0.06));
    D.ell(gg, 0, 0.08, 0.19, 0.16);
  }, { w: 0.56, h: 1.02, name: 'popeye-arm' });

  const arms = [-0.58, 0.58].map((ax, i) => {
    const sh = new H.THREE.Group();
    sh.position.set(ax, 1.9, 0.04);
    body.add(sh);
    card(armPiece, 520 + i, { y: -0.88, parent: sh, name: `arm-${i}` });
    return sh;
  });

  // Combat punch state
  let punchTimer = 0;
  let punchSide = 1;

  g.userData.triggerPunch = () => {
    punchTimer = COMBAT_CFG.punchDuration;
    punchSide = punchSide === 1 ? 0 : 1; // Alternate left / right hooks!
  };

  g.userData.updatePunch = (dt) => {
    if (punchTimer > 0) {
      punchTimer = Math.max(0, punchTimer - dt);
      const t = 1 - punchTimer / COMBAT_CFG.punchDuration;
      const thrust = Math.sin(t * Math.PI); // 0 -> 1 -> 0
      const activeArm = arms[punchSide];
      const otherArm = arms[1 - punchSide];
      activeArm.rotation.x = -thrust * 1.65;
      activeArm.position.z = 0.04 + thrust * 0.72;
      otherArm.rotation.x = thrust * 0.45;
      body.rotation.y = (punchSide === 1 ? -1 : 1) * thrust * 0.35;
      return true;
    }
    arms[0].position.z = 0.04;
    arms[1].position.z = 0.04;
    body.rotation.y *= 0.8;
    return false;
  };

  g.userData.stride = (walked, speed01) => {
    const s = Math.sin(walked * 1.9) * speed01;
    legs[0].rotation.x = s * 0.6;
    legs[1].rotation.x = -s * 0.6;
    if (punchTimer <= 0) {
      arms[0].rotation.x = -s * 0.55;
      arms[1].rotation.x = s * 0.55;
    }
    body.position.y = Math.abs(s) * 0.08;
  };

  return g;
}

/**
 * Pirate Enemy 3D Paper Model:
 * - Red/cream striped pirate shirt
 * - Bandana / Tricorn hat, eyepatch, beard
 * - Walks toward Popeye, reacts to punches, folds flat on KO
 */
export function createPirateEnemy(H) {
  const g = new H.THREE.Group();
  const body = new H.THREE.Group();
  g.add(body);

  const card = createCardHelper(H, 0.05);
  const PROFILE = -Math.PI / 2;

  // Torso (Striped pirate shirt + sash)
  const torsoFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.cream);
    D.rect(gg, -0.42, 0, 0.84, 1.22, 0.18);
    // Red pirate stripes
    gg.fillStyle = ink(C.pirateRed, 'print');
    for (let y = 0.28; y < 1.15; y += 0.24) {
      D.rect(gg, -0.42, y, 0.84, 0.11);
    }
    // Red waist sash
    gg.fillStyle = ink(C.pirateRed);
    D.rect(gg, -0.44, 0.04, 0.88, 0.18, 0.04);
    gg.fillStyle = ink(C.gold, 'print');
    D.rect(gg, -0.1, 0.06, 0.2, 0.14, 0.03);
  }, { w: 0.94, h: 1.28, name: 'pirate-torso' });
  card(torsoFront, 601, { y: 0.82, z: 0, parent: body, back: plainBack(C.pirateRed), name: 'p-torso' });

  const torsoSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.pirateDark);
    D.rect(gg, -0.2, 0, 0.4, 1.18, 0.14);
  }, { w: 0.46, h: 1.22, name: 'pirate-torso-side' });
  card(torsoSide, 602, { y: 0.84, z: -0.26, ry: PROFILE, parent: body, name: 'p-torso-side' });

  // Legs (Dark pirate trousers + boots)
  const legPiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.pirateDark);
    D.rect(gg, -0.13, 0.2, 0.26, 0.78, 0.06);
    gg.fillStyle = ink(C.woodDark);
    D.rect(gg, -0.15, 0, 0.3, 0.24, 0.08);
  }, { w: 0.36, h: 1.0, name: 'pirate-leg' });

  const legs = [-0.21, 0.21].map((lx, i) => {
    const hip = new H.THREE.Group();
    hip.position.set(lx, 0.92, -0.14);
    body.add(hip);
    card(legPiece, 610 + i, { y: -0.94, parent: hip, name: `p-leg-${i}` });
    return hip;
  });

  // Head (Beard + Eyepatch + Red Bandana)
  const facePiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(C.skin, -0.08));
    D.ell(gg, 0, 0.42, 0.36, 0.38);
    // Dark beard
    gg.fillStyle = ink(C.pirateDark);
    D.ell(gg, 0, 0.22, 0.34, 0.22);
    // Eyepatch + strap
    gg.fillStyle = ink(C.ink, 'print');
    D.ell(gg, -0.13, 0.46, 0.085, 0.085);
    D.rect(gg, -0.34, 0.5, 0.68, 0.04);
    // Good eye
    D.ell(gg, 0.14, 0.46, 0.045, 0.055);
    // Red bandana wrap
    gg.fillStyle = ink(C.pirateRed);
    D.rect(gg, -0.36, 0.58, 0.72, 0.16, 0.06);
  }, { w: 0.84, h: 0.84, name: 'pirate-face' });
  card(facePiece, 604, { y: 1.98, z: 0.08, parent: body, back: plainBack(C.pirateDark), name: 'p-face' });

  // Pirate Tricorn Hat
  const hatPiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.pirateDark);
    D.poly(gg, [[-0.58, 0.04], [0.58, 0.04], [0.34, 0.46], [0, 0.56], [-0.34, 0.46]]);
    gg.fillStyle = ink(C.gold, 'print');
    D.rect(gg, -0.5, 0.06, 1.0, 0.06);
    gg.fillStyle = ink(C.cream, 'print');
    D.ell(gg, 0, 0.3, 0.09, 0.09);
  }, { w: 1.24, h: 0.62, name: 'pirate-hat' });
  card(hatPiece, 605, { y: 2.62, z: 0.15, parent: body, back: plainBack(C.pirateDark), name: 'p-hat' });

  // Arms
  const armPiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.cream);
    D.rect(gg, -0.12, 0.46, 0.24, 0.46, 0.06);
    gg.fillStyle = ink(P2.shade(C.skin, -0.08));
    D.ell(gg, 0, 0.22, 0.14, 0.22);
  }, { w: 0.38, h: 0.96, name: 'pirate-arm' });

  const arms = [-0.52, 0.52].map((ax, i) => {
    const sh = new H.THREE.Group();
    sh.position.set(ax, 1.88, 0.04);
    body.add(sh);
    card(armPiece, 620 + i, { y: -0.84, parent: sh, name: `p-arm-${i}` });
    return sh;
  });

  g.userData.animateWalk = (walked, speed01) => {
    const s = Math.sin(walked * 1.9) * speed01;
    legs[0].rotation.x = s * 0.55;
    legs[1].rotation.x = -s * 0.55;
    arms[0].rotation.x = -s * 0.5;
    arms[1].rotation.x = s * 0.5;
    body.position.y = Math.abs(s) * 0.07;
  };

  g.userData.body = body;
  return g;
}
