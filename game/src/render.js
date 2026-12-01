// Tidebound renderer: a top-down tidal reef. Turquoise water with moving
// foam, a sand island whose shoreline climbs with the tide, palms, the
// broken wreck, crab pools on the wet fringe, built structures, the
// castaway, and reef sharks showing fin and shadow. A night pass darkens
// the reef and cuts a warm hole around the signal fire.
import { COLOURS, VIEW } from './config.js';
import { ISLAND, WRECK, shoreScale } from './world.js';

function drawWater(ctx, time, tideLevel) {
  ctx.fillStyle = COLOURS.deepWater;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = COLOURS.shallowWater;
  const s = shoreScale(tideLevel) * 1.18;
  ctx.beginPath();
  ctx.ellipse(ISLAND.cx, ISLAND.cy, ISLAND.rx * s, ISLAND.ry * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Foam rings breathing with the surf.
  ctx.strokeStyle = COLOURS.foam;
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 3; i += 1) {
    const wobble = 1 + Math.sin(time * 1.4 + i * 1.7) * 0.012;
    ctx.lineWidth = 3 - i * 0.6;
    ctx.beginPath();
    ctx.ellipse(ISLAND.cx, ISLAND.cy, ISLAND.rx * s * wobble * (1 + i * 0.05), ISLAND.ry * s * wobble * (1 + i * 0.05), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawIsland(ctx, tideLevel) {
  const s = shoreScale(tideLevel);
  ctx.fillStyle = COLOURS.wetSand;
  ctx.beginPath();
  ctx.ellipse(ISLAND.cx, ISLAND.cy, ISLAND.rx * s, ISLAND.ry * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLOURS.drySand;
  ctx.beginPath();
  ctx.ellipse(ISLAND.cx, ISLAND.cy - 6, ISLAND.rx * s * 0.86, ISLAND.ry * s * 0.84, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWreck(ctx) {
  ctx.save();
  ctx.translate(WRECK.x, WRECK.y);
  ctx.rotate(0.5);
  ctx.fillStyle = COLOURS.wreckHull;
  ctx.beginPath();
  ctx.roundRect(-WRECK.w / 2, -WRECK.h / 2, WRECK.w, WRECK.h, 18);
  ctx.fill();
  ctx.fillStyle = '#42525f';
  ctx.fillRect(-WRECK.w / 2 + 10, -8, WRECK.w - 20, 16);
  ctx.fillStyle = '#d8e6ec';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WRECK', 0, 5);
  ctx.restore();
}

function drawNode(ctx, node, time, tideLevel) {
  if (node.hp <= 0) return;
  const shakeX = node.shake > 0 ? Math.sin(time * 40) * 2 : 0;
  const x = node.x + shakeX;
  const y = node.y;
  if (node.kind === 'palm') {
    ctx.fillStyle = COLOURS.palmTrunk;
    ctx.fillRect(x - 4, y - 6, 8, 22);
    ctx.strokeStyle = COLOURS.palmLeaf;
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + Math.sin(time + node.sway) * 0.08;
      ctx.beginPath();
      ctx.moveTo(x, y - 8);
      ctx.quadraticCurveTo(x + Math.cos(a) * 22, y - 18 + Math.sin(a) * 10, x + Math.cos(a) * 34, y - 4 + Math.sin(a) * 18);
      ctx.stroke();
    }
    ctx.fillStyle = '#6b4a2b';
    ctx.beginPath(); ctx.arc(x - 6, y - 2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 6, y - 1, 5, 0, Math.PI * 2); ctx.fill();
  } else if (node.kind === 'driftwood') {
    ctx.fillStyle = '#a87c4f';
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.6);
    ctx.fillRect(-24, -6, 48, 11);
    ctx.fillRect(-16, 4, 34, 9);
    ctx.restore();
  } else if (node.kind === 'coral') {
    ctx.fillStyle = COLOURS.coral;
    ctx.beginPath(); ctx.arc(x - 8, y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 8, y + 3, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 8, 6, 0, Math.PI * 2); ctx.fill();
  } else if (node.kind === 'scrap') {
    ctx.fillStyle = '#9fb3bd';
    ctx.fillRect(x - 14, y - 9, 28, 18);
    ctx.fillStyle = '#6d8594';
    ctx.fillRect(x - 14, y - 2, 28, 4);
  } else if (node.kind === 'pool') {
    const drowned = tideLevel > 0.55;
    ctx.fillStyle = drowned ? 'rgba(27,127,158,0.85)' : '#3aa7c9';
    ctx.beginPath(); ctx.ellipse(x, y, 26, 15, 0, 0, Math.PI * 2); ctx.fill();
    if (!drowned) {
      ctx.fillStyle = '#e05b3a';
      ctx.beginPath(); ctx.arc(x - 6, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 9, y + 3, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CRABS', x, y - 18);
    }
  }
  if (node.hp < node.maxHp) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(x - 16, y - 34, 32, 5);
    ctx.fillStyle = '#a8e063';
    ctx.fillRect(x - 16, y - 34, 32 * (node.hp / node.maxHp), 5);
  }
}

function drawStructures(ctx, survivor, time) {
  for (const st of survivor.structures) {
    if (st.id === 'fire') {
      ctx.fillStyle = '#5a4632';
      ctx.beginPath(); ctx.arc(st.x, st.y, 16, 0, Math.PI * 2); ctx.fill();
      const flicker = 10 + Math.sin(time * 9) * 2.5;
      ctx.fillStyle = '#ff9f2e';
      ctx.beginPath(); ctx.arc(st.x, st.y - 4, flicker, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.arc(st.x, st.y - 6, flicker * 0.55, 0, Math.PI * 2); ctx.fill();
    } else if (st.id === 'catcher') {
      ctx.fillStyle = '#7fae4c';
      ctx.beginPath();
      ctx.moveTo(st.x - 26, st.y - 16); ctx.lineTo(st.x + 26, st.y - 16); ctx.lineTo(st.x, st.y + 12);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3aa7e0';
      ctx.fillRect(st.x - 7, st.y + 8, 14, 16);
    } else if (st.id === 'hut') {
      ctx.fillStyle = '#8a6a45';
      ctx.fillRect(st.x - 30, st.y - 10, 60, 30);
      ctx.fillStyle = '#2e7d4f';
      ctx.beginPath();
      ctx.moveTo(st.x - 38, st.y - 10); ctx.lineTo(st.x, st.y - 38); ctx.lineTo(st.x + 38, st.y - 10);
      ctx.closePath(); ctx.fill();
    } else if (st.id === 'raft') {
      ctx.fillStyle = '#a87c4f';
      for (let i = 0; i < 5; i += 1) ctx.fillRect(st.x - 46, st.y - 18 + i * 9, 92, 7);
      ctx.fillStyle = '#6d8594';
      ctx.fillRect(st.x - 46, st.y - 20, 8, 44);
      ctx.fillRect(st.x + 38, st.y - 20, 8, 44);
      if (survivor.raftStage >= 2) {
        ctx.fillStyle = '#8a6a45';
        ctx.fillRect(st.x - 3, st.y - 58, 6, 42);
      }
      if (survivor.raftStage >= 3) {
        ctx.fillStyle = '#f5efe0';
        ctx.beginPath();
        ctx.moveTo(st.x + 4, st.y - 56); ctx.lineTo(st.x + 40, st.y - 18); ctx.lineTo(st.x + 4, st.y - 18);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RAFT ' + survivor.raftStage + '/3', st.x, st.y + 38);
    }
  }
}

function drawSurvivor(ctx, s, time) {
  // Drawn 1.35x so the castaway reads clearly even in a shrunk contact sheet.
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(1.35, 1.35);
  ctx.translate(-s.x, -s.y);
  const bob = Math.abs(Math.sin(s.walkPhase)) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(s.x, s.y + 14, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Legs with a walk swing.
  ctx.strokeStyle = '#33475b';
  ctx.lineWidth = 5;
  const swing = Math.sin(s.walkPhase) * 7;
  ctx.beginPath(); ctx.moveTo(s.x, s.y + 2); ctx.lineTo(s.x - 5 + swing * 0.4, s.y + 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s.x, s.y + 2); ctx.lineTo(s.x + 5 - swing * 0.4, s.y + 14); ctx.stroke();
  // Torso, head, hat.
  ctx.fillStyle = '#e8b04b';
  ctx.fillRect(s.x - 9, s.y - 14 - bob, 18, 17);
  ctx.fillStyle = '#f2c99a';
  ctx.beginPath(); ctx.arc(s.x, s.y - 20 - bob, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94f30';
  ctx.fillRect(s.x - 11, s.y - 27 - bob, 22, 5);
  // Salvage hook arm, swinging on gather.
  const hookSwing = s.swing > 0 ? Math.sin((0.28 - s.swing) / 0.28 * Math.PI) * 0.9 : 0.2;
  ctx.strokeStyle = '#f2c99a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(s.x + s.facing * 8, s.y - 10 - bob);
  ctx.lineTo(s.x + s.facing * (16 + hookSwing * 10), s.y - 2 - bob + hookSwing * 6);
  ctx.stroke();
  ctx.strokeStyle = '#9fb3bd';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(s.x + s.facing * (16 + hookSwing * 10), s.y - 2 - bob + hookSwing * 6);
  ctx.lineTo(s.x + s.facing * (22 + hookSwing * 10), s.y - 8 - bob + hookSwing * 6);
  ctx.stroke();
  ctx.restore();
}

function drawShark(ctx, shark, time) {
  const wobble = Math.sin(shark.finPhase) * 2;
  // Body shadow under the surface, a foam ring, then a tall fin with a red
  // eye — the threat must read at a glance, even shrunk to a thumbnail.
  ctx.fillStyle = 'rgba(8,34,54,0.65)';
  ctx.beginPath();
  ctx.ellipse(shark.x, shark.y + 6, 42, 14, shark.angle, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(207,238,242,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(shark.x, shark.y + 4, 30, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#7d9db0';
  ctx.beginPath();
  ctx.moveTo(shark.x, shark.y - 28 + wobble * 0.4);
  ctx.lineTo(shark.x + 14, shark.y + 4);
  ctx.lineTo(shark.x - 14, shark.y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath(); ctx.arc(shark.x + 16, shark.y + 3, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SHARK', shark.x, shark.y - 34);
}

export function drawWorld(ctx, state) {
  const { survivor, world, sharks, time, tideLevel } = state;
  drawWater(ctx, time, tideLevel);
  drawIsland(ctx, tideLevel);
  drawWreck(ctx);
  for (const node of world.nodes) drawNode(ctx, node, time, tideLevel);
  drawStructures(ctx, survivor, time);
  for (const shark of sharks) drawShark(ctx, shark, time);
  drawSurvivor(ctx, survivor, time);
  // Floaters.
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  // Night pass with a firelight hole.
  if (state.nightAlpha > 0.02) {
    ctx.fillStyle = 'rgba(4, 18, 38,' + (state.nightAlpha * 0.72).toFixed(3) + ')';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const fire = survivor.structures.find((s) => s.id === 'fire');
    if (fire) {
      const grad = ctx.createRadialGradient(fire.x, fire.y, 10, fire.x, fire.y, 190);
      grad.addColorStop(0, COLOURS.fireGlow);
      grad.addColorStop(1, 'rgba(255,176,66,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(fire.x, fire.y, 190, 0, Math.PI * 2); ctx.fill();
      drawStructures(ctx, { structures: [fire], raftStage: survivor.raftStage }, time);
      drawSurvivor(ctx, survivor, time);
    }
    // Sharks stay readable through the night pass: the threat is the point.
    for (const shark of sharks) drawShark(ctx, shark, time);
  }
  if (survivor.biteFlash > 0) {
    ctx.fillStyle = 'rgba(232,74,95,' + (survivor.biteFlash * 0.28).toFixed(3) + ')';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

export function drawBanner(ctx, title, lines) {
  ctx.fillStyle = 'rgba(6,34,43,0.88)';
  ctx.fillRect(290, 220, 700, 260);
  ctx.strokeStyle = COLOURS.hudLine;
  ctx.lineWidth = 2;
  ctx.strokeRect(290, 220, 700, 260);
  ctx.fillStyle = COLOURS.hudText;
  ctx.font = 'bold 38px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 640, 285);
  ctx.font = '16px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 330 + i * 26));
}
