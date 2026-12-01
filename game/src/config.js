// Tidebound tuning: every number and colour the reef runs on, in one place.
// A castaway on a tidal reef: salvage the wreck at low tide, drink from
// coconuts and a rain catcher, cook crabs on a signal fire, and lash a raft
// together before the third night's storm — while reef sharks own the water.
export const VIEW = { width: 1280, height: 720 };
export const DAY_SECONDS = 150; // one full day + night cycle
export const TIDE_SECONDS = 100; // low tide -> high tide -> low tide
export const STORM_DAY = 3; // build the raft and sail before this dawn ends

export const SURVIVOR = {
  speed: 185,
  radius: 14,
  reach: 52,
  maxHealth: 100,
  maxHunger: 100,
  maxThirst: 100,
  hungerDrain: 100 / 210, // empty in about 3.5 minutes unfed
  thirstDrain: 100 / 150, // thirst bites first: the reef is salty
  starveDrain: 2.2, // health per second at zero hunger or thirst
  sharkBite: 13,
  fireHeal: 1.6, // health per second resting by the signal fire
  hutHeal: 2.4,
};

export const FOODS = {
  coconut: { hunger: 16, thirst: 26, label: 'Coconut' },
  crab: { hunger: 12, thirst: 0, label: 'Raw crab' },
  cooked: { hunger: 34, thirst: 4, label: 'Cooked crab' },
};

// Build menu: key, name, cost in inventory counts, one-line job.
export const BUILDS = [
  { key: '1', id: 'fire', name: 'Signal Fire', cost: { wood: 3, scrap: 1 }, job: 'cook crabs, heal, sharks keep off' },
  { key: '2', id: 'catcher', name: 'Rain Catcher', cost: { wood: 2, fiber: 2 }, job: 'slow clean water while you work' },
  { key: '3', id: 'hut', name: 'Lean-to Hut', cost: { wood: 4, fiber: 2 }, job: 'safe rest, heals faster' },
  { key: '4', id: 'raft', name: 'Raft (3 stages)', cost: { wood: 4, scrap: 2, fiber: 2 }, job: 'lash 3 stages, then sail away' },
];

export const INVENTORY_SLOTS = [
  { id: 'wood', label: 'Driftwood', colour: '#b07a3f' },
  { id: 'scrap', label: 'Scrap', colour: '#9fb3bd' },
  { id: 'fiber', label: 'Fiber', colour: '#7fae4c' },
  { id: 'coconut', label: 'Coconut', colour: '#6b4a2b' },
  { id: 'crab', label: 'Crab', colour: '#e05b3a' },
  { id: 'cooked', label: 'Cooked', colour: '#f2a541' },
];

export const COLOURS = {
  deepWater: '#0a4a63',
  shallowWater: '#1b7f9e',
  foam: '#cfeef2',
  wetSand: '#c9a86a',
  drySand: '#e8cf96',
  palmLeaf: '#2e7d4f',
  palmTrunk: '#8a6a45',
  wreckHull: '#5d6d7a',
  coral: '#e07a5f',
  nightInk: 'rgba(4, 18, 38, 0.72)',
  fireGlow: 'rgba(255, 176, 66, 0.55)',
  hudPanel: 'rgba(6, 34, 43, 0.82)',
  hudLine: '#7fd1c0',
  hudText: '#eafaf6',
  health: '#e84a5f',
  hunger: '#f2a541',
  thirst: '#3aa7e0',
};
