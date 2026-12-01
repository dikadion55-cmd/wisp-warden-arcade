// Wisp Warden — render. Every pixel the player sees: the night sky,
// the lantern shelf, the warden, the wisps, the bolts, the particles,
// and the HUD (score top-center, flame lives top-right, wave top-left),
// plus the title and game-over screens.
import { CONFIG } from './config.js';

const C = CONFIG.colors;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawFlame(ctx, x, y, s, t) {
  // A little teardrop flame that flickers with time `t`.
  const flick = Math.sin(t * 9 + x) * 0.12 + Math.sin(t * 23 + x * 2) * 0.06;
  const h = s * (1 + flick);
  ctx.fillStyle = C.flame;
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.bezierCurveTo(x + s * 0.75, y - h * 0.35, x + s * 0.55, y + s * 0.35, x, y + s * 0.4);
  ctx.bezierCurveTo(x - s * 0.55, y + s * 0.35, x - s * 0.75, y - h * 0.35, x, y - h);
  ctx.fill();
  ctx.fillStyle = C.flameCore;
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.05, s * 0.26, s * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWisp(ctx, w, t) {
  const col = C[w.kind] || '#ffffff';
  const glow = ctx.createRadialGradient(w.x, w.y, 2, w.x, w.y, w.radius * 2.1);
  glow.addColorStop(0, col);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(w.x, w.y, w.radius * 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Body: a soft blob with two eyes, tailing downward.
  ctx.fillStyle = w.flash > 0 ? '#ffffff' : col;
  ctx.beginPath();
  ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w.x - w.radius * 0.7, w.y + w.radius * 0.4);
  ctx.quadraticCurveTo(w.x, w.y + w.radius * 1.7 + Math.sin(t * 6 + w.phase) * 3, w.x + w.radius * 0.7, w.y + w.radius * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#10102a';
  ctx.beginPath();
  ctx.arc(w.x - w.radius * 0.32, w.y - w.radius * 0.1, w.radius * 0.16, 0, Math.PI * 2);
  ctx.arc(w.x + w.radius * 0.32, w.y - w.radius * 0.1, w.radius * 0.16, 0, Math.PI * 2);
  ctx.fill();
  if (w.kind === 'splitter') {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius * 0.55, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawHud(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  // Score, big and top-center.
  ctx.fillStyle = C.text;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`SCORE  ${world.score.toLocaleString('en-US')}`, CONFIG.width / 2, 12);
  if (world.multiplier > 1) {
    ctx.fillStyle = C.bolt;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`STREAK x${world.multiplier}`, CONFIG.width / 2, 48);
  }
  // Wave, top-left.
  ctx.textAlign = 'left';
  ctx.fillStyle = C.dim;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`WAVE ${world.wave}`, 18, 16);
  // Flame lives, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = C.dim;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('FLAME', CONFIG.width - 18, 14);
  for (let i = 0; i < CONFIG.maxLives; i++) {
    const x = CONFIG.width - 34 - i * 30;
    if (i < world.lives) drawFlame(ctx, x, 58, 11, performance.now() / 1000);
    else {
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = '#888';
      ctx.beginPath();
      ctx.arc(x, 56, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

function drawTitle(ctx, world, t) {
  ctx.fillStyle = 'rgba(8,10,32,0.55)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  // A few decorative wisps drifting behind the title, kept clear of the
  // title text band (y ~200-300) so the name stays readable.
  const decoY = [130, 520, 150, 500, 120, 540];
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 140 + Math.sin(t * 0.7 + i * 1.3) * 26;
    const y = decoY[i] + Math.sin(t * 1.1 + i) * 10;
    drawWisp(ctx, { kind: ['ember', 'drift', 'diver'][i % 3], x, y, radius: 15, phase: i, flash: 0 }, t);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = C.bolt;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('WISP WARDEN', CONFIG.width / 2, 210);
  ctx.fillStyle = C.text;
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Guard the lantern. Blast the wisps. Mind the flame.', CONFIG.width / 2, 300);
  ctx.fillStyle = C.dim;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Move:  ← →  or  A / D  or mouse      Shoot:  SPACE  or click', CONFIG.width / 2, 348);
  ctx.fillText('Streaks build your multiplier. Splitters burst in two. Divers dive.', CONFIG.width / 2, 380);
  if (Math.floor(t * 1.6) % 2 === 0) {
    ctx.fillStyle = C.bolt;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('— PRESS ENTER OR CLICK TO PLAY —', CONFIG.width / 2, 452);
  }
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(8,10,32,0.72)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.ember;
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText('GAME OVER', CONFIG.width / 2, 190);
  ctx.fillStyle = C.text;
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('The lantern flame has gone out.', CONFIG.width / 2, 272);
  ctx.fillStyle = C.bolt;
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE  ${world.finalScore.toLocaleString('en-US')}`, CONFIG.width / 2, 330);
  ctx.fillStyle = C.dim;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Best streak: ${world.bestStreak} wisps      Reached wave ${world.wave}`, CONFIG.width / 2, 396);
  ctx.fillStyle = C.text;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to play again', CONFIG.width / 2, 462);
}

export function render(ctx, world, t) {
  const { width, height } = CONFIG;
  // Night sky.
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, C.bgTop);
  sky.addColorStop(1, C.bgBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 70; i++) {
    const sx = (i * 137.5) % width;
    const sy = (i * 89.3) % 420;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  if (world.state === 'title') {
    drawHud(ctx, world);
    drawTitle(ctx, world, t);
    return;
  }

  // Lantern shelf at the bottom.
  ctx.fillStyle = C.ground;
  ctx.fillRect(0, CONFIG.groundY, width, height - CONFIG.groundY);
  ctx.fillStyle = '#3a2d6b';
  ctx.fillRect(0, CONFIG.groundY, width, 4);
  // The great lantern in the middle of the shelf.
  const lx = width / 2;
  const glow = ctx.createRadialGradient(lx, CONFIG.groundY - 8, 4, lx, CONFIG.groundY - 8, 130);
  const flameStrength = Math.max(0.15, world.lives / CONFIG.maxLives);
  glow.addColorStop(0, `rgba(255,159,28,${0.5 * flameStrength})`);
  glow.addColorStop(1, 'rgba(255,159,28,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 140, CONFIG.groundY - 140, 280, 140);
  ctx.fillStyle = '#2a1f4d';
  roundRect(ctx, lx - 26, CONFIG.groundY - 34, 52, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(lx - 30, CONFIG.groundY - 40, 60, 8);
  if (world.lives > 0) drawFlame(ctx, lx, CONFIG.groundY - 6, 15 * flameStrength + 4, t);

  // Particles.
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;

  // Wisps.
  for (const w of world.wisps) drawWisp(ctx, w, t);

  // Bolts.
  for (const b of world.bolts) {
    ctx.fillStyle = C.bolt;
    roundRect(ctx, b.x - 3, b.y - 14, 6, 26, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, b.x - 1.5, b.y - 10, 3, 18, 1.5);
    ctx.fill();
  }

  // The warden: a little hooded keeper with a lantern staff.
  const wx = world.wardenX;
  const wy = CONFIG.wardenY;
  ctx.fillStyle = C.warden;
  ctx.beginPath();
  ctx.arc(wx, wy, CONFIG.wardenRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.wardenTrim;
  ctx.beginPath();
  ctx.moveTo(wx - 20, wy - 4);
  ctx.quadraticCurveTo(wx, wy - 34, wx + 20, wy - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#10102a';
  ctx.beginPath();
  ctx.arc(wx - 8, wy - 2, 3.5, 0, Math.PI * 2);
  ctx.arc(wx + 8, wy - 2, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Staff with a small lamp.
  ctx.strokeStyle = '#8d6b3d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wx + 24, wy + 16);
  ctx.lineTo(wx + 24, wy - 30);
  ctx.stroke();
  drawFlame(ctx, wx + 24, wy - 34, 7, t);

  drawHud(ctx, world);

  if (world.waveBanner > 0 && world.state === 'playing') {
    ctx.globalAlpha = Math.min(1, world.waveBanner);
    ctx.textAlign = 'center';
    ctx.fillStyle = C.bolt;
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(`WAVE ${world.wave}`, width / 2, 240);
    ctx.fillStyle = C.dim;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`${world.waveTotal()} wisps are coming — protect the flame!`, width / 2, 292);
    ctx.globalAlpha = 1;
  }

  if (world.state === 'gameover') drawGameOver(ctx, world);
}
