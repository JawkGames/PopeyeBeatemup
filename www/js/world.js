// Beach & Pirate Cove Environment (Papercraft 3D Diorama)
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { PALETTE as C, WORLD_CFG } from './config.js';
import { makeArt } from './art.js';

export function buildBeachWorld(H) {
  const { shoreZ } = WORLD_CFG;

  // 1. Printed Ground: warm sandy beach + wet sand fringe + torn-paper turquoise sea
  H.printGround(({ g, ppu, X, Z, rnd, washes, torn, drifts }) => {
    washes([C.sand, C.sandWarm, C.dune, C.sandWarm]);

    const G = H.bounds;
    // Wet sand strip along shoreline
    const wetPoly = [];
    for (let x = G.x0; x <= G.x1; x += 2) wetPoly.push([x, shoreZ(x) + 2.4]);
    wetPoly.push([G.x1, G.z0], [G.x0, G.z0]);
    torn(wetPoly, C.sandWet, 'rgba(246,236,214,0.45)');

    // Sea foam edge
    const foamPoly = [];
    for (let x = G.x0; x <= G.x1; x += 2) foamPoly.push([x, shoreZ(x) + 0.65]);
    foamPoly.push([G.x1, G.z0], [G.x0, G.z0]);
    torn(foamPoly, C.foam, 'rgba(255,250,240,0.85)');

    // Shallow turquoise sea
    const seaPoly = [];
    for (let x = G.x0; x <= G.x1; x += 2) seaPoly.push([x, shoreZ(x)]);
    seaPoly.push([G.x1, G.z0], [G.x0, G.z0]);
    torn(seaPoly, C.sea, 'rgba(245,236,216,0.5)');

    // Deeper sea further back
    const deepPoly = [];
    for (let x = G.x0; x <= G.x1; x += 2) deepPoly.push([x, shoreZ(x) - 9.0]);
    deepPoly.push([G.x1, G.z0], [G.x0, G.z0]);
    torn(deepPoly, C.seaDeep, 'rgba(245,236,216,0.2)');

    // Water ripples
    for (let i = 0; i < 240; i++) {
      const x = G.x0 + rnd() * (G.x1 - G.x0);
      const z = G.z0 + rnd() * (shoreZ(x) - G.z0 - 0.6);
      const len = (0.8 + rnd() * 1.6) * ppu;
      g.strokeStyle = i % 3 === 0 ? P2.rgba(C.seaDeep, 0.55) : P2.rgba(C.foam, 0.72);
      g.lineWidth = (i % 3 === 0 ? 0.1 : 0.13) * ppu;
      g.beginPath();
      g.moveTo(X(x) - len / 2, Z(z));
      g.quadraticCurveTo(X(x), Z(z) - 0.14 * ppu, X(x) + len / 2, Z(z));
      g.stroke();
    }

    // Subtle wooden boardwalk / trampled fight lane on the beach
    const lanePts = [];
    for (let x = -32; x <= 32; x += 2.5) {
      lanePts.push([x, 1.5 + Math.sin(x * 0.14) * 1.1]);
    }
    g.strokeStyle = P2.rgba(C.sandWarm, 0.55);
    g.lineWidth = 4.6 * ppu;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    lanePts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.stroke();

    // Sand pebbles, shells & starfish drifts
    drifts((px, py) => {
      const worldZ = py / ppu + G.z0;
      const worldX = px / ppu + G.x0;
      if (worldZ < shoreZ(worldX) + 1.5) return;
      const r = rnd();
      if (r < 0.7) {
        g.fillStyle = P2.rgba(C.sandWet, 0.7);
        g.beginPath();
        g.ellipse(px, py, 2.4, 1.6, rnd() * 3, 0, Math.PI * 2);
        g.fill();
      } else if (r < 0.9) {
        g.fillStyle = P2.rgba(C.cream, 0.8);
        g.beginPath();
        g.arc(px, py, 2.2, 0, Math.PI * 2);
        g.fill();
      } else {
        // Tiny coral starfish
        g.fillStyle = P2.rgba(C.pirateRed, 0.75);
        g.beginPath();
        g.arc(px, py, 2.6, 0, Math.PI * 2);
        g.fill();
      }
    });
  });

  // Block walking into the sea
  H.walk.block((x, z) => z < shoreZ(x) + 1.1);

  // 2. Place Beach & Pirate Props
  const rnd = P2.rng(404);
  const K = makeArt(rnd);
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);

  // Background pirate ship in the bay
  popup(...K.pirateShip(), { x: 14, z: -20, yaw: -0.22, scale: 1.45, sway: 0.25 });
  popup(...K.pirateShip(), { x: -24, z: -23, yaw: 0.3, scale: 1.2, sway: 0.28 });

  // Standing paper waves in the sea
  for (const [wx, wz, s] of [
    [-22, -15, 1.0], [-10, -14.5, 1.1], [2, -16, 0.95], [16, -15.5, 1.1],
    [28, -14.8, 1.0], [-16, -21, 1.2], [6, -22, 1.15], [22, -21.5, 1.2],
  ]) {
    popup(...K.wave(), { x: wx, z: wz, scale: s, sway: 0.45 });
  }

  // Landmarks: Pirate flags, crate & barrel clusters along the back & sides of the arena
  const clusters = [
    { x: -16, z: -6.5, items: ['palm', 'barrel', 'crate', 'pirateFlag', 'bush'] },
    { x: -6, z: -7.8, items: ['rock', 'bush', 'barrel'] },
    { x: 5, z: -8.2, items: ['palm', 'crate', 'barrel', 'bush'] },
    { x: 17, z: -6.8, items: ['palm', 'pirateFlag', 'crate', 'rock'] },
    { x: -25, z: 2.0, items: ['palm', 'rock', 'bush', 'barrel'] },
    { x: 25, z: 2.5, items: ['palm', 'rock', 'crate', 'bush'] },
    { x: -18, z: 9.5, items: ['rock', 'bush', 'barrel'] },
    { x: 15, z: 9.8, items: ['rock', 'bush', 'crate'] },
  ];

  for (const cl of clusters) {
    cl.items.forEach((kind, idx) => {
      const ang = (idx / cl.items.length) * Math.PI * 2 + rnd() * 0.5;
      const rad = kind === 'palm' ? 0.2 : 1.5 + rnd() * 1.4;
      const px = cl.x + Math.cos(ang) * rad;
      const pz = cl.z + Math.sin(ang) * rad * 0.75;
      if (kind === 'palm') {
        popup(...K.palm(), { x: px, z: pz, cross: true, sway: 0.65 });
      } else {
        popup(...K[kind](), {
          x: px,
          z: pz,
          yaw: (rnd() - 0.5) * 0.5,
          sway: kind === 'bush' || kind === 'pirateFlag' ? 0.55 : 0.05,
        });
      }
    });
  }

  // Extra outer palms & rocks so camera drift never sees bare edges
  for (const [px, pz, kind] of [
    [-34, -5, 'palm'], [-32, 6, 'palm'], [34, -4, 'palm'], [33, 7, 'palm'],
    [-28, -9, 'rock'], [28, -9, 'rock'], [-11, 11.5, 'bush'], [4, 11.8, 'bush'],
  ]) {
    if (kind === 'palm') popup(...K.palm(), { x: px, z: pz, cross: true, sway: 0.6 });
    else popup(...K[kind](), { x: px, z: pz, yaw: (rnd() - 0.5) * 0.6, sway: 0.4 });
  }

  // Big blurred foreground pieces overlapping bottom edge (macro miniature feel)
  for (const [sx, dz, s, kind] of [
    [-1.02, 5.2, 1.9, 'palm'],
    [-0.36, 6.8, 1.6, 'bush'],
    [1.04, 6.4, 2.0, 'palm'],
    [0.34, 7.6, 1.5, 'bush'],
  ]) {
    const p = H.groundAt(sx, -1);
    if (!p) continue;
    if (kind === 'palm') popup(...K.palm(), { x: p.x, z: p.z + dz, cross: true, scale: s, sway: 0.5 });
    else popup(...K.bush(), { x: p.x, z: p.z + dz, scale: s, sway: 0.5 });
  }

  // 3. Living world: floating sea-breeze leaves/flecks & gulls
  const life = createLife({
    scene: H.scene,
    camera: H.camera,
    heroHeight: H.heroHeight,
    seed: 17,
    wind: [0.9, 0.3],
  });
  life.fallers({ count: 16, cut: 'leaf', colors: [C.cream, C.palmC, C.sandWarm] });
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}
