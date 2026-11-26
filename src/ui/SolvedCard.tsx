// After the solve sequence (tiles launch, hang, rain down, board flattens) a paper card slides in
// over the board: time, best at this level, hints, mistakes, streak. Not shown for revealed games.
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { SOLVE_TOTAL_MS } from '../state/fx.ts'
import { useGame } from '../state/gameStore.ts'
import { currentStreak, dayKey } from '../state/stats.ts'
import { useStats } from '../state/statsStore.ts'
import { LEVEL_INFO } from './levels.ts'
import { SPRING } from './motion.ts'
import './SolvedCard.css'
import { formatTime } from './time.ts'

export function SolvedCard({ onNext }: { onNext?: () => void }) {
  const solved = useGame((s) => s.game?.status === 'won' && !s.game.revealed)
  const id = useGame((s) => s.game?.id)
  const reduced = useReducedMotion() ?? false
  const [shown, setShown] = useState(false)

  useEffect(() => {
    setShown(false)
    if (!solved) return
    const t = setTimeout(() => setShown(true), reduced ? 0 : SOLVE_TOTAL_MS + 250)
    return () => clearTimeout(t)
  }, [solved, reduced, id])

  return (
    <AnimatePresence>
      {solved && shown && <Card key="solved" onNext={onNext} onClose={() => setShown(false)} />}
    </AnimatePresence>
  )
}

function Card({ onNext, onClose }: { onNext?: () => void; onClose: () => void }) {
  const g = useGame((s) => s.game)
  const stats = useStats((s) => s.stats)
  if (!g) return null
  const best = stats.levels[g.level].bestMs
  const streak = currentStreak(stats, dayKey(new Date()))
  const rows: [string, string][] = [
    ['Time', formatTime(g.elapsed)],
    [`Best ${LEVEL_INFO[g.level].name}`, best === null ? '–' : formatTime(best)],
    ['Hints', String(g.hintsUsed)],
    ['Mistakes', String(g.mistakes)],
    ['Streak', `${streak} ${streak === 1 ? 'day' : 'days'}`],
  ]
  return (
    <motion.div
      className="solved"
      role="dialog"
      aria-label="Puzzle solved"
      initial={{ y: 60, opacity: 0, rotate: -2 }}
      animate={{ y: 0, opacity: 1, rotate: -1 }}
      exit={{ y: 40, opacity: 0 }}
      transition={SPRING.lift}
    >
      <p className="solved-kicker">{LEVEL_INFO[g.level].name} · solved</p>
      <p className="solved-time">{formatTime(g.elapsed)}</p>
      <dl className="solved-stats">
        {rows.slice(1).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="solved-keys">
        <button type="button" className="key" onClick={onClose}>
          Look at it
        </button>
        {onNext && (
          <button type="button" className="key" data-primary onClick={onNext}>
            Next puzzle
          </button>
        )}
      </div>
    </motion.div>
  )
}
