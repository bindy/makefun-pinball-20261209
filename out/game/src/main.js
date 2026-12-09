// Boot and the browser loop: canvas setup, fixed-step updates, input
// wiring, and the ?shot= screenshot scenes. The game itself lives in
// simulate.js; this file only connects it to the page.

import { TABLE_WIDTH, TABLE_HEIGHT } from './table.js';
import { STEP, createGame, startGame, stepGame } from './simulate.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { unlockAudio, playSound } from './audio.js';
import { gameForShot } from './shots.js';

const SCALE = 2;

const canvas = document.getElementById('game');
canvas.width = TABLE_WIDTH * SCALE;
canvas.height = TABLE_HEIGHT * SCALE;
const ctx = canvas.getContext('2d');

const { game, shot } = gameForShot();
window.__game = game;

function render() {
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  draw(ctx, game);
}

function startFromTitle() {
  unlockAudio();
  if (game.screen === 'title') {
    startGame(game);
    playSound('click');
  }
}

attachInput(canvas, {
  onLeft: (down) => {
    unlockAudio();
    game.input.left = down;
  },
  onRight: (down) => {
    unlockAudio();
    game.input.right = down;
  },
  onSpaceDown: () => {
    unlockAudio();
    if (game.screen === 'title') startFromTitle();
    else game.input.space = true;
  },
  onSpaceUp: () => {
    game.input.space = false;
  },
  onEnter: () => {
    unlockAudio();
    if (game.screen === 'gameover') startGame(game);
    else if (game.screen === 'title') startFromTitle();
  },
});

canvas.addEventListener('mousedown', () => {
  if (game.screen === 'title') startFromTitle();
});

if (shot) {
  // Screenshot scene: the frame is already frozen, render it once.
  render();
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += elapsed;
    let n = 0;
    while (acc >= STEP && n < 8) {
      stepGame(game, STEP);
      acc -= STEP;
      n += 1;
    }
    if (n === 8) acc = 0; // dropped too far behind: skip ahead, never spiral
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
