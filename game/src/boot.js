// Ember Harvest boot: owns the canvas, the clock and the screen
// machine (title, play, game over). In shot mode it stages one scene
// and paints exactly one frame, so the screenshot is deterministic.

import { FIELD } from './settings.js';
import { freshWorld, stepWorld } from './engine.js';
import { drawTitle, drawPlay, drawOver } from './draw.js';
import { makeControls, takePress } from './controls.js';
import { stageScene } from './scenes.js';
import { makeSeeded, rangeFrom } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '7');

function makeStars() {
  const rng = makeSeeded(1234);
  const stars = [];
  for (let i = 0; i < 110; i++) {
    stars.push({
      x: rangeFrom(rng, 0, FIELD.width),
      y: rangeFrom(rng, 0, FIELD.height - 40),
      size: rangeFrom(rng, 1, 3),
      twinkle: rangeFrom(rng, 0.3, 1),
    });
  }
  return stars;
}

const stars = makeStars();
const controls = makeControls(canvas);

if (shotName) {
  const staged = stageScene(shotName, seed);
  const world = staged.world;
  if (staged.screen === 'title') drawTitle(ctx, world, stars);
  else if (staged.screen === 'over') drawOver(ctx, world, stars);
  else drawPlay(ctx, world, stars);
} else {
  let screen = 'title';
  let world = freshWorld(seed);
  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const pressed = takePress(controls);

    if (screen === 'title') {
      if (pressed) {
        screen = 'play';
        world = freshWorld((Date.now() % 100000) + 1);
      }
      drawTitle(ctx, world, stars);
    } else if (screen === 'play') {
      world.catcherTarget = controls.targetX;
      stepWorld(world, dt, controls.move);
      drawPlay(ctx, world, stars);
      if (world.over) screen = 'over';
    } else {
      if (pressed) {
        screen = 'play';
        world = freshWorld((Date.now() % 100000) + 1);
      }
      drawOver(ctx, world, stars);
    }
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
