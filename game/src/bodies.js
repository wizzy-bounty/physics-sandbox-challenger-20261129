// Body factories: the cargo probe and the parts the player places.
export function makeProbe(home) {
  return {
    x: home.x,
    y: home.y,
    vx: 0,
    vy: 0,
    active: false,
    delivered: false,
    crashed: false,
    trail: [],
    boostCooldown: 0,
  };
}
export function makePart(kind, x, y) {
  return { kind, x, y, pulse: 0 };
}
export function resetProbe(state) {
  const mission = state.mission;
  state.probe = makeProbe(mission.home);
  state.elapsed = 0;
  state.banner = '';
  state.bannerTimer = 0;
}
export function partRadius(part) {
  if (part.kind === 'booster') return 26;
  if (part.kind === 'shield') return 34;
  return 18;
}
