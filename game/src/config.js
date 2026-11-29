// Shared constants for Comet Courier: arena size, physics tuning, tool list.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PLAY_TOP = 64;
export const TOOLBAR_Y = 648;
export const STEP = 1 / 60;
export const MAX_LAUNCH_SPEED = 460;
export const PROBE_RADIUS = 7;
export const CAPTURE_RADIUS = 36;
export const WELL_MU = 1500000;
export const REPULSOR_MU = -1200000;
export const BOOSTER_RADIUS = 26;
export const BOOSTER_KICK = 150;
export const SHIELD_RADIUS = 34;
export const TOOLS = [
  { id: 'well', label: 'Gravity Well', key: '1', color: '#7ee0ff' },
  { id: 'repulsor', label: 'Repulsor', key: '2', color: '#ff9de2' },
  { id: 'booster', label: 'Booster Pad', key: '3', color: '#ffd166' },
  { id: 'shield', label: 'Shield Ring', key: '4', color: '#9dffb0' },
  { id: 'eraser', label: 'Eraser', key: '5', color: '#ff8a8a' },
];
export const PALETTE = {
  space: '#070b1c',
  panel: '#101a38',
  panelEdge: '#2b4a8f',
  text: '#eaf3ff',
  dim: '#8fb0e8',
  gold: '#ffd166',
  cyan: '#7ee0ff',
  green: '#9dffb0',
  pink: '#ff9de2',
  red: '#ff8a8a',
};
export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}
export function seededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
