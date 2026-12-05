// rng.js — deterministic seed → RNG. Same string = same sequence, everywhere.
// FNV-1a hash + mulberry32. No Math.sin. No floats in the hash path.

export function hashSeed(str) {
  // FNV-1a 32-bit
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function mulberry32(seedUint32) {
  let a = seedUint32 >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSeed(seedString) {
  const rand = mulberry32(hashSeed(String(seedString)));
  // Helpers you'll want later for Paradisio City:
  rand.int = (min, max) => Math.floor(rand() * (max - min + 1)) + min;
  rand.float = (min, max) => rand() * (max - min) + min;
  rand.pick = (arr) => arr[Math.floor(rand() * arr.length)];
  rand.chance = (p) => rand() < p;
  return rand;
}