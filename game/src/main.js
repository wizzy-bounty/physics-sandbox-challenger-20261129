// Comet Courier entry point: game state, fixed-step loop, scoring.
import { STEP } from './config.js';
import { missionAt } from './missions.js';
import { makeProbe, resetProbe } from './bodies.js';
import { stepProbe, launchVelocity } from './physics.js';
import { updateParticles, drainEvents } from './effects.js';
import { drawScene } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = {
  mode: 'title',
  missionIndex: 0,
  mission: missionAt(0),
  parts: [],
  probe: makeProbe(missionAt(0).home),
  tool: 'well',
  aim: { on: false, x: 0, y: 0 },
  particles: [],
  events: [],
  score: 0,
  elapsed: 0,
  tick: 0,
  paused: false,
  frozen: false,
  banner: '',
  bannerSub: '',
  scored: false,
};
function loadMission(index) {
  state.missionIndex = index;
  state.mission = missionAt(index);
  state.parts = [];
  state.particles = [];
  state.events = [];
  state.scored = false;
  resetProbe(state);
}
function launch() {
  if (state.probe.active) return;
  const { vx, vy, speed } = launchVelocity(state);
  if (speed < 40) return;
  state.probe.vx = vx;
  state.probe.vy = vy;
  state.probe.active = true;
  state.events.push({ type: 'launch', x: state.probe.x, y: state.probe.y });
}
function settleFlight(result) {
  if (result === 'delivered' && !state.scored) {
    state.scored = true;
    const timeBonus = Math.max(0, Math.round(600 - state.elapsed * 12));
    const partsBonus = (state.mission.budget - state.parts.length) * 50;
    const gained = 1000 + timeBonus + partsBonus;
    state.score += gained;
    state.banner = `DELIVERED +${gained.toLocaleString('en-US')}`;
    state.bannerSub = 'Cargo pod docked. Press Enter for the next mission.';
    state.events.push({ type: 'deliver', x: state.probe.x, y: state.probe.y });
  }
  if (result === 'crashed' || result === 'lost') {
    state.banner = result === 'lost' ? 'POD LOST' : 'POD CRASHED';
    state.bannerSub = 'Your build stays. Adjust the parts and launch again (R).';
    state.events.push({ type: 'crash', x: state.probe.x, y: state.probe.y });
  }
}
function step(dt) {
  state.tick += 1;
  if (state.mode !== 'play' || state.paused || state.frozen) return;
  if (state.probe.active && !state.probe.delivered && !state.probe.crashed) {
    state.elapsed += dt;
    settleFlight(stepProbe(state, dt));
  }
  updateParticles(state, dt);
  drainEvents(state, sfx);
}
const actions = {
  start() { state.mode = 'play'; loadMission(state.missionIndex); },
  launch,
  nextMission() {
    const next = state.missionIndex + 1 >= 4 ? 0 : state.missionIndex + 1;
    loadMission(next);
  },
};
attachInput(canvas, state, actions);
const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) {
  document.body.classList.add('shot');
  applyShot(state, Number(shotParam) || 1, loadMission);
}
let last = performance.now();
let acc = 0;
function frame(now) {
  acc += Math.min(0.1, (now - last) / 1000);
  last = now;
  while (acc >= STEP) {
    step(STEP);
    acc -= STEP;
  }
  drawScene(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
