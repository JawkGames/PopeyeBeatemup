// Procedural layered papercraft art for Beach & Pirate props
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { PALETTE as C } from './config.js';

const D = P2.draw2;

export function makeArt(rnd) {
  const between = (a, b) => a + rnd() * (b - a);
  const mound = (w, h, lobes = 6, depth = 0.16) => P2.shape.mound(rnd, { w, h, lobes, depth });

  // Palm tree (slotted cross)
  const palm = () => {
    const h = between(7.2, 9.4);
    const w = h * between(0.75, 0.88);
    const pts = P2.fromDrawing((g) => {
      // Curved-feel chunky trunk
      D.poly(g, [[-0.28, 0], [0.28, 0], [0.18, h * 0.68], [-0.18, h * 0.68]]);
      // Big rounded palm frond lobes
      D.ell(g, 0, h * 0.78, w * 0.34, h * 0.16);
      D.ell(g, -w * 0.28, h * 0.72, w * 0.24, h * 0.13);
      D.ell(g, w * 0.28, h * 0.72, w * 0.24, h * 0.13);
      D.ell(g, -w * 0.18, h * 0.88, w * 0.22, h * 0.11);
      D.ell(g, w * 0.18, h * 0.88, w * 0.22, h * 0.11);
      D.ell(g, 0, h * 0.92, w * 0.2, h * 0.1);
    }, { w: w + 0.4, h: h + 0.3, name: 'palm' });

    const leafCol = rnd() < 0.5 ? C.palmA : C.palmB;
    const paint = (P) => {
      const { box, g } = P;
      P.fill(C.trunk);
      P.marks('stripe', { color: P2.shade(C.trunk, -0.35), alpha: 0.5, size: 0.08 });
      P.draw(() => {
        // Canopy base
        g.fillStyle = leafCol;
        g.fillRect(box.x0 - 1, box.y0 + box.h * 0.58, box.w + 2, box.h * 0.45);
        // Coconuts under crown
        g.fillStyle = C.woodDark;
        const cy = box.y0 + box.h * 0.64;
        const cx = box.x0 + box.w * 0.5;
        for (const dx of [-0.18, 0.14, 0]) {
          g.beginPath();
          g.arc(cx + dx * box.w * 0.25, cy + (dx === 0 ? -box.h * 0.03 : 0), box.w * 0.055, 0, Math.PI * 2);
          g.fill();
        }
      });
      P.marks('leaf', { color: C.palmC, alpha: 0.65, size: 0.11, region: { ...box, y0: box.y0 + box.h * 0.6 } });
      P.marks('leaf', { color: P2.shade(leafCol, -0.3), alpha: 0.45, size: 0.09, region: { ...box, y0: box.y0 + box.h * 0.6 } });
      P.innerShade(C.ink, { alpha: 0.32, blurPx: 8 });
    };
    return [P2.roughen(pts, rnd), paint];
  };

  // Beach rock
  const rock = () => {
    const w = between(2.8, 4.4);
    const pts = P2.roughen(mound(w, w * 0.52, 4, 0.12), rnd);
    const paint = (P) => {
      P.gradient(P2.shade(C.rock, 0.14), P2.shade(C.rock, -0.18), 0.45);
      P.marks('brick', { color: P2.shade(C.rock, -0.35), alpha: 0.45, size: 0.1 });
      P.marks('dot', { color: C.cream, alpha: 0.35, size: 0.04, density: 0.4 });
      P.innerShade(C.ink, { alpha: 0.35, blurPx: 7 });
    };
    return [pts, paint];
  };

  // Coastal bush / sea grass
  const bush = () => {
    const w = between(2.6, 3.8);
    const pts = P2.roughen(mound(w, w * 0.58, 7, 0.2), rnd);
    const col = rnd() < 0.5 ? C.bush : C.palmA;
    const paint = (P) => {
      P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.18), 0.5);
      P.marks('leaf', { color: C.palmC, alpha: 0.55, size: 0.12 });
      P.marks('dot', { color: C.gold, alpha: 0.5, size: 0.04, density: 0.25 });
      P.innerShade(C.ink, { alpha: 0.32, blurPx: 6 });
    };
    return [pts, paint];
  };

  // Pirate barrel
  const barrel = () => {
    const h = between(1.9, 2.3);
    const pts = P2.fromDrawing((g) => {
      D.ell(g, 0, h * 0.5, h * 0.42, h * 0.5);
      D.rect(g, -h * 0.34, 0, h * 0.68, h, 0.12);
    }, { w: h * 0.9, h: h + 0.1, name: 'barrel' });
    const paint = (P) => {
      const { box, g } = P;
      P.gradient(P2.shade(C.wood, 0.12), P2.shade(C.wood, -0.18), 0.5);
      P.marks('stripe', { color: C.woodDark, alpha: 0.45, size: 0.08, angle: Math.PI / 2 });
      P.draw(() => {
        g.fillStyle = C.pirateDark;
        g.fillRect(box.x0 - 1, box.y0 + box.h * 0.2, box.w + 2, box.h * 0.1);
        g.fillRect(box.x0 - 1, box.y0 + box.h * 0.7, box.w + 2, box.h * 0.1);
        g.fillStyle = C.cream;
        for (const rx of [0.25, 0.5, 0.75]) {
          g.beginPath();
          g.arc(box.x0 + box.w * rx, box.y0 + box.h * 0.25, box.w * 0.03, 0, Math.PI * 2);
          g.arc(box.x0 + box.w * rx, box.y0 + box.h * 0.75, box.w * 0.03, 0, Math.PI * 2);
          g.fill();
        }
      });
      P.innerShade(C.ink, { alpha: 0.35, blurPx: 6 });
    };
    return [pts, paint];
  };

  // Pirate wooden crate
  const crate = () => {
    const s = between(1.8, 2.2);
    const pts = P2.fromDrawing((g) => {
      D.rect(g, -s / 2, 0, s, s, 0.08);
    }, { w: s + 0.1, h: s + 0.1, name: 'crate' });
    const paint = (P) => {
      const { box, g } = P;
      P.gradient(P2.shade(C.wood, 0.15), P2.shade(C.wood, -0.12), 0.5);
      P.marks('stripe', { color: C.woodDark, alpha: 0.4, size: 0.1 });
      P.draw(() => {
        g.strokeStyle = C.woodDark;
        g.lineWidth = box.w * 0.11;
        g.strokeRect(box.x0 + box.w * 0.06, box.y0 + box.h * 0.06, box.w * 0.88, box.h * 0.88);
        g.beginPath();
        g.moveTo(box.x0 + box.w * 0.1, box.y0 + box.h * 0.1);
        g.lineTo(box.x0 + box.w * 0.9, box.y0 + box.h * 0.9);
        g.stroke();
      });
      P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
    };
    return [pts, paint];
  };

  // Pirate Jolly Roger flag post
  const pirateFlag = () => {
    const h = 5.2;
    const pts = P2.fromDrawing((g) => {
      D.rect(g, -0.1, 0, 0.2, h);
      D.poly(g, [[0.08, h * 0.55], [2.4, h * 0.62], [2.2, h * 0.95], [0.08, h * 0.94]]);
      D.rect(g, -0.35, 0, 0.7, 0.2, 0.06);
    }, { w: 3.0, h: h + 0.2, name: 'pirateFlag' });
    const paint = (P) => {
      const { box, g } = P;
      P.fill(C.woodDark);
      P.draw(() => {
        // Black flag cloth
        g.fillStyle = C.pirateDark;
        g.fillRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.52, box.w * 0.85, box.h * 0.48);
        // Red trim stripe
        g.fillStyle = C.pirateRed;
        g.fillRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.54, box.w * 0.85, box.h * 0.05);
        // Simple cream skull icon
        const sx = box.x0 + box.w * 0.56;
        const sy = box.y0 + box.h * 0.76;
        g.fillStyle = C.cream;
        g.beginPath();
        g.arc(sx, sy, box.w * 0.11, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = C.pirateDark;
        g.beginPath();
        g.arc(sx - box.w * 0.04, sy + box.h * 0.01, box.w * 0.025, 0, Math.PI * 2);
        g.arc(sx + box.w * 0.04, sy + box.h * 0.01, box.w * 0.025, 0, Math.PI * 2);
        g.fill();
      });
      P.innerShade(C.ink, { alpha: 0.35, blurPx: 5 });
    };
    return [pts, paint];
  };

  // Standing paper wave crest in the sea
  const wave = () => {
    const w = between(4.5, 7.0);
    const h = between(1.0, 1.5);
    const pts = P2.roughen(mound(w, h, 5, 0.28), rnd);
    const paint = (P) => {
      const { box, g } = P;
      P.gradient(C.sea, C.seaDeep, 0.4);
      P.draw(() => {
        g.fillStyle = C.foam;
        g.fillRect(box.x0 - 1, box.y0 + box.h * 0.72, box.w + 2, box.h * 0.3);
      });
      P.innerShade(C.seaDeep, { alpha: 0.35, blurPx: 5 });
    };
    return [pts, paint];
  };

  // Shipwreck / Pirate boat silhouette in background water
  const pirateShip = () => {
    const pts = P2.fromDrawing((g) => {
      D.poly(g, [[-3.8, 1.6], [3.8, 1.6], [2.6, 0], [-2.6, 0]]);
      D.rect(g, -0.14, 1.5, 0.28, 4.6);
      D.poly(g, [[-0.05, 2.0], [-0.05, 5.7], [2.7, 2.4]]);
      D.poly(g, [[-0.1, 2.2], [-0.1, 5.1], [-2.1, 2.5]]);
    }, { w: 8.0, h: 6.4, name: 'pirateShip' });
    const paint = (P) => {
      const { box, g } = P;
      P.fill(C.sail);
      P.marks('stripe', { color: C.pirateRed, alpha: 0.55, size: 0.1 });
      P.draw(() => {
        g.fillStyle = C.woodDark;
        g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.27);
        g.fillStyle = C.gold;
        g.fillRect(box.x0 - 1, box.y0 + box.h * 0.18, box.w + 2, box.h * 0.04);
      });
      P.innerShade(C.ink, { alpha: 0.35, blurPx: 7 });
    };
    return [pts, paint];
  };

  return { palm, rock, bush, barrel, crate, pirateFlag, wave, pirateShip };
}
