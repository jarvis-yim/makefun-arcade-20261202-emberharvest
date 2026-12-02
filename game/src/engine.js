// Ember Harvest engine: the world state, falling pieces, catching,
// scoring, streaks, waves and lives. No drawing happens here, and no
// input is read here, so a scene can be played forward headlessly.

import { CATCHER, FALLING, SPAWN, RULES, FIELD } from './settings.js';
import { makeSeeded, rangeFrom } from './random.js';

export const KIND_EMBER = 'ember';
export const KIND_CINDER = 'cinder';
export const KIND_GOLD = 'gold';
export const KIND_HEART = 'heart';

export function freshWorld(seed) {
  return {
    seed,
    rng: makeSeeded(seed),
    score: 0,
    best: 0,
    lives: RULES.startLives,
    wave: 1,
    embersCaught: 0,
    embersInWave: 0,
    streak: 0,
    bestStreak: 0,
    elapsed: 0,
    spawnTimer: 0.4,
    catcherX: CATCHER.startX,
    catcherTarget: null,
    items: [],
    sparks: [],
    banner: '',
    bannerTimer: 0,
    over: false,
    overReason: '',
    flashes: 0,
  };
}

function waveSpeed(world) {
  return Math.min(
    FALLING.maxSpeed,
    FALLING.baseSpeed + (world.wave - 1) * FALLING.speedPerWave,
  );
}

function spawnGap(world) {
  return Math.max(
    SPAWN.minGapSeconds,
    SPAWN.startGapSeconds - (world.wave - 1) * SPAWN.gapShrinkPerWave,
  );
}

function rollKind(world) {
  const roll = world.rng();
  if (roll < SPAWN.emberChance) return KIND_EMBER;
  if (roll < SPAWN.emberChance + SPAWN.cinderChance) return KIND_CINDER;
  if (roll < SPAWN.emberChance + SPAWN.cinderChance + SPAWN.goldChance) return KIND_GOLD;
  return KIND_HEART;
}

function dropOne(world) {
  const kind = rollKind(world);
  const radius =
    kind === KIND_CINDER ? FALLING.cinderRadius
    : kind === KIND_GOLD ? FALLING.goldRadius
    : kind === KIND_HEART ? FALLING.heartRadius
    : FALLING.emberRadius;
  const speed = waveSpeed(world) * rangeFrom(world.rng, 0.85, 1.25);
  world.items.push({
    kind,
    x: rangeFrom(world.rng, radius + 8, FIELD.width - radius - 8),
    y: -radius - 4,
    radius,
    speed,
    sway: rangeFrom(world.rng, 0, Math.PI * 2),
    swaySpeed: rangeFrom(world.rng, 0.6, 1.6),
    caught: false,
    gone: false,
  });
}

function burst(world, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    world.sparks.push({
      x,
      y,
      vx: rangeFrom(world.rng, -140, 140),
      vy: rangeFrom(world.rng, -180, -20),
      life: rangeFrom(world.rng, 0.3, 0.8),
      maxLife: 0.8,
      color,
      size: rangeFrom(world.rng, 2, 5),
    });
  }
}

function raiseWave(world) {
  if (world.wave >= RULES.maxWave) return;
  world.wave += 1;
  world.embersInWave = 0;
  world.banner = 'WAVE ' + world.wave;
  world.bannerTimer = 1.6;
}

function loseLife(world, reason) {
  world.lives -= 1;
  world.streak = 0;
  world.flashes = 0.35;
  world.overReason = reason;
  if (world.lives <= 0) {
    world.lives = 0;
    world.over = true;
  }
}

export function catchItem(world, item) {
  item.caught = true;
  item.gone = true;
  if (item.kind === KIND_CINDER) {
    burst(world, item.x, item.y, '#ff5d5d', 18);
    loseLife(world, 'A cinder smashed the basket.');
    return;
  }
  if (item.kind === KIND_HEART) {
    world.lives = Math.min(RULES.maxLives, world.lives + 1);
    burst(world, item.x, item.y, '#ff6b9d', 14);
    return;
  }
  const points = item.kind === KIND_GOLD ? RULES.goldPoints : RULES.emberPoints;
  world.score += points;
  world.streak += 1;
  world.bestStreak = Math.max(world.bestStreak, world.streak);
  if (item.kind === KIND_EMBER) {
    world.embersCaught += 1;
    world.embersInWave += 1;
    burst(world, item.x, item.y, '#ffb03a', 8);
    if (world.streak % RULES.streakBonusEvery === 0) {
      world.score += RULES.streakBonusPoints;
      world.banner = 'STREAK +' + RULES.streakBonusPoints;
      world.bannerTimer = 1.0;
    }
    if (world.embersInWave >= RULES.embersPerWave) raiseWave(world);
  } else {
    burst(world, item.x, item.y, '#ffd94d', 16);
  }
}

function overlapsCatcher(world, item) {
  const top = CATCHER.y;
  const bottom = CATCHER.y + CATCHER.height;
  const left = world.catcherX;
  const right = world.catcherX + CATCHER.width;
  return (
    item.y + item.radius > top &&
    item.y - item.radius < bottom &&
    item.x + item.radius > left &&
    item.x - item.radius < right
  );
}

export function stepWorld(world, dt, move) {
  if (world.over) return;
  world.elapsed += dt;
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.flashes > 0) world.flashes -= dt;

  const target =
    world.catcherTarget !== null
      ? world.catcherTarget
      : world.catcherX + move * CATCHER.speed * dt;
  const clamped = Math.max(0, Math.min(FIELD.width - CATCHER.width, target));
  world.catcherX = clamped;

  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    dropOne(world);
    world.spawnTimer = spawnGap(world) * rangeFrom(world.rng, 0.7, 1.3);
  }

  for (const item of world.items) {
    item.sway += item.swaySpeed * dt;
    item.y += item.speed * dt;
    item.x += Math.sin(item.sway) * 18 * dt;
    if (overlapsCatcher(world, item)) {
      catchItem(world, item);
      if (world.over) break;
    } else if (item.y - item.radius > FIELD.height) {
      item.gone = true;
      if (item.kind === KIND_EMBER) world.streak = 0;
    }
  }
  world.items = world.items.filter((item) => !item.gone);

  for (const spark of world.sparks) {
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vy += 320 * dt;
    spark.life -= dt;
  }
  world.sparks = world.sparks.filter((spark) => spark.life > 0);

  if (world.score > world.best) world.best = world.score;
}
