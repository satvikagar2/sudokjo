// The angled coach card. Phase 2: shows the hint ladder the Hint key walks through
// (1 look · 2 why · 3 see · 4 answer · 5th press applies). Phase 3 adds chips and the bottom sheet.
import { AnimatePresence, motion } from 'motion/react'
import { hintTexts } from '../engine/hints/templates.ts'
import type { Step } from '../engine/types.ts'
import { useProgress } from '../state/progressStore.ts'
import type { HintLevel } from '../state/game.ts'
import './CoachCard.css'
import { SPRING, useSprings } from './motion.ts'
import { RichText } from './RichText.tsx'
import { SEAL } from './seals.ts'
import { formatTime } from './time.ts'

const LEVEL_NAMES = ['Look', 'Why', 'See', 'Answer']

type Props = {
  step: Step
  level: HintLevel
  won: boolean
  revealed?: boolean
  elapsed: number
  onNext?: () => void
}

export function CoachCard({ step, level, won, revealed = false, elapsed, onNext }: Props) {
  const { t } = useSprings()
  const short = useProgress((s) => s.settings.shortNotation)
  const texts = hintTexts(step, short ? 'short' : 'words')
  const shown = texts.slice(0, level)
  const stamp = won ? (revealed ? null : '✓') : level >= 2 ? SEAL[step.technique] : null
  return (
    <aside className="coach" aria-label="Coach" aria-live="polite">
      <div className="coach-card">
        <AnimatePresence>
          {stamp && (
            <motion.span
              key={stamp}
              className="coach-stamp"
              data-won={won || undefined}
              aria-hidden
              initial={{ scale: 1.4, rotate: -16, opacity: 0 }}
              animate={{ scale: 1, rotate: -8, opacity: 1 }}
              exit={{ opacity: 0, transition: t(SPRING.fade) }}
              transition={t(SPRING.digitIn)}
            >
              {stamp}
            </motion.span>
          )}
        </AnimatePresence>
        {won ? (
          <>
            <p className="coach-kicker">{revealed ? 'Revealed' : 'Solved'}</p>
            <p className="coach-lead">
              {revealed ? "Here's the full solution. This one doesn't count." : `Clean finish in ${formatTime(elapsed)}.`}
            </p>
            {onNext && (
              <button type="button" className="key coach-next" data-primary onClick={onNext}>
                Next puzzle
              </button>
            )}
          </>
        ) : level === 0 ? (
          <>
            <p className="coach-kicker">Coach</p>
            <p className="coach-lead">Stuck? Press Hint.</p>
            <p className="coach-body">I'll point you to the right region first, then explain, then show you.</p>
          </>
        ) : (
          <ol className="coach-steps">
            {shown.map((text, k) => (
              <motion.li
                key={k}
                className="coach-step"
                data-current={k === level - 1 || undefined}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: k === level - 1 ? 1 : 0.45, y: 0 }}
                transition={t(SPRING.fade)}
              >
                <span className="coach-kicker">
                  {k + 1} · {LEVEL_NAMES[k]}
                </span>
                <p className={k === level - 1 ? 'coach-lead' : 'coach-body'}>
                  <RichText text={text} />
                </p>
              </motion.li>
            ))}
            {level === 4 && step.technique !== 'none' && (
              <li className="coach-apply">Press Hint again to apply it.</li>
            )}
          </ol>
        )}
      </div>
    </aside>
  )
}
