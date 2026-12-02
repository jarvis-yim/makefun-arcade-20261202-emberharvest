// A tiny seeded random source, so a screenshot scene can be replayed
// exactly: the same seed always deals the same falling pieces.

export function makeSeeded(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

export function rangeFrom(rng, low, high) {
  return low + rng() * (high - low);
}
