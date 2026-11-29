// Gravity integration: planets and placed parts pull or push the probe.
import { WELL_MU, REPULSOR_MU, BOOSTER_RADIUS, BOOSTER_KICK, SHIELD_RADIUS, CAPTURE_RADIUS, PROBE_RADIUS, VIEW_W, VIEW_H, PLAY_TOP, TOOLBAR_Y } from './config.js';

export function gravitySources(state) {
  const sources = [];
  for (const planet of state.mission.planets) sources.push({ x: planet.x, y: planet.y, mu: planet.mu });
  for (const part of state.parts) {
    if (part.kind === 'well') sources.push({ x: part.x, y: part.y, mu: WELL_MU });
    if (part.kind === 'repulsor') sources.push({ x: part.x, y: part.y, mu: REPULSOR_MU });
  }
  return sources;
}
export function gravityAccel(x, y, sources) {
  let ax = 0;
  let ay = 0;
  for (const s of sources) {
    const dx = s.x - x;
    const dy = s.y - y;
    const d2 = dx * dx + dy * dy + 900;
    const inv = s.mu / (d2 * Math.sqrt(d2));
    ax += dx * inv;
    ay += dy * inv;
  }
  return { ax, ay };
}
export function stepProbe(state, dt) {
  const probe = state.probe;
  if (!probe.active || probe.delivered || probe.crashed) return 'idle';
  const sources = gravitySources(state);
  const { ax, ay } = gravityAccel(probe.x, probe.y, sources);
  probe.vx += ax * dt;
  probe.vy += ay * dt;
  probe.x += probe.vx * dt;
  probe.y += probe.vy * dt;
  probe.boostCooldown = Math.max(0, probe.boostCooldown - dt);
  probe.trail.push({ x: probe.x, y: probe.y });
  if (probe.trail.length > 260) probe.trail.shift();
  for (const part of state.parts) {
    const dx = probe.x - part.x;
    const dy = probe.y - part.y;
    const dist = Math.hypot(dx, dy);
    if (part.kind === 'booster' && dist < BOOSTER_RADIUS && probe.boostCooldown <= 0) {
      const speed = Math.max(60, Math.hypot(probe.vx, probe.vy));
      probe.vx += (probe.vx / speed) * BOOSTER_KICK;
      probe.vy += (probe.vy / speed) * BOOSTER_KICK;
      probe.boostCooldown = 0.8;
      part.pulse = 1;
      state.events.push({ type: 'boost', x: probe.x, y: probe.y });
    }
    if (part.kind === 'shield' && dist < SHIELD_RADIUS && dist > 1) {
      const nx = dx / dist;
      const ny = dy / dist;
      const dot = probe.vx * nx + probe.vy * ny;
      if (dot < 0) {
        probe.vx -= 2 * dot * nx;
        probe.vy -= 2 * dot * ny;
        probe.x = part.x + nx * SHIELD_RADIUS;
        probe.y = part.y + ny * SHIELD_RADIUS;
        part.pulse = 1;
        state.events.push({ type: 'shield', x: probe.x, y: probe.y });
      }
    }
  }
  for (const planet of state.mission.planets) {
    if (Math.hypot(probe.x - planet.x, probe.y - planet.y) < planet.r + PROBE_RADIUS) {
      probe.crashed = true;
      return 'crashed';
    }
  }
  for (const rock of state.mission.asteroids) {
    if (Math.hypot(probe.x - rock.x, probe.y - rock.y) < rock.r + PROBE_RADIUS) {
      probe.crashed = true;
      return 'crashed';
    }
  }
  const target = state.mission.target;
  if (Math.hypot(probe.x - target.x, probe.y - target.y) < CAPTURE_RADIUS) {
    probe.delivered = true;
    return 'delivered';
  }
  if (probe.x < -40 || probe.x > VIEW_W + 40 || probe.y < PLAY_TOP - 60 || probe.y > TOOLBAR_Y + 30) {
    probe.crashed = true;
    return 'lost';
  }
  return 'flying';
}
export function predictPath(state, vx, vy, steps) {
  const ghost = {
    mission: state.mission,
    parts: state.parts,
    events: [],
    probe: { x: state.mission.home.x, y: state.mission.home.y, vx, vy, active: true, delivered: false, crashed: false, trail: [], boostCooldown: 0 },
  };
  const points = [];
  for (let i = 0; i < steps; i += 1) {
    const result = stepProbe(ghost, 1 / 60);
    if (i % 4 === 0) points.push({ x: ghost.probe.x, y: ghost.probe.y });
    if (result !== 'flying') break;
  }
  return points;
}
export function launchVelocity(state) {
  const aim = state.aim;
  const dx = aim.x - state.mission.home.x;
  const dy = aim.y - state.mission.home.y;
  const len = Math.hypot(dx, dy) || 1;
  const speed = Math.min(460, len * 1.6);
  return { vx: (dx / len) * speed, vy: (dy / len) * speed, speed };
}
