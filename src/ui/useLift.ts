// The selected tile's pop and the hint-role lifts, driven imperatively so they're interruptible:
// every change animates from wherever the tile is now (position and velocity), so tile → tile is
// one tile dropping while the next rises, with no restart. Landing ends in a small squish.
import type { AnimationPlaybackControls, DOMKeyframesDefinition, Transition } from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'
import { SPRING } from './motion.ts'

export type Lift = { z: number; y: number; scale: number }
export const REST: Lift = { z: 0, y: 0, scale: 1 }
/** The selected empty tile: rises well out of the board. */
export const POP: Lift = { z: 60, y: -6, scale: 1.14 }
/** Depth for translateZ, in the lift's own transform (not `perspective` on .tile: hit-testing, Board.css). */
const P = { transformPerspective: 600 }

type Animate = (el: Element, kf: DOMKeyframesDefinition, t?: Transition) => AnimationPlaybackControls

export function useLift(
  refs: { root: RefObject<HTMLElement | null>; lift: RefObject<HTMLElement | null>; shadow: RefObject<HTMLElement | null> },
  target: Lift,
  animate: Animate,
  reduced: boolean,
): void {
  const token = useRef(0)
  const up = useRef(false)
  const { z, y, scale } = target

  useEffect(() => {
    const tile = refs.root.current
    const el = refs.lift.current
    const sh = refs.shadow.current
    if (!tile || !el || !sh) return
    const mine = ++token.current
    const rising = z > 0
    const instant = { duration: 0 }

    if (rising) {
      up.current = true
      delete tile.dataset.settling
      animate(el, { ...P, z, y, scale, scaleY: 1 }, reduced ? instant : SPRING.pop)
      // the higher it goes, the wider and fainter its shadow
      animate(sh, { opacity: Math.max(0.35, 0.85 - z / 150), scale: 1 + z / 70 }, reduced ? instant : SPRING.pop)
      return
    }
    if (!up.current) return // never lifted: nothing to land
    up.current = false
    if (reduced) {
      animate(el, { ...P, z: 0, y: 0, scale: 1, scaleY: 1 }, instant)
      animate(sh, { opacity: 0, scale: 0.9 }, instant)
      return
    }
    tile.dataset.settling = ''
    // falls (accelerating), the shadow tightens under it, then a landing squish
    animate(sh, { opacity: [null, 0.7, 0], scale: [null, 1.02, 0.92] }, { duration: 0.34, times: [0, 0.6, 1] })
    animate(el, { ...P, z: 0, y: 0, scale: 1 }, SPRING.drop).finished.then(() => {
      if (token.current !== mine) return
      animate(el, { scaleY: [0.94, 1] }, SPRING.squish).finished.then(() => {
        if (token.current === mine) delete tile.dataset.settling
      })
    })
  }, [z, y, scale, animate, reduced, refs])
}
