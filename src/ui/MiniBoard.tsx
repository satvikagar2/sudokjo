// A tiny animated example board: plays its frames on a loop (look → why → result), holding the
// last one. Overlays, placed digits and strike lines change only opacity / transform. Reduced
// motion (or a hidden tab): the final frame, still.
import { useEffect, useRef, useState } from 'react'
import type { MiniPlay } from './miniFrames.ts'
import './MiniBoard.css'
import { useSprings } from './motion.ts'

const STEP_MS = 1300
const HOLD_MS = 2600
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export function MiniBoard({ play, label }: { play: MiniPlay; label: string }) {
  const { reduced } = useSprings()
  const last = play.frames.length - 1
  const [k, setK] = useState(0)
  // only boards on screen animate (the Learn screen has twelve)
  const root = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver !== 'function') return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (reduced || !visible) return
    const t = setTimeout(
      () => {
        if (!document.hidden) setK((x) => (x >= last ? 0 : x + 1))
        else setK(last)
      },
      k >= last ? HOLD_MS : STEP_MS,
    )
    return () => clearTimeout(t)
  }, [k, last, reduced, visible])
  const f = play.frames[reduced ? last : Math.min(k, last)]
  const tint = new Set(f.tint)
  const roles = new Map(f.roles)
  const cands = new Map(f.cands)
  const place = new Map(f.place)
  const strike = new Map(f.strike)
  // cells that ever show notes or a placed digit keep their elements (so changes can fade)
  const everCands = new Map(play.frames.flatMap((x) => x.cands))
  const everPlace = new Map(play.frames.flatMap((x) => x.place))
  return (
    <div className="mini" role="img" aria-label={label} ref={root}>
      {Array.from(play.grid, (ch, i) => (
        <span
          key={i}
          className="mini-cell"
          data-tint={tint.has(i) || undefined}
          data-role={roles.get(i)}
          data-sel={f.select === i || undefined}
        >
          {ch !== '.' ? (
            <span className="mini-d">{ch}</span>
          ) : everPlace.has(i) ? (
            <span className="mini-place" data-on={place.has(i) || undefined}>
              {everPlace.get(i)}
            </span>
          ) : everCands.has(i) ? (
            <span className="mini-cands" data-on={cands.has(i) || undefined}>
              {DIGITS.map((d) => (
                <span key={d} className="mini-n" data-struck={(strike.get(i) ?? 0) & (1 << d) ? '' : undefined}>
                  {everCands.get(i)! & (1 << d) ? d : ''}
                </span>
              ))}
            </span>
          ) : null}
        </span>
      ))}
    </div>
  )
}
