[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/jarvis-yim/makefun-arcade-20261202-emberharvest/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/jarvis-yim/makefun-arcade-20261202-emberharvest/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

# Ember Harvest

An original arcade game for the make.fun "Make the best arcade game" bounty.

Catch the falling embers in your basket, dodge the cinders, grab gold stars
for 50 points and hearts for an extra life. Every 15 embers starts a new,
faster wave. Three lives to start, five at most.

## How to play

- Move: Left / Right arrow keys, A / D, or the mouse
- Start: Space, Enter, or click
- Restart after game over: R or click

Score is shown at the top, lives in the top-left corner, and the wave in
the top-right corner. The game over screen shows the final score.

## Running it

Serve `game/` with any static server and open `game/index.html` in a
desktop browser. For local development:

```text
node serve.ts
```

then open http://localhost:8080

Screenshots in `screenshots/` are real renders of this game, staged with
`?shot=start|play|end` (see `shots.json`).

## Layout

- `main.ts` — entrypoint: copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json`
- `game/index.html` — the page
- `game/src/settings.js` — all tunable numbers
- `game/src/random.js` — seeded random source
- `game/src/engine.js` — world state, falling pieces, scoring, waves, lives
- `game/src/draw.js` — all rendering, including the HUD
- `game/src/controls.js` — keyboard and mouse input
- `game/src/scenes.js` — deterministic shot scenes for screenshots
- `game/src/boot.js` — canvas, clock, and screen machine
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
