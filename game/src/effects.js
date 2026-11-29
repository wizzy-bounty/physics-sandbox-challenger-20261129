// Particles and flashes that make force visible: boosts, bounces, crashes.
export function spawnBurst(state, x, y, color, count, speed) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + (state.tick % 7) * 0.13;
    const v = speed * (0.45 + ((i * 37) % 10) / 14);
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      life: 0.7,
      maxLife: 0.7,
      color,
      size: 2 + (i % 3),
    });
  }
}
export function updateParticles(state, dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const part of state.parts) part.pulse = Math.max(0, part.pulse - dt * 2.2);
}
export function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
export function drainEvents(state, sfx) {
  for (const ev of state.events) {
    if (ev.type === 'boost') { spawnBurst(state, ev.x, ev.y, '#ffd166', 14, 130); sfx.boost(); }
    if (ev.type === 'shield') { spawnBurst(state, ev.x, ev.y, '#9dffb0', 10, 100); sfx.shield(); }
    if (ev.type === 'place') { spawnBurst(state, ev.x, ev.y, '#7ee0ff', 6, 60); sfx.place(); }
    if (ev.type === 'erase') { spawnBurst(state, ev.x, ev.y, '#ff8a8a', 6, 60); sfx.erase(); }
    if (ev.type === 'launch') { spawnBurst(state, ev.x, ev.y, '#ffffff', 12, 110); sfx.launch(); }
    if (ev.type === 'crash') { spawnBurst(state, ev.x, ev.y, '#ff8a8a', 26, 190); sfx.crash(); }
    if (ev.type === 'deliver') { spawnBurst(state, ev.x, ev.y, '#9dffb0', 30, 170); sfx.deliver(); }
  }
  state.events = [];
}
