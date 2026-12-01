// Tidebound screenshot scenes: deterministic staged states for the four
// hand-in screenshots (?shot=<name>&seed=7). Each scene sets the clock, the
// tide, the inventory, the built structures and the sharks so the game's
// own code renders exactly the moment the screenshot promises — real
// renders, never edited or composited.
import { sharkPosition } from './sharks.js';
import { tideLevelAt } from './world.js';

export const SHOT_NAMES = ['reef-salvage', 'high-tide-sharks', 'raft-built', 'hud-craft'];

function placeSharks(state, angles) {
  const level = tideLevelAt(state.elapsed);
  angles.forEach((angle, i) => {
    if (state.sharks[i]) {
      state.sharks[i].angle = angle;
      sharkPosition(state.sharks[i], level);
    }
  });
}

export function applyShot(state, name) {
  const s = state.survivor;
  state.mode = 'play';
  if (name === 'reef-salvage') {
    // Cover: bright mid-morning, low tide, mid-salvage at the wreck with
    // floaters up, fire + catcher + raft stage 1 built, shark fin offshore.
    // elapsed 205 = day-cycle 0.37 (bright) with tide phase 0.05 (low).
    state.elapsed = 205;
    s.x = 918; s.y = 398; s.facing = 1; s.swing = 0.18; s.walkPhase = 1.2;
    s.health = 92; s.hunger = 68; s.thirst = 61;
    s.inventory = { wood: 5, scrap: 3, fiber: 2, coconut: 2, crab: 1, cooked: 0 };
    s.structures = [
      { id: 'fire', x: 620, y: 420 },
      { id: 'catcher', x: 560, y: 330 },
      { id: 'raft', x: 300, y: 470 },
    ];
    s.raftStage = 1;
    const palm = state.world.nodes.find((n) => n.kind === 'palm');
    if (palm) palm.hp = 1;
    state.floaters = [
      { x: 960, y: 330, text: '+2 Scrap', life: 1.4, colour: '#fff3b0' },
      { x: 880, y: 300, text: '+2 Driftwood', life: 1.4, colour: '#fff3b0' },
    ];
    placeSharks(state, [1.05, 4.4, 5.6]);
  } else if (name === 'high-tide-sharks') {
    // Deep night at high tide: firelight hole in the dark, two sharks
    // closing on the shore, health dropping after a bite.
    // elapsed 250 = day-cycle 0.67 (night) with tide phase 0.50 (high).
    state.elapsed = 250;
    s.x = 660; s.y = 400; s.facing = -1;
    s.health = 58; s.hunger = 41; s.thirst = 33;
    s.inventory = { wood: 2, scrap: 1, fiber: 0, coconut: 0, crab: 2, cooked: 1 };
    s.structures = [
      { id: 'fire', x: 640, y: 430 },
      { id: 'hut', x: 720, y: 340 },
      { id: 'raft', x: 300, y: 470 },
    ];
    s.raftStage = 2;
    state.floaters = [
      { x: 660, y: 360, text: 'Shark bite! -13', life: 1.4, colour: '#ff6b6b' },
    ];
    placeSharks(state, [1.25, 1.95, 5.2]);
  } else if (name === 'raft-built') {
    // Golden dawn at the finished camp: raft complete with sail, hut,
    // catcher and fire — ready to sail before the storm.
    // elapsed 18 = just past the dawn fade, bright with a falling tide.
    state.elapsed = 18;
    s.x = 420; s.y = 430; s.facing = -1;
    s.health = 97; s.hunger = 79; s.thirst = 84;
    s.inventory = { wood: 3, scrap: 2, fiber: 3, coconut: 3, crab: 1, cooked: 2 };
    s.structures = [
      { id: 'fire', x: 620, y: 420 },
      { id: 'catcher', x: 560, y: 330 },
      { id: 'hut', x: 720, y: 340 },
      { id: 'raft', x: 300, y: 470 },
    ];
    s.raftStage = 3;
    state.floaters = [
      { x: 300, y: 400, text: 'Raft ready — press L to sail!', life: 1.6, colour: '#7fd1c0' },
    ];
    placeSharks(state, [2.2, 4.0, 5.8]);
  } else if (name === 'hud-craft') {
    // Noon close-up of a full six-slot inventory and the build menu.
    state.elapsed = 52;
    s.x = 640; s.y = 380; s.facing = 1;
    s.health = 100; s.hunger = 88; s.thirst = 90;
    s.inventory = { wood: 8, scrap: 5, fiber: 4, coconut: 3, crab: 2, cooked: 2 };
    s.structures = [
      { id: 'fire', x: 620, y: 420 },
      { id: 'catcher', x: 560, y: 330 },
    ];
    s.raftStage = 0;
    state.floaters = [
      { x: 640, y: 340, text: 'Crab cooked', life: 1.4, colour: '#f2a541' },
    ];
    placeSharks(state, [0.9, 3.1, 5.0]);
  }
  state.shotFrozen = true;
}
