// Wisp Warden — world. The whole simulation: the warden, bolts, wisps,
// waves, streaks and the lantern flame. No drawing here, no DOM — the
// renderer reads this state and the main loop steps it.
import { CONFIG } from './config.js';

let seed = 1;
/** Deterministic random for screenshot mode; gameplay uses Math.random. */
export function setSeed(s) { seed = (s >>> 0) || 1; }
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

export function makeWisp(kind, x, y, wave, rng) {
  const speed = (CONFIG.wispBaseSpeed + wave * CONFIG.wispSpeedPerWave) * (0.85 + rng() * 0.3);
  return {
    kind,
    x, y,
    baseX: x,
    vy: speed,
    sway: kind === 'drift' ? 40 + rng() * 40 : 0,
    swaySpeed: 1.2 + rng() * 1.6,
    phase: rng() * Math.PI * 2,
    diveAt: kind === 'diver' ? 120 + rng() * 180 : Infinity,
    diving: false,
    radius: kind === 'spark' ? CONFIG.splitChildRadius : CONFIG.wispRadius,
    hp: kind === 'splitter' ? 2 : 1,
    dead: false,
    flash: 0,
  };
}

export class World {
  constructor() {
    this.reset();
  }

  reset() {
    this.score = 0;
    this.lives = CONFIG.maxLives;
    this.wave = 1;
    this.streak = 0;
    this.multiplier = 1;
    this.wardenX = CONFIG.width / 2;
    this.bolts = [];
    this.wisps = [];
    this.particles = [];
    this.cooldown = 0;
    this.spawned = 0;
    this.spawnTimer = 0.6;
    this.waveBanner = 0;   // seconds left showing "WAVE N"
    this.state = 'title';  // title | playing | gameover
    this.finalScore = 0;
    this.bestStreak = 0;
  }

  startGame() {
    this.reset();
    this.state = 'playing';
    this.waveBanner = 2.2;
  }

  waveTotal() { return CONFIG.waveCount(this.wave); }

  spawnOne(rng) {
    const kind = CONFIG.kindFor(this.wave, rng());
    const x = 40 + rng() * (CONFIG.width - 80);
    this.wisps.push(makeWisp(kind, x, -30, this.wave, rng));
    this.spawned++;
  }

  fire() {
    if (this.cooldown > 0) return;
    this.cooldown = CONFIG.fireCooldown;
    this.bolts.push({ x: this.wardenX, y: CONFIG.wardenY - 26, dead: false });
  }

  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 160;
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + Math.random() * 0.3, max: 0.8, color });
    }
  }

  /** One simulation step. `input` is the Input snapshot, `dt` seconds. */
  step(input, dt, rng) {
    if (this.state !== 'playing') return;
    if (this.waveBanner > 0) this.waveBanner -= dt;

    // --- warden movement: keys, or glide toward the pointer ---
    const ax = input.axis();
    if (ax !== 0) {
      this.wardenX += ax * CONFIG.wardenSpeed * dt;
      input.mouseX = null;
    } else if (input.mouseX !== null) {
      const dx = input.mouseX - this.wardenX;
      this.wardenX += Math.max(-CONFIG.wardenSpeed * dt, Math.min(CONFIG.wardenSpeed * dt, dx));
    }
    this.wardenX = Math.max(28, Math.min(CONFIG.width - 28, this.wardenX));

    // --- shooting ---
    this.cooldown -= dt;
    if (input.firing()) this.fire();
    for (const b of this.bolts) b.y -= CONFIG.boltSpeed * dt;
    this.bolts = this.bolts.filter((b) => b.y > -20 && !b.dead);

    // --- spawning ---
    if (this.spawned < this.waveTotal()) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnOne(rng);
        this.spawnTimer = CONFIG.spawnGap(this.wave);
      }
    }

    // --- wisps drift, sway and dive ---
    for (const w of this.wisps) {
      if (w.flash > 0) w.flash -= dt;
      if (w.kind === 'diver' && !w.diving && w.y > w.diveAt) {
        w.diving = true;
        w.vy *= 2.1;
      }
      w.y += w.vy * dt;
      if (w.sway) w.x = w.baseX + Math.sin(w.phase + w.y * 0.01 * w.swaySpeed) * w.sway;
      w.x = Math.max(18, Math.min(CONFIG.width - 18, w.x));
    }

    // --- bolt hits ---
    for (const b of this.bolts) {
      for (const w of this.wisps) {
        if (w.dead) continue;
        const dx = b.x - w.x;
        const dy = b.y - w.y;
        if (dx * dx + dy * dy < (w.radius + CONFIG.boltRadius) ** 2) {
          b.dead = true;
          w.hp -= 1;
          w.flash = 0.12;
          if (w.hp <= 0) this.popWisp(w);
          break;
        }
      }
    }
    this.wisps = this.wisps.filter((w) => !w.dead);

    // --- wisps that reach the lantern flame ---
    for (const w of this.wisps) {
      if (w.y >= CONFIG.groundY - 6) {
        w.dead = true;
        this.lives -= 1;
        this.streak = 0;
        this.multiplier = 1;
        this.burst(w.x, CONFIG.groundY - 10, CONFIG.colors.flame, 18);
        if (this.lives <= 0) {
          this.state = 'gameover';
          this.finalScore = this.score;
          return;
        }
      }
    }
    this.wisps = this.wisps.filter((w) => !w.dead);

    // --- particles ---
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 220 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    // --- wave clear ---
    if (this.spawned >= this.waveTotal() && this.wisps.length === 0) {
      this.score += CONFIG.waveClearBonus;
      this.wave += 1;
      this.spawned = 0;
      this.spawnTimer = 0.8;
      this.waveBanner = 2.2;
    }
  }

  popWisp(w) {
    w.dead = true;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.multiplier = Math.min(CONFIG.maxMultiplier, 1 + Math.floor(this.streak / 4));
    const gained = CONFIG.points[w.kind] * this.multiplier;
    this.score += gained;
    this.burst(w.x, w.y, CONFIG.colors[w.kind] || '#ffffff', w.kind === 'splitter' ? 22 : 14);
    if (w.kind === 'splitter') {
      // A splitter bursts into two quick sparks that drift apart.
      for (const side of [-1, 1]) {
        const child = makeWisp('spark', w.x + side * 26, w.y + 8, this.wave, Math.random);
        child.baseX = child.x;
        child.sway = 26;
        child.vy = w.vy * 0.9;
        this.wisps.push(child);
      }
    }
  }
}
