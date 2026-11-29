// Mouse and keyboard input: tool selection, part placement, drag-aim launch.
import { TOOLS, VIEW_W, VIEW_H } from './config.js';
import { placeSelectedTool, toolbarSlotAt, clearParts } from './tools.js';
import { resetProbe } from './bodies.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}
export function attachInput(canvas, state, actions) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(canvas, event);
    if (state.mode === 'title') { actions.start(); return; }
    const slot = toolbarSlotAt(p.x, p.y);
    if (slot >= 0) { state.tool = TOOLS[slot].id; return; }
    const home = state.mission.home;
    if (!state.probe.active && Math.hypot(p.x - home.x, p.y - home.y) < 70) {
      state.aim.on = true;
      state.aim.x = p.x;
      state.aim.y = p.y;
      return;
    }
    placeSelectedTool(state, p.x, p.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!state.aim.on) return;
    const p = canvasPoint(canvas, event);
    state.aim.x = p.x;
    state.aim.y = p.y;
  });
  canvas.addEventListener('pointerup', () => {
    if (!state.aim.on) return;
    state.aim.on = false;
    actions.launch();
  });
  window.addEventListener('keydown', (event) => {
    if (state.mode === 'title' && event.key === 'Enter') { actions.start(); return; }
    const tool = TOOLS.find((t) => t.key === event.key);
    if (tool) state.tool = tool.id;
    if (event.key === 'r' || event.key === 'R') resetProbe(state);
    if (event.key === 'c' || event.key === 'C') clearParts(state);
    if (event.key === 'p' || event.key === 'P') state.paused = !state.paused;
    if (event.key === 'Enter' && state.probe.delivered) actions.nextMission();
  });
}
