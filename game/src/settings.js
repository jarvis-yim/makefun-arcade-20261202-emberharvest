// Ember Harvest: every tunable number for the game lives here, in one place.
// The field is 1280 by 720, the size the screenshots are taken at.

export const FIELD = { width: 1280, height: 720 };

export const CATCHER = {
  width: 132,
  height: 46,
  y: 636,
  speed: 620,
  startX: 574,
};

export const FALLING = {
  emberRadius: 13,
  cinderRadius: 17,
  goldRadius: 15,
  heartRadius: 14,
  baseSpeed: 150,
  speedPerWave: 42,
  maxSpeed: 520,
};

export const SPAWN = {
  startGapSeconds: 0.85,
  minGapSeconds: 0.28,
  gapShrinkPerWave: 0.06,
  emberChance: 0.68,
  cinderChance: 0.22,
  goldChance: 0.07,
  heartChance: 0.03,
};

export const RULES = {
  startLives: 3,
  maxLives: 5,
  emberPoints: 10,
  goldPoints: 50,
  streakBonusEvery: 5,
  streakBonusPoints: 25,
  embersPerWave: 15,
  maxWave: 12,
};

export const COLORS = {
  skyTop: '#0b1026',
  skyBottom: '#2a1a4a',
  ground: '#171233',
  ember: '#ffb03a',
  emberCore: '#ffe9a8',
  cinder: '#8a2f2f',
  cinderEdge: '#d96a4a',
  gold: '#ffd94d',
  heart: '#ff6b9d',
  catcherWood: '#7a4a21',
  catcherRim: '#e8a94f',
  catcherGlow: '#ffc95e',
  text: '#fff6dd',
  dimText: '#c9b8e8',
  danger: '#ff5d5d',
  banner: '#ffe9a8',
};

export const HUD = {
  scoreSize: 44,
  smallSize: 26,
  titleSize: 92,
  overSize: 84,
  finalSize: 56,
};
