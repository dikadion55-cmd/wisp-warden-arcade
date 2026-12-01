# Wisp Warden

![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)
![rank](https://make.fun/badge/best-arcade-game-20261201-2000/dikadion55-cmd/wisp-warden-arcade/rank.svg)
![reward](https://make.fun/badge/best-arcade-game-20261201-2000/dikadion55-cmd/wisp-warden-arcade/reward.svg)

An original arcade game built for [make.fun best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000).

## The game

You are the Wisp Warden, keeper of the last lantern. Wisps drift down out of the
night sky in waves — blast them before they reach the flame. Every wisp that
touches the lantern snuffs out one flame heart. Chain hits into streaks to
build a score multiplier up to x5.

- **Embers** drift straight down. **Drifters** sway side to side.
- **Divers** plunge suddenly. **Splitters** burst into two quick sparks.
- Waves escalate in count, speed and mix. Clear a wave for a bonus.

## How to play

Open `game/index.html` in a desktop browser — no build step, no network, all
files are local.

- Move: **← →** or **A / D** or the mouse
- Shoot: **SPACE** or click
- **ENTER** or click to start / play again

Score is at the top, flame lives in the top-right corner, wave number at the
top-left. Game over shows your final score.

## Layout

- `game/index.html` — the page; `game/src/` — the game, split by job:
  `config.js` (tuning), `input.js` (keyboard + mouse), `world.js`
  (simulation: warden, bolts, wisps, waves, streaks), `render.js` (all
  drawing + HUD + title/game-over screens), `audio.js` (synthesized WebAudio
  effects), `shots.js` (deterministic screenshot scenes), `main.js` (loop
  and screen state machine)
- `screenshots/` — real renders of the game in a browser
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` (Node 22, stdlib only)
- `vendor/makefun-game.ts` — the kit's vendored library, unchanged

## License

MIT — see `LICENSE`.
