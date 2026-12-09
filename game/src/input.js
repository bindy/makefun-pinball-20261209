// Input: keyboard and mouse, desktop only. Left flipper is Z or Left or a
// click on the left half; right flipper is / or Right or a click on the
// right half. Space charges the plunger (and starts the game); Enter
// restarts after game over.

export function attachInput(canvas, hooks) {
  const leftKeys = new Set(['KeyZ', 'ArrowLeft']);
  const rightKeys = new Set(['Slash', 'ArrowRight']);

  function pressLeft(down) {
    hooks.onLeft(down);
  }
  function pressRight(down) {
    hooks.onRight(down);
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (leftKeys.has(e.code)) {
      e.preventDefault();
      pressLeft(true);
    } else if (rightKeys.has(e.code)) {
      e.preventDefault();
      pressRight(true);
    } else if (e.code === 'Space') {
      e.preventDefault();
      hooks.onSpaceDown();
    } else if (e.code === 'Enter') {
      hooks.onEnter();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (leftKeys.has(e.code)) pressLeft(false);
    else if (rightKeys.has(e.code)) pressRight(false);
    else if (e.code === 'Space') hooks.onSpaceUp();
  });

  function halfOf(clientX) {
    const rect = canvas.getBoundingClientRect();
    return clientX < rect.left + rect.width / 2 ? 'left' : 'right';
  }
  canvas.addEventListener('mousedown', (e) => {
    if (halfOf(e.clientX) === 'left') pressLeft(true);
    else pressRight(true);
  });
  window.addEventListener('mouseup', () => {
    pressLeft(false);
    pressRight(false);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
