// Wisp Warden — screenshot states. `?shot=start|play|wave|end` puts the
// game into one exact, deterministic scene so screenshots are real
// renders of the game's own code. `?seed=N` fixes the random layout.
import { CONFIG } from './config.js';
import { World, makeWisp, setSeed } from './world.js';

/** Build a world already posed for the requested screenshot. */
export function shotWorld(kind, seed) {
  setSeed(seed);
  let rngState = seed >>> 0 || 1;
  const rng = () => {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 4294967296;
  };
  const world = new World();
  if (kind === 'start') {
    world.state = 'title';
    return world;
  }
  world.startGame();
  if (kind === 'end') {
    world.state = 'gameover';
    world.finalScore = 24850;
    world.score = 24850;
    world.lives = 0;
    world.wave = 6;
    world.bestStreak = 14;
    return world;
  }
  // play: wave 1, a few wisps mid-screen, some score on the board.
  // wave: wave 4, dense field with divers and a splitter.
  const targetWave = kind === 'wave' ? 4 : 1;
  world.wave = targetWave;
  world.score = kind === 'wave' ? 12400 : 1850;
  world.streak = kind === 'wave' ? 9 : 5;
  world.multiplier = kind === 'wave' ? 3 : 2;
  world.lives = kind === 'wave' ? 3 : 5;
  world.waveBanner = 0;
  const count = kind === 'wave' ? 12 : 6;
  for (let i = 0; i < count; i++) {
    const wkind = kind === 'wave'
      ? ['drift', 'diver', 'splitter', 'ember'][i % 4]
      : ['ember', 'drift', 'diver'][i % 3];
    const x = 60 + rng() * (CONFIG.width - 120);
    const y = 90 + rng() * 300;
    const w = makeWisp(wkind, x, y, targetWave, rng);
    w.baseX = x;
    world.wisps.push(w);
  }
  // A couple of bolts in flight and a burst, so the scene reads as action.
  world.bolts.push({ x: world.wardenX - 40, y: 380, dead: false });
  world.bolts.push({ x: world.wardenX + 60, y: 300, dead: false });
  world.wardenX = CONFIG.width / 2 - 30;
  return world;
}
