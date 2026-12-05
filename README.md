# Seed World Lab

A small, honest lab for procedural worlds. Same seed → same world, on every device.

This is deliberately **not** Paradisio City. It's the kernel Paradisio City will be built from.

## Try it

Type a seed → **Generate** → drag to look around.

Try: `paradisio-001`, `misty-harbour`, `rooftop-dusk`, `gentle-rain`.

## What's actually working

| Phase | Feature | Status |
|---|---|---|
| 1 | Seed → 2.5D town (buildings, sky, ground) | ✅ Working |
| 1b | Deterministic across engines | ✅ FNV-1a + mulberry32 |
| 2 | Seed → audio | ⬜ Next |
| 3 | Seed → character voice | ⬜ Exploring |
| 4 | Seed → Edencell init | ⬜ Frontier |
| 5 | Seed → World + Music + Character + Mood | 🚀 Vision |

> Phase 1 is **2.5D**, not true 3D. When Paradisio City needs real 3D, we
> swap `render2d.js` for `render3d.js` — same `buildWorld(seed)` contract,
> same seed guarantees. The world data doesn't change; only the renderer does.

## Why the split

- `rng.js` — seed → deterministic numbers. Engine-safe. This is the trust anchor.
- `world.js` — seed → world description (plain object, no DOM). Reusable.
- `render2d.js` — world → pixels. Swappable.
- `main.js` — glue. UI, drag, loop.

That separation is the whole point. **Paradisio City is not a rewrite — it's a bigger `world.js` and a `render3d.js`.**

## Philosophy

> *A seed never changes what something IS. It changes how it LOOKS, FEELS, and BEHAVES.*

— Dan, Dola & DeepSeek • Solent, Hampshire