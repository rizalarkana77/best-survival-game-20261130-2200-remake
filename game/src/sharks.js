// Tidebound reef sharks: they own the water. By day at low tide they circle
// far out; as the tide rises — and after dark — they close on the shore and
// bite anyone wading. A lit signal fire keeps them off the beach beside it.
// Fighting one off with the salvage hook (Space/F) drives it back and it
// drops a crab it was carrying. Sharks never come onto dry sand.
import { SURVIVOR } from './config.js';
import { ISLAND, isInWater, shoreScale } from './world.js';

export function newShark(angle, radius, speed) {
  return {
    angle, radius, speed, x: 0, y: 0, hp: 3, flee: 0, biteCooldown: 0,
    finPhase: angle * 3,
  };
}

export function spawnSharks(count) {
  const sharks = [];
  for (let i = 0; i < count; i += 1) {
    sharks.push(newShark((i / count) * Math.PI * 2 + 0.4, 1.12 + i * 0.07, 0.22 + i * 0.03));
  }
  return sharks;
}

export function sharkPosition(shark, tideLevel) {
  const s = shoreScale(tideLevel);
  // High tide pulls the patrol ring in toward the beach.
  const ring = shark.radius - tideLevel * 0.14;
  shark.x = ISLAND.cx + Math.cos(shark.angle) * ISLAND.rx * s * ring;
  shark.y = ISLAND.cy + Math.sin(shark.angle) * ISLAND.ry * s * ring;
  return shark;
}

export function tickSharks(sharks, survivor, dt, tideLevel, isNight, floaters, onBite) {
  const fire = survivor.structures.find((s) => s.id === 'fire');
  for (const shark of sharks) {
    shark.angle += shark.speed * dt * (shark.flee > 0 ? 2.2 : 1);
    shark.flee = Math.max(0, shark.flee - dt);
    shark.biteCooldown = Math.max(0, shark.biteCooldown - dt);
    shark.finPhase += dt * 4;
    sharkPosition(shark, tideLevel);
    const dist = Math.hypot(shark.x - survivor.x, shark.y - survivor.y);
    const survivorWet = isInWater(survivor.x, survivor.y, tideLevel);
    const bold = tideLevel > 0.55 || isNight;
    const nearFire = fire && Math.hypot(fire.x - survivor.x, fire.y - survivor.y) < 90;
    if (bold && survivorWet && !nearFire && dist < 46 && shark.biteCooldown <= 0 && survivor.hurtCooldown <= 0) {
      survivor.health = Math.max(0, survivor.health - SURVIVOR.sharkBite);
      survivor.biteFlash = 1;
      survivor.hurtCooldown = 0.9;
      shark.biteCooldown = 1.4;
      floaters.push({ x: survivor.x, y: survivor.y - 34, text: 'Shark bite! -' + SURVIVOR.sharkBite, life: 1.3, colour: '#ff6b6b' });
      if (onBite) onBite();
    }
  }
}

export function fightSharks(sharks, survivor, floaters) {
  let hit = null;
  for (const shark of sharks) {
    if (Math.hypot(shark.x - survivor.x, shark.y - survivor.y) <= SURVIVOR.reach + 14) {
      shark.hp -= 1;
      shark.flee = 2.2;
      hit = shark;
      if (shark.hp <= 0) {
        shark.hp = 3;
        shark.angle += 2.4; // driven off to the far side of the reef
        survivor.inventory.crab += 1;
        floaters.push({ x: shark.x, y: shark.y - 20, text: 'Shark driven off +1 Crab', life: 1.4, colour: '#fff3b0' });
      } else {
        floaters.push({ x: shark.x, y: shark.y - 20, text: 'Hook hit!', life: 0.9, colour: '#eafaf6' });
      }
      break;
    }
  }
  return hit;
}
