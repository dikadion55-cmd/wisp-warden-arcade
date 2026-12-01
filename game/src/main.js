// Wisp Warden — main. Boots the game, runs the frame loop, owns the
// screen state machine (title → playing → game over → play again),
// and wires input, audio and the deterministic screenshot hook.
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { World } from './world.js';
import { render } from './render.js';
import { AudioFX } from './audio.js';
import { shotWorld } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);

const input = new Input(canvas);
const audio = new AudioFX();
let world = shot ? shotWorld(shot, seed) : new World();

// Freeze screenshot scenes: no simulation, one still frame at t = 0.4s,
// when the title screen's "press to play" prompt is lit.
const frozen = Boolean(shot);
if (frozen) render(ctx, world, 0.4);

let last = performance.now();
let lastScore = world.score;
let lastLives = world.lives;
let lastWave = world.wave;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;

  if (world.state === 'title' && input.consumeStart()) {
    audio.unlock();
    world.startGame();
  } else if (world.state === 'gameover' && input.consumeStart()) {
    audio.unlock();
    world.startGame();
  }

  if (world.state === 'playing') {
    const boltsBefore = world.bolts.length;
    world.step(input, dt, Math.random);
    if (world.bolts.length > boltsBefore) audio.shoot();
    if (world.score > lastScore) audio.pop();
    if (world.lives < lastLives) audio.hurt();
    if (world.wave > lastWave) audio.waveClear();
    lastScore = world.score;
    lastLives = world.lives;
    lastWave = world.wave;
  }

  render(ctx, world, t);
  requestAnimationFrame(frame);
}

if (!frozen) requestAnimationFrame(frame);
