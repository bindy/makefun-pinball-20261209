# CatDuck Pinball — 猫鸭弹珠台

An original pond-themed pinball game, built for the make.fun
`best-pinball-game-20261208-1600` bounty. A cat and a duck share one pond:
flip the silver ball with the flippers, bounce it off the lily-pad pop
bumpers, light the fish targets, ride the ramps, and don't let it drain.

## How to play

- **Z** or **←**: left flipper (or click the left half of the table)
- **/** or **→**: right flipper (or click the right half)
- **Space**: hold to charge the plunger, release to launch (also starts the game)
- **Enter**: play again after game over

## Rules

- Pop bumpers (lily pads): 100 points each.
- Fish targets: 250 each; light all five for a 5000 pond bonus.
- Top rollovers light **C-A-T**; all three doubles the score for 30 seconds.
- Each completed ramp lights the next **D-U-C-K** letter; all four gives an
  extra ball and 5000 points.
- A ball that falls down the right lane is saved to the plunger. A ball
  that falls through the middle drains. Three balls per game.

## Layout

- `game/index.html` — the page; `game/src/` is the game, one job per file:
  - `simulate.js` — state, the fixed-step simulation, and the rules
  - `physics.js` — circle/segment collision, flipper and ramp maths
  - `table.js` — every wall, bumper, target, rollover and ramp
  - `flippers.js` — the two bats and their snap
  - `ball.js` — ball states: plunger, play, ramp, lost
  - `scoring.js` — points, CAT multiplier, DUCK extra ball, messages
  - `audio.js` — synthesised WebAudio sounds, no audio files
  - `render.js` — all canvas drawing (pond, cat, duck, lights, HUD)
  - `input.js` — keyboard and mouse
  - `shots.js` — screenshot scenes (`?shot=start|play|ramp|end`)
  - `main.js` — boot and the browser loop
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's library.
- `serve.ts` — local static server (`node serve.ts`, then
  http://localhost:8080/game/).
- `shots.json` — the four screenshots and the scene that renders each.

## Screenshots

The four images in `screenshots/` are real renders of the game in a
browser: each `?shot=` scene plays the real rules forward with an
autopilot and freezes on its frame (see `game/src/shots.js`).
