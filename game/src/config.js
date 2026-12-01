// Wisp Warden — tuning constants. One place for every number the game
// balances on, so waves, speeds and scores can be retuned without
// touching the simulation or the renderer.
export const CONFIG = {
  width: 960,
  height: 640,
  groundY: 592,          // top edge of the lantern shelf the warden guards
  wardenY: 548,          // warden's vertical lane
  wardenSpeed: 420,      // px per second
  wardenRadius: 22,
  boltSpeed: 640,
  boltRadius: 5,
  fireCooldown: 0.16,    // seconds between shots
  maxLives: 5,           // flame hearts in the corner
  wispBaseSpeed: 46,
  wispSpeedPerWave: 9,
  wispRadius: 16,
  splitChildRadius: 11,
  waveClearBonus: 150,
  // Points per wisp kind, before the streak multiplier.
  points: { ember: 50, drift: 100, diver: 150, splitter: 200, spark: 40 },
  // Streak multiplier caps at x5; it resets when a wisp reaches the flame.
  maxMultiplier: 5,
  // How many wisps a wave spawns, and how fast they arrive.
  waveCount: (wave) => 6 + wave * 3,
  spawnGap: (wave) => Math.max(0.45, 1.15 - wave * 0.08),
  // Kind mix shifts as waves climb: divers and splitters appear later.
  kindFor: (wave, roll) => {
    if (wave >= 4 && roll < 0.14) return 'splitter';
    if (wave >= 2 && roll < 0.34) return 'diver';
    if (roll < 0.62) return 'drift';
    return 'ember';
  },
  colors: {
    bgTop: '#0b1030',
    bgBottom: '#1c1445',
    ground: '#241a4d',
    warden: '#ffd166',
    wardenTrim: '#f4845f',
    bolt: '#ffe66d',
    flame: '#ff9f1c',
    flameCore: '#fff3b0',
    ember: '#ff6b6b',
    drift: '#7bdff2',
    diver: '#b388ff',
    splitter: '#95d5b2',
    spark: '#f9c74f',
    text: '#f8f9fa',
    dim: '#aab4e8',
  },
};
