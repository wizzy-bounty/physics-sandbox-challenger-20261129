// Deterministic screenshot scenes: fixed builds and flights for the dossier.
import { makePart } from './bodies.js';
import { stepProbe } from './physics.js';
import { spawnBurst } from './effects.js';

export function applyShot(state, shot, loadMission) {
  state.frozen = true;
  if (shot === 4) {
    loadMission(0);
    state.mode = 'title';
    return;
  }
  state.mode = 'play';
  if (shot === 1) {
    loadMission(1);
    state.parts = [makePart('well', 610, 300), makePart('booster', 760, 470), makePart('shield', 980, 300)];
    state.probe.active = true;
    state.probe.x = 240;
    state.probe.y = 500;
    state.probe.vx = 320;
    state.probe.vy = -140;
    for (let i = 0; i < 120; i += 1) stepProbe(state, 1 / 60);
    state.events = [];
    state.elapsed = 4.6;
    state.score = 850;
    return;
  }
  if (shot === 2) {
    loadMission(0);
    state.parts = [makePart('well', 640, 205), makePart('booster', 880, 300)];
    state.aim.on = true;
    state.aim.x = 340;
    state.aim.y = 320;
    state.tool = 'well';
    return;
  }
  loadMission(0);
  state.parts = [makePart('well', 640, 205), makePart('shield', 900, 430)];
  state.probe.active = true;
  state.probe.x = state.mission.target.x;
  state.probe.y = state.mission.target.y;
  state.probe.delivered = true;
  state.probe.trail = [
    { x: 220, y: 330 }, { x: 420, y: 250 }, { x: 640, y: 215 },
    { x: 850, y: 280 }, { x: 1020, y: 335 }, { x: 1140, y: 360 },
  ];
  state.score = 1240;
  state.elapsed = 9.4;
  state.banner = 'DELIVERED +1,240';
  state.bannerSub = 'Cargo pod docked. Press Enter for the next mission.';
  spawnBurst(state, state.mission.target.x, state.mission.target.y, '#9dffb0', 30, 170);
}
