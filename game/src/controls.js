// Ember Harvest controls: keyboard and mouse, nothing else.
// The game reads a single number each frame: -1 left, 0 still, 1 right.
// Mouse sets a target x instead, so both kinds of play feel instant.

import { FIELD, CATCHER } from './settings.js';

export function makeControls(canvas) {
  const keys = new Set();
  const state = { move: 0, targetX: null, pressedStart: false, pressedRestart: false };

  function refreshMove() {
    let move = 0;
    if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) move -= 1;
    if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) move += 1;
    state.move = move;
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    keys.add(event.key);
    if (event.key === ' ' || event.key === 'Enter') state.pressedStart = true;
    if (event.key === 'r' || event.key === 'R') state.pressedRestart = true;
    refreshMove();
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.key);
    refreshMove();
  });

  window.addEventListener('blur', () => {
    keys.clear();
    refreshMove();
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = FIELD.width / rect.width;
    const x = (event.clientX - rect.left) * scale - CATCHER.width / 2;
    state.targetX = Math.max(0, Math.min(FIELD.width - CATCHER.width, x));
  });

  canvas.addEventListener('mousedown', () => {
    state.pressedStart = true;
    state.pressedRestart = true;
  });

  return state;
}

export function takePress(state) {
  const pressed = state.pressedStart || state.pressedRestart;
  state.pressedStart = false;
  state.pressedRestart = false;
  return pressed;
}
