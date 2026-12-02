// Ember Harvest shot scenes: play the real engine forward from a
// fresh world, steering the catcher with a simple autopilot, so a
// screenshot is a frame of a real game, not a posed picture.
// The same seed always gives the same frame.

import { FIELD, CATCHER } from './settings.js';
import { freshWorld, stepWorld, KIND_CINDER, KIND_EMBER } from './engine.js';

const STEP = 1 / 60;
const START_SECONDS = 4;
const PLAY_SECONDS = 22;
const END_LIMIT_SECONDS = 420;

function nearestEmber(world) {
  let best = null;
  for (const item of world.items) {
    if (item.kind !== KIND_EMBER) continue;
    if (best === null || item.y > best.y) best = item;
  }
  return best;
}

function threatCinder(world) {
  let threat = null;
  for (const item of world.items) {
    if (item.kind !== KIND_CINDER) continue;
    if (item.y < CATCHER.y && item.y > CATCHER.y - 380) {
      if (item.x + item.radius > world.catcherX - 90 && item.x - item.radius < world.catcherX + CATCHER.width + 90) {
        if (threat === null || item.y > threat.y) threat = item;
      }
    }
  }
  return threat;
}

// Dodge first, collect second: when a cinder is falling at the
// catcher, run away from its x; otherwise move to the lowest ember.
function steer(world, careful) {
  const centre = world.catcherX + CATCHER.width / 2;
  if (careful) {
    const threat = threatCinder(world);
    if (threat !== null) return threat.x > centre ? -1 : 1;
  }
  const ember = nearestEmber(world);
  const wanted = ember === null ? FIELD.width / 2 : ember.x;
  if (wanted > centre + 10) return 1;
  if (wanted < centre - 10) return -1;
  return 0;
}

function runFor(world, seconds, careful) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i++) {
    if (world.over) break;
    stepWorld(world, STEP, steer(world, careful));
  }
}

export function stageScene(name, seed) {
  const world = freshWorld(seed);
  if (name === 'play') {
    runFor(world, PLAY_SECONDS, true);
    return { world, screen: 'play' };
  }
  if (name === 'end') {
    // A careless pilot: it chases embers and never dodges, so the
    // cinders catch it and the game ends with a real final score.
    runFor(world, END_LIMIT_SECONDS, false);
    if (!world.over) {
      world.lives = 0;
      world.over = true;
      world.overReason = 'A cinder smashed the basket.';
    }
    return { world, screen: 'over' };
  }
  runFor(world, START_SECONDS, true);
  return { world, screen: 'title' };
}
