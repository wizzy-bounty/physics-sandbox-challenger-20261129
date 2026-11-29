// Toolbar behaviour: placing parts under the mission budget, erasing them.
import { PLAY_TOP, TOOLBAR_Y, VIEW_W } from './config.js';
import { makePart, partRadius } from './bodies.js';

export function partsUsed(state) {
  return state.parts.length;
}
function tooClose(x, y, point, clearance) {
  return Math.hypot(x - point.x, y - point.y) < clearance;
}
export function canPlace(state, x, y) {
  if (y < PLAY_TOP + 14 || y > TOOLBAR_Y - 14 || x < 16 || x > VIEW_W - 16) return false;
  if (partsUsed(state) >= state.mission.budget) return false;
  for (const planet of state.mission.planets) {
    if (tooClose(x, y, planet, planet.r + 26)) return false;
  }
  for (const rock of state.mission.asteroids) {
    if (tooClose(x, y, rock, rock.r + 22)) return false;
  }
  if (tooClose(x, y, state.mission.home, 52)) return false;
  if (tooClose(x, y, state.mission.target, 52)) return false;
  return true;
}
export function placeSelectedTool(state, x, y) {
  if (state.tool === 'eraser') return erasePartAt(state, x, y);
  if (!canPlace(state, x, y)) return false;
  state.parts.push(makePart(state.tool, x, y));
  state.events.push({ type: 'place', x, y });
  return true;
}
export function erasePartAt(state, x, y) {
  for (let i = state.parts.length - 1; i >= 0; i -= 1) {
    const part = state.parts[i];
    if (Math.hypot(x - part.x, y - part.y) <= partRadius(part) + 8) {
      state.parts.splice(i, 1);
      state.events.push({ type: 'erase', x, y });
      return true;
    }
  }
  return false;
}
export function clearParts(state) {
  state.parts = [];
}
export function toolbarSlotAt(x, y) {
  if (y < TOOLBAR_Y + 10 || y > TOOLBAR_Y + 58) return -1;
  const slotW = 168;
  const startX = 24;
  const index = Math.floor((x - startX) / slotW);
  if (index < 0 || index > 4) return -1;
  const local = (x - startX) % slotW;
  return local <= slotW - 10 ? index : -1;
}
