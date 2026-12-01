// Tidebound input: WASD / arrows to walk the reef, Space or F (or click) to
// salvage, catch crabs and swing the hook at sharks, 1-4 to build, Q to eat
// a coconut, E to eat crab (cooked first), C to cook at the fire, L to sail
// on a finished raft, P pause, M mute, R restart, Enter to start.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let clicked = false;

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (!keys.has(key)) pressed.add(key);
    keys.add(key);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  canvas.addEventListener('pointerdown', () => { clicked = true; });

  return {
    axis() {
      let x = 0;
      let y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len };
    },
    justPressed(key) {
      return pressed.has(key);
    },
    actionClicked() {
      const was = clicked;
      clicked = false;
      return was;
    },
    endFrame() {
      pressed.clear();
    },
  };
}
