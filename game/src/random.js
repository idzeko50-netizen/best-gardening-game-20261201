// Sage's Terrace — random.js
// A tiny seeded generator (mulberry32) so a ?seed= URL always grows the
// same garden, and the screenshot scenes are reproducible renders.

// Returns a function that yields a deterministic number in [0, 1).
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one entry of `table` (an array of {chance}) by a random draw.
export function pickWeighted(rng, table) {
  const roll = rng();
  let acc = 0;
  for (const entry of table) {
    acc += entry.chance;
    if (roll < acc) return entry;
  }
  return table[table.length - 1];
}

// An integer in [min, max] inclusive.
export function intBetween(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
