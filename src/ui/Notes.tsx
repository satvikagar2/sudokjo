// Pencil marks in a 3×3 mini-grid. Marks pop in small and fade out when removed.
// Struck marks (hint level 3) get a vermilion line drawn across, then dim; when the step is applied
// they sink and fade out with the line still on them.
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { SPRING, useSprings } from './motion.ts'

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]
/** opacity of a struck mark at hint level 3 (stays readable so the apply fade-out is visible) */
const STRUCK_DIM = 0.45

export function Notes({ mask, struck }: { mask: number; struck: number }) {
  const { t } = useSprings()
  const shown = mask | struck
  // When the last mark goes, keep the grid mounted until every exit has played (no 3×3 grid on
  // blank cells otherwise). leaving = bits still fading out.
  const [prev, setPrev] = useState(shown)
  const [leaving, setLeaving] = useState(0)
  if (shown !== prev) {
    setPrev(shown)
    setLeaving(shown === 0 ? prev : 0)
  }
  if (shown === 0 && leaving === 0) return null
  return (
    <span className="notes" aria-hidden>
      {DIGITS.map((d) => {
        const bit = 1 << d
        const hit = (struck & bit) !== 0
        return (
          <span className="note-slot" key={d}>
            <AnimatePresence onExitComplete={() => setLeaving((l) => l & ~bit)}>
              {shown & bit ? (
                <motion.span
                  key="n"
                  className="note"
                  data-struck={hit || undefined}
                  data-n={d}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: hit ? STRUCK_DIM : 1 }}
                  exit={
                    hit
                      ? { y: 2, opacity: 0, transition: t(SPRING.strikeOut) }
                      : { scale: 0.8, opacity: 0, transition: t(SPRING.noteOut) }
                  }
                  transition={hit ? { ...t(SPRING.fade), delay: 0.35 } : t(SPRING.noteIn)}
                >
                  {d}
                  {hit && (
                    <motion.span
                      className="note-strike"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={t(SPRING.strike)}
                    />
                  )}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </span>
        )
      })}
    </span>
  )
}
