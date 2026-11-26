// One cell: .tile › .tile-shadow (on the tray) + .tile-lift (selection rise, hint lift) › .tile-wave
// (worm) › .tile-body (press, shake, visuals). Separate layers so effects never fight over a transform.
// Performance (profiled): a tile re-renders only when its own digit/notes/selection/role changes;
// peer dim, gold and hatch are attributes painted by useGridPainter.ts. Nothing inside the board
// uses preserve-3d: moving tiles project depth via perspective on their parent, and get z-index and
// shadows only while lifted / settling / animating (data-lifted, data-settling, data-anim).
import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { memo, useCallback, useEffect, useMemo, useRef } from 'react'
import { cellName } from '../engine/notation.ts'
import { useCoach } from '../state/coachStore.ts'
import { useFx } from '../state/fxStore.ts'
import { digitAt, isGiven } from '../state/game.ts'
import { useGame } from '../state/gameStore.ts'
import { useHintCell } from './hintView.ts'
import { SPRING, useSprings } from './motion.ts'
import { Notes } from './Notes.tsx'
import { POP, REST, useLift, type Lift } from './useLift.ts'
import { useWave } from './useWave.ts'

const LIFT = { pivot: 30, pincer: 16, target: 6, base: 8, source: 8, cover: 4 } as const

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
  const lift = useRef<HTMLDivElement>(null)
  const liftShadow = useRef<HTMLSpanElement>(null)
  const liftRefs = useMemo(() => ({ root, lift, shadow: liftShadow }), [])
  const waveRefs = useMemo(() => ({ root, wave, shadow: waveShadow, pulse }), [])
  useWave(i, waveRefs, animate, reduced)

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
  // Solve: revealed digits drop in one by one (only for the latest plan).
  const revealDelay = useFx((s) => (s.reveal.seq === s.last ? s.reveal.delays[i] : -1))
  // Coach placement (hint applied): the digit soaks in with an ink bloom instead of dropping.
  // Same handler as the game update, so React batches both: the digit mounts already knowing.
  const inkSeq = useFx((s) => (s.ink.seq === s.last && s.ink.cells.includes(i) ? s.ink.seq : 0))

  useEffect(() => {
    if (pressSeq) press()
  }, [pressSeq, press])

  useEffect(() => {
    if (shakeSeq) moving(() => animate(body.current, { x: [4, 0] }, SPRING.shake))
  }, [shakeSeq, moving, animate, body])

  const kind = given ? 'given' : digit ? 'entry' : 'empty'
  const label = `${cellName(i)}, ${digit ? digit : notes ? `empty, notes ${notesList(notes)}` : 'empty'}`
  const rising = selected && !digit
  const target: Lift = role ? { z: LIFT[role], y: 0, scale: 1 } : rising ? POP : REST
  const lifted = target.z > 0
  useLift(liftRefs, target, animate, reduced)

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
        const coach = useCoach.getState()
        // "How do I choose?": taps pick empty cells instead of selecting
        if (coach.picking) {
          if (!digit) coach.togglePick(i)
          return
        }
        select(i)
        press()
      }}
    >
      <span className="tile-shadow tile-shadow-lift" aria-hidden ref={liftShadow} />
      <span className="tile-shadow tile-shadow-wave" aria-hidden ref={waveShadow} />
      <div className="tile-lift" ref={lift}>
        <div className="tile-wave" ref={wave}>
          <div className="tile-body" ref={body}>
            {reduced && <span className="tile-pulse" aria-hidden ref={pulse} />}
            {inkSeq > 0 && digit > 0 && !reduced && (
              <motion.span
                key={inkSeq}
                className="tile-ink"
                aria-hidden
                initial={{ scale: 0.3, opacity: 0.55 }}
                animate={{ scale: 1.15, opacity: 0 }}
                transition={SPRING.bloom}
              />
            )}
            <AnimatePresence initial={false}>
              {digit ? (
                <motion.span
                  key={digit}
                  className="tile-digit"
                  initial={inkSeq ? { scale: 0.9, y: 4, opacity: 0 } : { scale: 1.35, y: -4, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 1.2, opacity: 0, transition: t(SPRING.digitOut) }}
                  transition={t(
                    inkSeq
                      ? SPRING.inkIn
                      : revealDelay > 0
                        ? { ...SPRING.digitIn, delay: revealDelay / 1000 }
                        : SPRING.digitIn,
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
      </div>
    </div>
  )
})

const notesList = (m: number) =>
  [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => m & (1 << d)).join(' ')
