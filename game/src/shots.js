// Screenshot scenes (?shot=start|play|ramp|end&seed=N), the kit's own
// pattern: each scene plays the real rules forward from a fresh game for
// a fixed number of steps, steered by a simple autopilot, so the frame is
// what a short real game looks like and the same seed always gives the
// same frame. The game freezes on that frame for the screenshot.

import { STEP, createGame, startGame, stepGame } from './simulate.js';

const PLAY_SECONDS = 14;
const RAMP_LIMIT_SECONDS = 60;
const END_LIMIT_SECONDS = 150;

export function readShot() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name) return null;
  const seed = parseInt(params.get('seed') || '1', 10) || 1;
  return { name, seed };
}

/**
 * The autopilot: launch with a fixed power, then flip a flipper when the
 * ball is falling toward it. The flip zone starts well above the
 * flippers and the two zones overlap in the middle, so a central ball
 * gets both flippers. mode 'end' never flips, so the balls drain.
 */
export function autopilot(game, mode) {
  const input = { left: false, right: false, space: false };
  const ball = game.ball;
  if (game.screen !== 'playing') return input;
  if (ball.state === 'plunger') {
    if (mode === 'end') {
      input.space = game.charge < 0.35;
    } else {
      input.space = game.charge < 0.8;
    }
    return input;
  }
  if (mode === 'end') return input;
  if (ball.state === 'play' && ball.vy > 0 && ball.y > 480) {
    if (ball.x < 260) input.left = true;
    if (ball.x > 220) input.right = true;
  }
  return input;
}

/**
 * Run one scene synchronously and leave the game frozen on its frame.
 * Returns true when the scene produced a frame to screenshot.
 */
export function runShot(game, name) {
  if (name === 'start') {
    game.screen = 'title';
    game.frozen = true;
    return true;
  }
  startGame(game);
  const mode = name === 'end' ? 'end' : 'play';
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'ramp' ? RAMP_LIMIT_SECONDS : PLAY_SECONDS;
  const steps = Math.floor(limit / STEP);
  for (let i = 0; i < steps; i += 1) {
    game.input = autopilot(game, mode);
    stepGame(game, STEP);
    if (name === 'ramp' && game.ball.state === 'ramp' && game.ball.rampT >= 0.45 && game.ball.rampT <= 0.6) {
      game.frozen = true;
      return true;
    }
    if (name === 'end' && game.screen === 'gameover') {
      game.frozen = true;
      return true;
    }
  }
  if (name === 'ramp') {
    // No ramp ride happened in the window: fall back to a play frame.
    return runShot(game, 'play');
  }
  game.frozen = true;
  return true;
}

/** Build a fresh game already frozen on the requested scene, if any. */
export function gameForShot() {
  const game = createGame();
  const shot = readShot();
  if (!shot) return { game, shot: null };
  runShot(game, shot.name);
  return { game, shot };
}
