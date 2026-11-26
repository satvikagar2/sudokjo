// One cell. Stacked layers so effects never fight over the same transform:
// .tile › .tile-shadow (on the tray) + .tile-lift (selection rise, hint lift) › .tile-wave (worm)
// › .tile-body (press, shake, visuals; flattened). All depth sits at z ≥ 0 above the tray.
import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { memo, useCallback, useEffect, useRef } from 'react'
import { sees } from '../engine/grid.ts'
import { cellName } from '../engine/notation.ts'
import { useFx } from '../state/fxStore.ts'
import { WAVE } from '../state/fx.ts'
import { digitAt, isGiven } from '../state/game.ts'
import { useGame } from '../state/gameStore.ts'
import { blocked, focusDigit } from '../state/highlight.ts'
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
  const peer = useGame((s) => {
    const sel = s.game?.selected ?? -1
    return sel >= 0 && sel !== i && sees(i, sel)
  })
  const focus = useGame((s) => (s.game ? focusDigit(s.game, s.padDigit) : 0))
  const hatch = useGame((s) => (s.game ? blocked(s.game, s.padDigit, i) : false))
  const conflict = useGame((s) => s.game?.conflicts.includes(i) ?? false)
  const select = useGame((s) => s.select)
  const { role, struck, ghost } = useHintCell(i)
  const { reduced, t } = useSprings()

  const [body, animate] = useAnimate<HTMLDivElement>()
  const wave = useRef<HTMLDivElement>(null)

  const press = useCallback(() => {
    if (!reduced) animate(body.current, { scale: [0.94, 1] }, SPRING.press)
  }, [reduced, animate, body])

  const pressSeq = useFx((s) => (s.press.cells.includes(i) ? s.press.seq : 0))
  const shakeSeq = useFx((s) => (s.shake.cells.includes(i) ? s.shake.seq : 0))
  const waveSeq = useFx((s) => (s.wave.delays[i] >= 0 ? s.wave.seq : 0))

  useEffect(() => {
    if (pressSeq) press()
  }, [pressSeq, press])

  useEffect(() => {
    if (shakeSeq && !reduced) animate(body.current, { x: [4, 0] }, SPRING.shake)
  }, [shakeSeq, reduced, animate, body])

  useEffect(() => {
    if (!waveSeq || reduced || !wave.current) return
    const { delays, kind } = useFx.getState().wave
    const el = wave.current
    animate(el, { z: WAVE[kind].lift }, { ...SPRING.wormUp, delay: delays[i] / 1000 }).then(() =>
      animate(el, { z: 0 }, SPRING.wormDown),
    )
  }, [waveSeq, reduced, animate, i])

  const kind = given ? 'given' : digit ? 'entry' : 'empty'
  const label = `${cellName(i)}, ${digit ? digit : notes ? `empty, notes ${notesList(notes)}` : 'empty'}`
  const rising = selected && !digit
  const z = role ? LIFT[role] : rising ? RISE.z : 0
  const lifted = z > 0
  const gold = focus > 0 && digit === focus
  const goldNote = !digit && (notes | ghost) & (1 << focus) ? focus : 0

  return (
    <div
      className="tile"
      role="gridcell"
      aria-label={label}
      aria-selected={selected}
      data-kind={kind}
      data-role={role ?? undefined}
      data-selected={selected || undefined}
      data-conflict={conflict || undefined}
      data-gold={gold || undefined}
      data-hatch={hatch || undefined}
      onPointerDown={() => {
        select(i)
        press()
      }}
    >
      <motion.span
        className="tile-shadow"
        aria-hidden
        initial={false}
        animate={{ opacity: lifted ? Math.min(1, 0.35 + z / 30) : 0, scale: lifted ? 1 + z / 120 : 0.9 }}
        transition={t(lifted ? SPRING.lift : SPRING.sink)}
      />
      <motion.div
        className="tile-lift"
        initial={false}
        animate={{ z, scale: rising && !role ? RISE.scale : 1 }}
        transition={t(lifted ? SPRING.lift : SPRING.sink)}
      >
        <div className="tile-wave" ref={wave}>
          <div className="tile-body" ref={body}>
            <motion.span
              className="tile-dim"
              aria-hidden
              initial={false}
              animate={{ opacity: peer && !hatch && !focus ? 1 : 0 }}
              transition={t(SPRING.fade)}
            />
            <span className="tile-hatch" aria-hidden />
            <span className="tile-gold" aria-hidden />
            <AnimatePresence initial={false}>
              {digit ? (
                <motion.span
                  key={digit}
                  className="tile-digit"
                  initial={{ scale: 1.35, y: -4, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 1.2, opacity: 0, transition: t(SPRING.digitOut) }}
                  transition={t(SPRING.digitIn)}
                >
                  {digit}
                </motion.span>
              ) : (
                <Notes key="notes" mask={notes | ghost} struck={struck} gold={goldNote} />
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
