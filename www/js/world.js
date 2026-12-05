// world.js — seed in, world description out. No rendering. No DOM.
// Returns a plain object so a 2.5D canvas OR a Three.js renderer can consume it.

import { createSeed } from './rng.js';

const SKY_TONES = [
  { name: 'dawn',   rgb: [255, 200, 150] },
  { name: 'noon',   rgb: [135, 206, 235] },
  { name: 'dusk',   rgb: [255, 160,  80] },
  { name: 'night',  rgb: [ 10,  22,  40] },
  { name: 'storm',  rgb: [ 60,  70,  90] },
];

const GROUND_TONES = [
  { name: 'meadow', rgb: [ 90, 130,  80] },
  { name: 'sand',   rgb: [180, 160, 120] },
  { name: 'asphalt',rgb: [ 70,  70,  80] },
  { name: 'snow',   rgb: [220, 220, 230] },
];

export function buildWorld(seedPhrase) {
  const rng = createSeed(seedPhrase);

  // Sky & ground — pick tone, then jitter slightly for seed uniqueness
  const sky    = SKY_TONES[rng.int(0, SKY_TONES.length - 1)];
  const ground = GROUND_TONES[rng.int(0, GROUND_TONES.length - 1)];
  const jitter = (base, amt = 12) => {
    const j = () => Math.round(rng.float(-amt, amt));
    return [base[0] + j(), base[1] + j(), base[2] + j()]
      .map(v => Math.max(0, Math.min(255, v)));
  };

  // Buildings
  const count = rng.int(4, 10);
  const buildings = [];
  for (let i = 0; i < count; i++) {
    const h = rng.float(2.5, 7.5);
    const w = rng.float(1.0, 3.5);
    const d = rng.float(1.0, 3.5);
    const x = rng.float(-7, 7);
    const z = rng.float(4, 12);

    // Window lights — Phase 2 of Paradisio will want these; store now.
    const windows = [];
    const cols = Math.max(1, Math.round(w));
    const rows = Math.max(1, Math.round(h));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        windows.push({ r, c, lit: rng.chance(0.35) });
      }
    }

    buildings.push({
      x, y: 0, z, w, h, d,
      hue: rng.float(0.02, 0.12),        // warm tones
      sat: rng.float(0.25, 0.55),
      light: rng.float(0.30, 0.55),
      windows,
    });
  }

  return {
    seed: seedPhrase,
    sky:    { name: sky.name,    rgb: jitter(sky.rgb) },
    ground: { name: ground.name, rgb: jitter(ground.rgb) },
    buildings,
  };
}