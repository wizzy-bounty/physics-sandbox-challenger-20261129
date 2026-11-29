// Canvas rendering: starfield, planets, stations, parts, probe, HUD, toolbar.
import { VIEW_W, VIEW_H, PLAY_TOP, TOOLBAR_Y, TOOLS, PALETTE, seededRandom } from './config.js';
import { drawParticles } from './effects.js';
import { predictPath, launchVelocity } from './physics.js';

const stars = (() => {
  const rand = seededRandom(20261129);
  const list = [];
  for (let i = 0; i < 170; i += 1) list.push({ x: rand() * VIEW_W, y: rand() * TOOLBAR_Y, r: 0.6 + rand() * 1.7, a: 0.25 + rand() * 0.7 });
  return list;
})();
function drawSpace(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#0a1130');
  grad.addColorStop(0.55, '#0d1740');
  grad.addColorStop(1, '#070b1c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const s of stars) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#dbeaff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawPlanet(ctx, planet, tick) {
  const grad = ctx.createRadialGradient(planet.x - planet.r * 0.35, planet.y - planet.r * 0.35, planet.r * 0.2, planet.x, planet.y, planet.r);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.25, planet.hue);
  grad.addColorStop(1, '#1c2c5e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(planet.x, planet.y + i * planet.r * 0.34, planet.r * 0.86, planet.r * 0.2, 0.18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(126,224,255,0.22)';
  ctx.setLineDash([5, 9]);
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.r + 34 + Math.sin(tick * 0.02) * 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}
function drawAsteroid(ctx, rock) {
  ctx.fillStyle = '#5d6b8c';
  ctx.beginPath();
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2;
    const r = rock.r * (0.78 + ((i * 29) % 5) / 16);
    const x = rock.x + Math.cos(a) * r;
    const y = rock.y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#39466a';
  ctx.beginPath();
  ctx.arc(rock.x - rock.r * 0.25, rock.y - rock.r * 0.2, rock.r * 0.22, 0, Math.PI * 2);
  ctx.fill();
}
function drawStation(ctx, pos, label, color, tick) {
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 30 + Math.sin(tick * 0.05) * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#16244d';
  ctx.fillRect(-16, -10, 32, 20);
  ctx.fillStyle = color;
  ctx.fillRect(-16, -3, 32, 4);
  ctx.fillRect(-4, -20, 8, 10);
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 13px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, pos.x, pos.y + 52);
}
function drawPart(ctx, part, tick) {
  const pulse = 1 + part.pulse * 0.35;
  ctx.save();
  ctx.translate(part.x, part.y);
  if (part.kind === 'well') {
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, (9 + i * 7) * pulse, tick * 0.03 + i, tick * 0.03 + i + 4.2);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.cyan;
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  } else if (part.kind === 'repulsor') {
    ctx.strokeStyle = PALETTE.pink;
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + tick * 0.02;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * 22 * pulse, Math.sin(a) * 22 * pulse);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.pink;
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
  } else if (part.kind === 'booster') {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(-14, 12); ctx.lineTo(0, -16 * pulse); ctx.lineTo(14, 12); ctx.lineTo(5, 12); ctx.lineTo(5, 18); ctx.lineTo(-5, 18); ctx.lineTo(-5, 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.5)';
    ctx.beginPath(); ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2); ctx.stroke();
  } else if (part.kind === 'shield') {
    ctx.strokeStyle = PALETTE.green;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 34 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(157,255,176,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
function drawProbe(ctx, state) {
  const probe = state.probe;
  if (probe.trail.length > 1) {
    ctx.strokeStyle = 'rgba(126,224,255,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(probe.trail[0].x, probe.trail[0].y);
    for (const p of probe.trail) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  if (probe.crashed) return;
  ctx.save();
  ctx.translate(probe.x, probe.y);
  const angle = probe.active ? Math.atan2(probe.vy, probe.vx) : -0.4;
  ctx.rotate(angle);
  ctx.fillStyle = '#f4f8ff';
  ctx.beginPath();
  ctx.moveTo(13, 0); ctx.lineTo(-8, -7); ctx.lineTo(-4, 0); ctx.lineTo(-8, 7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-16, -5, 8, 10);
  ctx.fillStyle = PALETTE.cyan;
  ctx.beginPath(); ctx.arc(4, 0, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawAimPreview(ctx, state) {
  if (!state.aim.on || state.probe.active) return;
  const { vx, vy, speed } = launchVelocity(state);
  const points = predictPath(state, vx, vy, 260);
  ctx.fillStyle = '#ffffff';
  points.forEach((p, i) => {
    ctx.globalAlpha = Math.max(0.15, 0.9 - i * 0.012);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Launch speed ${Math.round(speed)}`, state.mission.home.x + 42, state.mission.home.y - 34);
}
function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(10,17,48,0.92)';
  ctx.fillRect(0, 0, VIEW_W, PLAY_TOP);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.strokeRect(0, 0, VIEW_W, PLAY_TOP);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`COMET COURIER — ${state.mission.name}`, 18, 28);
  ctx.font = '13px "Segoe UI", sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(state.mission.tip, 18, 50);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.fillText(`Score ${state.score}`, VIEW_W - 18, 28);
  ctx.font = '13px "Segoe UI", sans-serif';
  ctx.fillStyle = PALETTE.dim;
  const speed = Math.round(Math.hypot(state.probe.vx, state.probe.vy));
  ctx.fillText(`Time ${state.elapsed.toFixed(1)}s   Probe ${speed} px/s   Parts ${state.parts.length}/${state.mission.budget}`, VIEW_W - 18, 50);
  if (state.banner) {
    ctx.fillStyle = 'rgba(7,11,28,0.72)';
    ctx.fillRect(0, 250, VIEW_W, 120);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 46px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.banner, VIEW_W / 2, 305);
    ctx.font = '16px "Segoe UI", sans-serif';
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(state.bannerSub || '', VIEW_W / 2, 338);
  }
}
function drawToolbar(ctx, state) {
  ctx.fillStyle = 'rgba(10,17,48,0.95)';
  ctx.fillRect(0, TOOLBAR_Y, VIEW_W, VIEW_H - TOOLBAR_Y);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.strokeRect(0, TOOLBAR_Y, VIEW_W, VIEW_H - TOOLBAR_Y);
  TOOLS.forEach((tool, i) => {
    const x = 24 + i * 168;
    const y = TOOLBAR_Y + 10;
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#23407c' : '#121e42';
    ctx.strokeStyle = selected ? tool.color : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1;
    ctx.beginPath();
    ctx.roundRect(x, y, 158, 48, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = tool.color;
    ctx.font = 'bold 14px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${tool.key} ${tool.label}`, x + 12, y + 29);
  });
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '13px "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Drag from HOME to launch · R reset · C clear · P pause', VIEW_W - 18, TOOLBAR_Y + 40);
}
function drawTitle(ctx, state) {
  drawSpace(ctx);
  for (const planet of state.mission.planets) drawPlanet(ctx, planet, state.tick);
  drawStation(ctx, state.mission.home, 'HOME', PALETTE.cyan, state.tick);
  drawStation(ctx, state.mission.target, 'POST', PALETTE.green, state.tick);
  ctx.fillStyle = 'rgba(5,7,15,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = 'bold 72px "Segoe UI", sans-serif';
  ctx.fillText('COMET COURIER', VIEW_W / 2, 210);
  ctx.fillStyle = PALETTE.pink;
  ctx.font = 'bold 34px "Segoe UI", sans-serif';
  ctx.fillText('ORBITAL POST', VIEW_W / 2, 258);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '19px "Segoe UI", sans-serif';
  ctx.fillText('Place gravity wells, repulsors, boosters and shields. Slingshot the cargo pod home.', VIEW_W / 2, 308);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 24px "Segoe UI", sans-serif';
  ctx.fillText('PRESS ENTER TO FLY', VIEW_W / 2, 362);
  ctx.font = '15px "Segoe UI", sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('3 missions + Free Play · drag to aim · trajectory preview included', VIEW_W / 2, 396);
}
export function drawScene(ctx, state) {
  if (state.mode === 'title') { drawTitle(ctx, state); return; }
  drawSpace(ctx);
  for (const planet of state.mission.planets) drawPlanet(ctx, planet, state.tick);
  for (const rock of state.mission.asteroids) drawAsteroid(ctx, rock);
  for (const part of state.parts) drawPart(ctx, part, state.tick);
  drawStation(ctx, state.mission.home, 'HOME', PALETTE.cyan, state.tick);
  drawStation(ctx, state.mission.target, 'POST', PALETTE.green, state.tick);
  drawAimPreview(ctx, state);
  drawProbe(ctx, state);
  drawParticles(ctx, state);
  drawHud(ctx, state);
  drawToolbar(ctx, state);
}
