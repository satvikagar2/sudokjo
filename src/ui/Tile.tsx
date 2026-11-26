// One cell: .tile › .tile-shadow (on the tray) + .tile-lift (selection rise, hint lift) › .tile-wave
// (worm) › .tile-body (press, shake, visuals). Separate layers so effects never fight over a transform.
// Performance (profiled): a tile re-renders only when its own digit/notes/selection/role changes;
// peer dim, gold and hatch are attributes painted by useGridPainter.ts. Nothing inside the board
// uses preserve-3d: moving tiles project depth via perspective on their parent, and get z-index and
// shadows only while lifted / settling / animating (data-lifted, data-settling, data-anim).
import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { memo, useCallback, useEffect, useRef } from 'react'
import { cellName } from '../engine/notation.ts'
import { WAVE } from '../state/fx.ts'
import { useFx } from '../state/fxStore.ts'
import { digitAt, isGiven } from '../state/game.ts'
import { useGame } from '../state/gameStore.ts'
import { useHintCell } from './hintView.ts'
import { SPRING, useSprings } from './motion.ts'
import { Notes } from './Notes.tsx'

const LIFT = { pivot: 30, pincer: 16, target: 6, base: 8, source: 8, cover: 4 } as const
/** The selected empty tile rises out of the board. */
const RISE = { z: 14, scale: 1.04 }

export const Tile = memo(function Tile({ i }: { i: number }) {
  const digit = useGame((s) => (s.game ? digitAt(s.game, i) : 0))
  const given = useGame((s) => (s.game ? isGiven(s.game, i) : false))
  const notes = useGame((s) => s.game?.notes[i] ?? 0)
  const selected = useGame((s) => s.game?.selected === i)
  const conflict = useGame((s) => s.game?.conflicts.includes(i) ?? false)
  const select = useGame((s) => s.select)
  const { role, struck, ghost } = useHintCell(i)
  const { reduced, t } = useSprings()

  const [body, animate] = useAnimate<HTMLDivElement>()
  const root = useRef<HTMLDivElement>(null)
  const wave = useRef<HTMLDivElement>(null)
  const waveShadow = useRef<HTMLSpanElement>(null)
  const pulse = useRef<HTMLSpanElement>(null)

  // Promote the body to its own layer only while it moves (no grid repaint per frame).
  const moving = useCallback(
    (run: () => { then: (done: () => void) => unknown }) => {
      const el = body.current
      if (reduced || !el) return
      el.style.willChange = 'transform'
      run().then(() => (el.style.willChange = ''))
    },
    [reduced, body],
  )
  const press = useCallback(
    () => moving(() => animate(body.current, { scale: [0.94, 1] }, SPRING.press)),
    [moving, animate, body],
  )

  const pressSeq = useFx((s) => (s.press.cells.includes(i) ? s.press.seq : 0))
  const shakeSeq = useFx((s) => (s.shake.cells.includes(i) ? s.shake.seq : 0))
  const waveSeq = useFx((s) => (s.wave.delays[i] >= 0 ? s.wave.seq : 0))
  // Solve: revealed digits drop in one by one (only for the latest plan).
  const revealDelay = useFx((s) => (s.reveal.seq === s.last ? s.reveal.delays[i] : -1))

  useEffect(() => {
    if (pressSeq) press()
  }, [pressSeq, press])

  useEffect(() => {
    if (shakeSeq) moving(() => animate(body.current, { x: [4, 0] }, SPRING.shake))
  }, [shakeSeq, moving, animate, body])

  // Unit-complete worm / puzzle-complete wave: rise high with a spreading shadow, bounce back down.
  // Reduced motion: a short brightness pulse instead, no movement.
  useEffect(() => {
    if (!waveSeq) return
    const { delays, kind } = useFx.getState().wave
    const delay = delays[i] / 1000
    if (reduced) {
      if (pulse.current) animate(pulse.current, { opacity: [0, 0.8, 0] }, { duration: 0.4 })
      return
    }
    const el = wave.current
    const sh = waveShadow.current
    const tile = root.current
    if (!el || !sh || !tile) return
    const { lift, scale } = WAVE[kind]
    const start = setTimeout(() => (tile.dataset.anim = ''), delays[i])
    const up = { ...SPRING.wormUp, delay }
    animate(sh, { opacity: [0, 1], scale: [0.9, 1.3] }, up).then(() =>
      animate(sh, { opacity: [1, 0], scale: [1.3, 0.9] }, SPRING.sink),
    )
    animate(el, { z: lift, scale }, up)
      .then(() => animate(el, { z: 0, scale: 1 }, SPRING.wormDown))
      .then(() => delete tile.dataset.anim)
    return () => clearTimeout(start)
  }, [waveSeq, reduced, animate, i])

  const kind = given ? 'given' : digit ? 'entry' : 'empty'
  const label = `${cellName(i)}, ${digit ? digit : notes ? `empty, notes ${notesList(notes)}` : 'empty'}`
  const rising = selected && !digit
  const z = role ? LIFT[role] : rising ? RISE.z : 0
  const lifted = z > 0

  return (
    <div
      ref={root}
      className="tile"
      role="gridcell"
      aria-label={label}
      aria-selected={selected}
      data-kind={kind}
      data-d={digit || undefined}
      data-role={role ?? undefined}
      data-selected={selected || undefined}
      data-conflict={conflict || undefined}
      data-lifted={lifted || undefined}
      onPointerDown={() => {
        select(i)
        press()
      }}
    >
      <motion.span
        className="tile-shadow tile-shadow-lift"
        aria-hidden
        initial={false}
        animate={{ opacity: lifted ? Math.min(1, 0.35 + z / 30) : 0, scale: lifted ? 1 + z / 120 : 0.9 }}
        transition={t(lifted ? SPRING.lift : SPRING.sink)}
      />
      <span className="tile-shadow tile-shadow-wave" aria-hidden ref={waveShadow} />
      <motion.div
        className="tile-lift"
        initial={false}
        animate={{ z, scale: rising && !role ? RISE.scale : 1 }}
        transition={t(lifted ? SPRING.lift : SPRING.sink)}
        onAnimationStart={() => {
          if (root.current && !lifted) root.current.dataset.settling = ''
        }}
        onAnimationComplete={() => {
          if (root.current && !lifted) delete root.current.dataset.settling
        }}
      >
        <div className="tile-wave" ref={wave}>
          <div className="tile-body" ref={body}>
            {reduced && <span className="tile-pulse" aria-hidden ref={pulse} />}
            <AnimatePresence initial={false}>
              {digit ? (
                <motion.span
                  key={digit}
                  className="tile-digit"
                  initial={{ scale: 1.35, y: -4, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 1.2, opacity: 0, transition: t(SPRING.digitOut) }}
                  transition={t(
                    revealDelay > 0 ? { ...SPRING.digitIn, delay: revealDelay / 1000 } : SPRING.digitIn,
                  )}
                >
                  {digit}
                </motion.span>
              ) : (
                <Notes key="notes" mask={notes | ghost} struck={struck} />
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  )
})

const notesList = (m: number) =>
  [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => m & (1 << d)).join(' ')
