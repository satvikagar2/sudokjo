// Ink motes drifting in the lamplight behind the board. Pure data: the GPU moves them (motes.glsl
// in Scene.tsx) from these per-mote constants, so no CPU work per frame.
import { mulberry32 } from '../engine/rng.ts'

export const MOTES = {
  count: 360, // budget ≤ 400 (motion-3d skill)
  /** half-extents of the box they live in (world units; camera at z = 6 looking at the origin) */
  box: [7, 4.5, 3] as const,
  rise: 0.06, // units per second: slow upward drift, wraps at the top
  sway: 0.25, // sideways wander amplitude
  fps: 30, // render rate while drifting (frameloop="demand" + ticker): slow motion needs no more
} as const

export type MoteData = {
  /** xyz start position per mote */
  base: Float32Array
  /** per mote: phase (0..2π), speed factor (0.5..1.5), size (px at dpr 1), alpha (0..1) */
  props: Float32Array
}

export function makeMotes(count: number = MOTES.count, seed = 7): MoteData {
  const n = Math.min(count, 400)
  const rnd = mulberry32(seed)
  const [bx, by, bz] = MOTES.box
  const base = new Float32Array(n * 3)
  const props = new Float32Array(n * 4)
  for (let k = 0; k < n; k++) {
    base[k * 3] = (rnd() * 2 - 1) * bx
    base[k * 3 + 1] = (rnd() * 2 - 1) * by
    base[k * 3 + 2] = (rnd() * 2 - 1) * bz
    props[k * 4] = rnd() * Math.PI * 2
    props[k * 4 + 1] = 0.5 + rnd()
    // mostly fine dust, a few larger soft motes
    props[k * 4 + 2] = rnd() < 0.12 ? 5 + rnd() * 4 : 1.5 + rnd() * 2.5
    props[k * 4 + 3] = 0.12 + rnd() * 0.33
  }
  return { base, props }
}

/** CPU mirror of the vertex shader's drift (for tests): where mote k is at time t (s). */
export function motePosition(d: MoteData, k: number, t: number): [number, number, number] {
  const [, by] = MOTES.box
  const phase = d.props[k * 4]
  const speed = d.props[k * 4 + 1]
  const x = d.base[k * 3] + Math.sin(t * 0.13 * speed + phase) * MOTES.sway
  const span = by * 2
  const y = ((((d.base[k * 3 + 1] + by + t * MOTES.rise * speed) % span) + span) % span) - by
  const z = d.base[k * 3 + 2] + Math.cos(t * 0.09 * speed + phase) * MOTES.sway * 0.5
  return [x, y, z]
}
