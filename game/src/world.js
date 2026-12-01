// Tidebound world: the reef itself. A sand island ringed by shallow water,
// a broken wreck on the east shore, palms for coconuts and fiber, driftwood
// piles, and crab pools that only show at low tide. The tide is a clock:
// tideLevelAt(t) runs 0 (low) to 1 (high) and the waterline follows it, so
// salvage that is dry at noon is shark water by dusk.
import { TIDE_SECONDS, VIEW } from './config.js';
import { makeRng, rngRange } from './random.js';

export const ISLAND = { cx: 640, cy: 368, rx: 430, ry: 238 };
export const WRECK = { x: 1015, y: 300, w: 120, h: 64 };

export function tideLevelAt(seconds) {
  const phase = (seconds % TIDE_SECONDS) / TIDE_SECONDS;
  return 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
}

export function tideLabel(level) {
  if (level < 0.28) return 'LOW TIDE';
  if (level > 0.72) return 'HIGH TIDE';
  return 'TIDE TURNING';
}

// How far the water has climbed: the island shrinks as the tide rises.
export function shoreScale(level) {
  return 1 - level * 0.16;
}

export function isOnSand(x, y, level) {
  const s = shoreScale(level);
  const dx = (x - ISLAND.cx) / (ISLAND.rx * s);
  const dy = (y - ISLAND.cy) / (ISLAND.ry * s);
  return dx * dx + dy * dy <= 1;
}

export function isInWater(x, y, level) {
  return !isOnSand(x, y, level);
}

function scatter(rng, count, kind, hp) {
  const nodes = [];
  let guard = 0;
  while (nodes.length < count && guard < 400) {
    guard += 1;
    const angle = rngRange(rng, 0, Math.PI * 2);
    const dist = Math.sqrt(rng()) * 0.82;
    const x = ISLAND.cx + Math.cos(angle) * ISLAND.rx * dist;
    const y = ISLAND.cy + Math.sin(angle) * ISLAND.ry * dist;
    if (nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 74)) continue;
    nodes.push({ kind, x, y, hp, maxHp: hp, shake: 0, sway: rngRange(rng, 0, 6.28) });
  }
  return nodes;
}

export function buildWorld(seed) {
  const rng = makeRng(seed * 7919 + 13);
  const palms = scatter(rng, 7, 'palm', 3);
  const driftwood = scatter(rng, 6, 'driftwood', 2);
  const coral = scatter(rng, 5, 'coral', 2);
  // Crab pools sit on the wet fringe: dry enough to wade at low tide,
  // under water (and sharks) at high tide.
  const pools = [];
  for (let i = 0; i < 5; i += 1) {
    const angle = rngRange(rng, 0, Math.PI * 2);
    pools.push({
      kind: 'pool',
      x: ISLAND.cx + Math.cos(angle) * ISLAND.rx * 0.94,
      y: ISLAND.cy + Math.sin(angle) * ISLAND.ry * 0.94,
      hp: 2, maxHp: 2, shake: 0, sway: rngRange(rng, 0, 6.28),
    });
  }
  const wreckScrap = [
    { kind: 'scrap', x: WRECK.x - 18, y: WRECK.y + 52, hp: 3, maxHp: 3, shake: 0, sway: 0 },
    { kind: 'scrap', x: WRECK.x + 42, y: WRECK.y + 58, hp: 3, maxHp: 3, shake: 0, sway: 0 },
  ];
  return { nodes: [...palms, ...driftwood, ...coral, ...pools, ...wreckScrap], rngState: seed };
}

export function nearestNode(world, x, y, reach, tideLevel) {
  let best = null;
  let bestDist = reach;
  for (const node of world.nodes) {
    if (node.hp <= 0) continue;
    if (node.kind === 'pool' && tideLevel > 0.55) continue; // drowned pools
    const d = Math.hypot(node.x - x, node.y - y);
    if (d < bestDist) { best = node; bestDist = d; }
  }
  return best;
}

export function clampToView(x, y) {
  return {
    x: Math.max(24, Math.min(VIEW.width - 24, x)),
    y: Math.max(90, Math.min(VIEW.height - 24, y)),
  };
}
