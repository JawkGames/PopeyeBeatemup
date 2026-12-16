// Popeye Papercraft Beat 'Em Up — Game Configuration & Palette
export const VERSION = '0.2.0-clay';

export const PALETTE = {
  // Ground & Beach
  sand: '#dfd1af',
  sandWarm: '#e6d9b8',
  sandWet: '#c5b28a',
  dune: '#d2be93',
  sea: '#449e9d',
  seaDeep: '#2b767c',
  foam: '#f5ecd8',

  // Nature
  palmA: '#5f874c',
  palmB: '#486e3e',
  palmC: '#779652',
  trunk: '#8a5d3b',
  rock: '#a89b87',
  bush: '#527c54',

  // Props & Pirate Theme
  wood: '#9e683c',
  woodDark: '#6e4425',
  rope: '#d6bc82',
  sail: '#f2e6cc',
  pirateRed: '#b83c2e',
  pirateDark: '#2b2422',
  gold: '#e0b048',

  // Popeye
  navy: '#253952',
  navyLight: '#365273',
  popeyeRed: '#c83e2b',
  skin: '#edcba2',
  cream: '#f6ecd6',
  pipe: '#b8763c',
  ink: '#362214',
};

export const WORLD_CFG = {
  // Shore line z(x): sea is at z < shoreZ(x), walkable beach is z > shoreZ(x)
  shoreZ: (x) => -11.5 + Math.sin(x * 0.11) * 2.2 + Math.sin(x * 0.23 + 1.4) * 1.1,
  walkArea: { x0: -28, x1: 28, z0: -10.5, z1: 10.5 },
  camBox: { x0: -14, x1: 14, z0: -5.5, z1: -1.5 },
  bounds: { x0: -68, x1: 68, z0: -62, z1: 42 },
  heroStart: [-4, 1.5],
  enemyStart: [6.5, 1.2],
};

export const COMBAT_CFG = {
  punchRange: 3.4,
  punchCooldown: 0.38,
  punchDuration: 0.24,
  punchDamage: 25,
  enemyMaxHp: 100,
  enemySpeed: 3.6,
  enemyStopDist: 2.6,
  enemyRespawnDelay: 2.6,
  knockbackForce: 2.2,
};
