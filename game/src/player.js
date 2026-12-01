// Tidebound survivor rules: hunger and thirst drain all day, zero on either
// drains health; coconuts drink, crabs feed, cooked crab feeds best; the
// signal fire cooks and heals, the rain catcher trickles water, the hut is
// a safe rest, and the raft is built in three lashed stages. Sail on the
// finished raft to win; starve, parch or get bitten down to zero to lose.
import { BUILDS, FOODS, SURVIVOR } from './config.js';
import { clampToView, isInWater, nearestNode } from './world.js';

export function newSurvivor() {
  return {
    x: 640, y: 400, vx: 0, vy: 0, facing: 1, walkPhase: 0, swing: 0,
    health: SURVIVOR.maxHealth, hunger: 82, thirst: 74,
    inventory: { wood: 0, scrap: 0, fiber: 0, coconut: 0, crab: 0, cooked: 0 },
    structures: [], raftStage: 0, biteFlash: 0, hurtCooldown: 0,
  };
}

export function canAfford(survivor, build) {
  return Object.entries(build.cost).every(([id, n]) => survivor.inventory[id] >= n);
}

export function payCost(survivor, build) {
  for (const [id, n] of Object.entries(build.cost)) survivor.inventory[id] -= n;
}

export function hasStructure(survivor, id) {
  return survivor.structures.some((s) => s.id === id);
}

export function structureNear(survivor, id, range) {
  return survivor.structures.find(
    (s) => s.id === id && Math.hypot(s.x - survivor.x, s.y - survivor.y) <= range,
  ) || null;
}

export function tryBuild(survivor, buildId, floaters) {
  const build = BUILDS.find((b) => b.id === buildId);
  if (!build) return false;
  if (buildId === 'raft' && survivor.raftStage >= 3) {
    floaters.push({ x: survivor.x, y: survivor.y - 30, text: 'Raft ready — press L to sail!', life: 1.6, colour: '#7fd1c0' });
    return false;
  }
  if (buildId !== 'raft' && hasStructure(survivor, buildId)) {
    floaters.push({ x: survivor.x, y: survivor.y - 30, text: build.name + ' already built', life: 1.2, colour: '#eafaf6' });
    return false;
  }
  if (!canAfford(survivor, build)) {
    floaters.push({ x: survivor.x, y: survivor.y - 30, text: 'Need more salvage', life: 1.2, colour: '#f2a541' });
    return false;
  }
  payCost(survivor, build);
  if (buildId === 'raft') {
    survivor.raftStage += 1;
    const raft = survivor.structures.find((s) => s.id === 'raft');
    if (!raft) survivor.structures.push({ id: 'raft', x: 300, y: 470 });
    floaters.push({ x: 300, y: 430, text: 'Raft stage ' + survivor.raftStage + '/3 lashed', life: 1.6, colour: '#7fd1c0' });
  } else {
    survivor.structures.push({ id: buildId, x: survivor.x + 34, y: survivor.y + 10 });
    floaters.push({ x: survivor.x + 34, y: survivor.y - 18, text: build.name + ' built', life: 1.5, colour: '#7fd1c0' });
  }
  return true;
}

const YIELDS = {
  palm: [{ id: 'coconut', n: 1, text: '+1 Coconut' }, { id: 'fiber', n: 1, text: '+1 Fiber' }],
  driftwood: [{ id: 'wood', n: 2, text: '+2 Driftwood' }],
  coral: [{ id: 'scrap', n: 1, text: '+1 Scrap' }],
  scrap: [{ id: 'scrap', n: 2, text: '+2 Scrap' }],
  pool: [{ id: 'crab', n: 1, text: '+1 Crab' }],
};

export function gatherAt(survivor, world, tideLevel, floaters) {
  const node = nearestNode(world, survivor.x, survivor.y, SURVIVOR.reach, tideLevel);
  survivor.swing = 0.28;
  if (!node) return null;
  node.hp -= 1;
  node.shake = 0.3;
  survivor.facing = node.x >= survivor.x ? 1 : -1;
  if (node.hp > 0) return 'hit';
  for (const drop of YIELDS[node.kind] || []) {
    survivor.inventory[drop.id] += drop.n;
    floaters.push({ x: node.x, y: node.y - 26, text: drop.text, life: 1.3, colour: '#fff3b0' });
  }
  // Palms and pools regrow; wreck scrap and driftwood are gone once taken.
  if (node.kind === 'palm' || node.kind === 'pool') node.hp = node.maxHp;
  return node.kind;
}

export function eatFood(survivor, foodId, floaters) {
  if (survivor.inventory[foodId] <= 0) return false;
  const food = FOODS[foodId];
  survivor.inventory[foodId] -= 1;
  survivor.hunger = Math.min(SURVIVOR.maxHunger, survivor.hunger + food.hunger);
  survivor.thirst = Math.min(SURVIVOR.maxThirst, survivor.thirst + food.thirst);
  floaters.push({ x: survivor.x, y: survivor.y - 30, text: food.label + ' +' + food.hunger + ' food', life: 1.2, colour: '#a8e063' });
  return true;
}

export function cookCrab(survivor, floaters) {
  if (!structureNear(survivor, 'fire', 70)) {
    floaters.push({ x: survivor.x, y: survivor.y - 30, text: 'Need the signal fire', life: 1.2, colour: '#f2a541' });
    return false;
  }
  if (survivor.inventory.crab <= 0) return false;
  survivor.inventory.crab -= 1;
  survivor.inventory.cooked += 1;
  floaters.push({ x: survivor.x, y: survivor.y - 30, text: 'Crab cooked', life: 1.2, colour: '#f2a541' });
  return true;
}

export function tickSurvivor(survivor, dt, tideLevel, catcherTimer) {
  survivor.hunger = Math.max(0, survivor.hunger - SURVIVOR.hungerDrain * dt);
  survivor.thirst = Math.max(0, survivor.thirst - SURVIVOR.thirstDrain * dt);
  if (survivor.hunger <= 0 || survivor.thirst <= 0) {
    survivor.health = Math.max(0, survivor.health - SURVIVOR.starveDrain * dt);
  }
  if (structureNear(survivor, 'fire', 64)) {
    survivor.health = Math.min(SURVIVOR.maxHealth, survivor.health + SURVIVOR.fireHeal * dt);
  }
  if (structureNear(survivor, 'hut', 64)) {
    survivor.health = Math.min(SURVIVOR.maxHealth, survivor.health + SURVIVOR.hutHeal * dt);
  }
  // The rain catcher quietly refills thirst while you stand by it.
  if (hasStructure(survivor, 'catcher') && structureNear(survivor, 'catcher', 70)) {
    survivor.thirst = Math.min(SURVIVOR.maxThirst, survivor.thirst + 3.2 * dt);
  }
  survivor.swing = Math.max(0, survivor.swing - dt);
  survivor.biteFlash = Math.max(0, survivor.biteFlash - dt * 2);
  survivor.hurtCooldown = Math.max(0, survivor.hurtCooldown - dt);
  // Wading slows you down; deep water at high tide is shark country.
  const wading = isInWater(survivor.x, survivor.y, tideLevel);
  const speed = SURVIVOR.speed * (wading ? 0.55 : 1);
  survivor.x += survivor.vx * speed * dt;
  survivor.y += survivor.vy * speed * dt;
  if (survivor.vx !== 0 || survivor.vy !== 0) survivor.walkPhase += dt * 9;
  const clamped = clampToView(survivor.x, survivor.y);
  survivor.x = clamped.x;
  survivor.y = clamped.y;
  return catcherTimer;
}
