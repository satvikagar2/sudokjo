// Spring presets. Springs only; transform/opacity only. Reduced motion → instant (everything off).
import { useReducedMotion, type Transition } from 'motion/react'

const spring = (stiffness: number, damping: number): Transition => ({ type: 'spring', stiffness, damping })

export const SPRING = {
  press: spring(700, 16), // tile squeezes to 94% and springs back (scale only: never below the tray)
  digitIn: spring(520, 15), // drop-in with a small bounce
  digitOut: spring(420, 34),
  noteIn: spring(560, 24),
  noteOut: spring(320, 36),
  fade: spring(260, 34), // no overshoot: dims, glows
  glowOut: spring(90, 22),
  lift: spring(240, 18), // hint roles rising
  waveUp: spring(520, 22),
  waveDown: spring(220, 13),
  shake: spring(900, 9), // one gentle shake
  tilt: spring(170, 24), // ~300 ms ease to the engaged angle
  settle: spring(80, 18), // board flattening after completion
  strike: spring(300, 30),
} as const

export const INSTANT: Transition = { duration: 0 }

/** Returns a picker that turns springs off when the user prefers reduced motion. */
export function useSprings(): { reduced: boolean; t: (tr: Transition) => Transition } {
  const reduced = useReducedMotion() ?? false
  return { reduced, t: (tr) => (reduced ? INSTANT : tr) }
}
