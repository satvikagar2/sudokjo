// Board-wide waves on one tile: the unit-complete worm and the puzzle-solved launch → hang → rain.
// Reduced motion: a short brightness pulse, no movement. Tiles carry data-anim (z-index, shadow,
// will-change) for the whole wave.
import type { AnimationPlaybackControls, DOMKeyframesDefinition, Transition } from 'motion/react'
import { useEffect, type RefObject } from 'react'
import { SOLVE, SOLVE_TOTAL_MS, WORM } from '../state/fx.ts'
import { useFx } from '../state/fxStore.ts'
import { inFrames } from './frameBatch.ts'
import { SPRING } from './motion.ts'

type Animate = (el: Element, kf: DOMKeyframesDefinition, t?: Transition) => AnimationPlaybackControls
type Refs = {
  root: RefObject<HTMLElement | null>
  wave: RefObject<HTMLElement | null>
  shadow: RefObject<HTMLElement | null>
  pulse: RefObject<HTMLElement | null>
}

const EASE_OUT = [0.16, 0.84, 0.3, 1] as const
const EASE_IN = [0.55, 0, 0.9, 0.5] as const
const s = (ms: number) => ms / 1000
/** Time the worm's bouncy landing needs after the rise. */
const WORM_SETTLE_MS = 650
/** One transform string with a fixed function list, so the browser interpolates it on the
 * compositor (Motion runs `transform` keyframes as WAAPI: no main-thread work per frame). */
const T = (z: number, sc: number, rx = 0, rz = 0, sy = 1) =>
  `translateZ(${z}px) scale(${sc}) rotateX(${rx}deg) rotate(${rz}deg) scaleY(${sy})`
const REST_T = T(0, 1)

/** Subscribes imperatively (no React render of the 81 tiles when a wave starts). */
export function useWave(i: number, refs: Refs, animate: Animate, reduced: boolean): void {
  useEffect(() => {
    let stop: (() => void) | undefined
    const unsub = useFx.subscribe((st, prev) => {
      if (st.wave.seq === prev.wave.seq) return
      stop?.()
      stop = st.wave.delays[i] >= 0 ? playWave(i, refs, animate, reduced) : undefined
    })
    return () => {
      unsub()
      stop?.()
    }
  }, [reduced, animate, i, refs])
}

function playWave(i: number, refs: Refs, animate: Animate, reduced: boolean): (() => void) | undefined {
  const { delays, kind, rain } = useFx.getState().wave
  if (reduced) {
    const p = refs.pulse.current
    if (p) animate(p, { opacity: [0, 0.8, 0] }, { duration: 0.4 })
    return
  }
  const tile = refs.root.current
  const el = refs.wave.current
  const sh = refs.shadow.current
  if (!tile || !el || !sh) return
  // Every tile in the wave is promoted together at the start and released together at the end:
  // one layer-tree change each way instead of one per tile per frame (profiled: Paint/Layerize).
  tile.dataset.anim = kind
  const end = kind === 'complete' ? SOLVE_TOTAL_MS : Math.max(...delays) + WORM.upMs + WORM_SETTLE_MS
  const release = setTimeout(() => delete tile.dataset.anim, end)
  let alive = true
  const run = (start: number) => {
    if (kind === 'unit') {
      const up: Transition = { duration: s(WORM.upMs), ease: EASE_OUT, delay: s(start) }
      const top = T(WORM.lift, WORM.scale, WORM.tiltX)
      animate(sh, { opacity: [0, 0.9], transform: ['scale(0.9)', 'scale(1.5)'] }, up).finished.then(
        () => alive && animate(sh, { opacity: 0, transform: 'scale(0.95)' }, SPRING.sink),
      )
      animate(el, { transform: [REST_T, top] }, up)
        .finished.then(() => alive && animate(el, { transform: [top, REST_T] }, SPRING.wormDown).finished)
    } else if (rain) {
      // launch → hang (nothing moving) → fall → bouncy landing. No per-tile shadows here: 81 extra
      // layers for little gain.
      const rot = ((i * 37) % 13) - 6 // small, fixed "random" tilt per tile
      const top = T(SOLVE.lift, SOLVE.scale, 0, rot)
      const fallDelay = Math.max(0, s(rain[i] - delays[i] - SOLVE.launchMs))
      animate(el, { transform: [REST_T, top] }, { duration: s(SOLVE.launchMs), ease: EASE_OUT, delay: s(start) })
        .finished.then(
          () =>
            alive &&
            animate(el, { transform: [top, REST_T] }, { duration: s(SOLVE.fallMs), ease: EASE_IN, delay: fallDelay })
              .finished,
        )
        .then(() => alive && animate(el, { transform: [T(0, 1, 0, 0, 0.9), REST_T] }, SPRING.squish).finished)
    }
  }
  // Animations start in batches (≤ 12 per frame, earliest first); the wait comes off the delay.
  const cancel = inFrames(delays[i], (waited) => {
    if (alive) run(Math.max(0, delays[i] - waited))
  })
  return () => {
    alive = false
    cancel()
    clearTimeout(release)
    delete tile.dataset.anim
  }
}
