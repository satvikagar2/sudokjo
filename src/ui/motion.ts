// Spring presets. Springs only; transform/opacity only. Reduced motion → instant (everything off).
import { useReducedMotion, type Transition } from 'motion/react'

const spring = (stiffness: number, damping: number): Transition => ({ type: 'spring', stiffness, damping })

export const SPRING = {
  press: spring(700, 16), // tile squeezes to 94% and springs back (scale only: never below the tray)
  digitIn: spring(520, 15), // drop-in with a small bounce
  digitOut: spring(420, 34),
  noteIn: spring(560, 24),
  noteOut: spring(320, 36),
  fade: spring(260, 34), // no overshoot: dims, fades
  lift: spring(240, 18), // hint roles / selected tile rising
  sink: spring(300, 30), // back down without dipping under the tray
  pop: spring(380, 24), // selected tile rising: quick, with a visible overshoot
  drop: { duration: 0.2, ease: [0.55, 0, 0.9, 0.55] } as Transition, // falls back, accelerating
  squish: spring(700, 18), // landing: scaleY 0.94 → 1
  wormUp: { duration: 0.13, ease: [0.2, 0.8, 0.3, 1] } as Transition, // a fast rise…
  wormDown: spring(260, 16), // …then a bouncy settle (overshoot stays above the tray)
  shake: spring(900, 9), // one gentle shake
  tilt: spring(170, 24), // ~300 ms ease to the engaged angle
  settle: spring(80, 18), // board flattening after completion
  strike: spring(300, 30),
  strikeOut: spring(120, 26), // applied elimination: struck mark sinks and fades (~0.5 s, no overshoot)
  inkIn: spring(200, 26), // coach-placed digit soaks in: fade + settle, no bounce
  bloom: { duration: 0.55, ease: [0.2, 0.7, 0.3, 1] } as Transition, // ink spreading under it
} as const

export const INSTANT: Transition = { duration: 0 }

/** Returns a picker that turns springs off when the user prefers reduced motion. */
export function useSprings(): { reduced: boolean; t: (tr: Transition) => Transition } {
  const reduced = useReducedMotion() ?? false
  return { reduced, t: (tr) => (reduced ? INSTANT : tr) }
}
