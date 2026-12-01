// Tidebound HUD: health, hunger and thirst readouts with numbers, a
// six-slot salvage inventory, a sun/moon day dial with the tide state, the
// build menu with live costs, and the objective line. Drawn in the same
// deep-teal panel style as the reef so the interface reads as one place.
import { BUILDS, COLOURS, INVENTORY_SLOTS } from './config.js';
import { canAfford } from './player.js';
import { tideLabel } from './world.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLOURS.hudPanel;
  ctx.strokeStyle = COLOURS.hudLine;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function statBar(ctx, x, y, w, label, value, max, colour) {
  ctx.fillStyle = COLOURS.hudText;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 4);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x + 62, y - 8, w, 12);
  ctx.fillStyle = colour;
  ctx.fillRect(x + 62, y - 8, w * Math.max(0, value / max), 12);
  ctx.fillStyle = COLOURS.hudText;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(Math.ceil(value) + '', x + 68 + w, y + 4);
}

export function drawHud(ctx, state) {
  const s = state.survivor;
  // Survival readouts, top-left.
  panel(ctx, 14, 12, 330, 92);
  statBar(ctx, 26, 36, 150, 'HEALTH', s.health, 100, COLOURS.health);
  statBar(ctx, 26, 60, 150, 'HUNGER', s.hunger, 100, COLOURS.hunger);
  statBar(ctx, 26, 84, 150, 'THIRST', s.thirst, 100, COLOURS.thirst);

  // Day dial + tide, top-right.
  panel(ctx, 946, 12, 320, 92);
  const cx = 996;
  const cy = 58;
  ctx.strokeStyle = COLOURS.hudLine;
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  ctx.stroke();
  const angle = state.dayFraction * Math.PI * 2 - Math.PI / 2;
  const orbX = cx + Math.cos(angle) * 22;
  const orbY = cy + Math.sin(angle) * 22;
  ctx.fillStyle = state.isNight ? '#dfe9ff' : '#ffd94d';
  ctx.beginPath();
  ctx.arc(orbX, orbY, state.isNight ? 7 : 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLOURS.hudText;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DAY ' + state.day + ' · ' + (state.isNight ? 'NIGHT' : 'DAY'), 1040, 44);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(tideLabel(state.tideLevel) + '  ·  Raft ' + s.raftStage + '/3', 1040, 66);
  ctx.fillText('Storm at dawn, day 3', 1040, 86);

  // Objective, top-centre.
  panel(ctx, 430, 12, 420, 40);
  ctx.fillStyle = COLOURS.hudText;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.objective, 640, 37);

  // Inventory, bottom-centre: six slots with counts.
  const slotW = 86;
  const startX = 640 - (slotW * 6) / 2;
  panel(ctx, startX - 10, 640, slotW * 6 + 20, 66);
  INVENTORY_SLOTS.forEach((slot, i) => {
    const x = startX + i * slotW;
    ctx.fillStyle = slot.colour;
    ctx.beginPath();
    ctx.roundRect(x + 8, 650, 30, 30, 6);
    ctx.fill();
    ctx.fillStyle = COLOURS.hudText;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('×' + s.inventory[slot.id], x + 42, 672);
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText(slot.label, x + 8, 696);
  });

  // Build menu, bottom-right with live affordability.
  panel(ctx, 946, 512, 320, 118);
  ctx.fillStyle = COLOURS.hudText;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('BUILD — salvage the wreck', 960, 534);
  ctx.font = '12px system-ui, sans-serif';
  BUILDS.forEach((build, i) => {
    const y = 554 + i * 19;
    const afford = canAfford(s, build);
    const done = build.id === 'raft' ? s.raftStage >= 3 : s.structures.some((st) => st.id === build.id);
    ctx.fillStyle = done ? '#7fd1c0' : afford ? '#a8e063' : 'rgba(234,250,246,0.55)';
    const cost = Object.entries(build.cost).map(([id, n]) => n + ' ' + id).join(' + ');
    ctx.fillText('[' + build.key + '] ' + build.name + ' — ' + cost + (done ? ' ✓' : ''), 960, y);
  });

  // Controls reminder, bottom-left.
  panel(ctx, 14, 640, 330, 66);
  ctx.fillStyle = COLOURS.hudText;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD move · Space salvage/hook · 1-4 build', 26, 664);
  ctx.fillText('Q coconut · E eat crab · C cook · L sail · P/M/R', 26, 684);
}
