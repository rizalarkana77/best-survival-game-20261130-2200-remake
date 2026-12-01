// Tidebound seeded random: one tiny deterministic generator so the reef,
// the tide pools and every screenshot scene land in the same place on
// every run with the same seed. No Math.random anywhere in the game.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function rngRange(rng, low, high) {
  return low + rng() * (high - low);
}

export function rngPick(rng, items) {
  return items[Math.floor(rng() * items.length) % items.length];
}
