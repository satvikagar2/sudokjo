// Pencil marks in a 3×3 mini-grid. Marks pop in small and fade out when removed.
// Struck marks (hint level 3) get a vermilion line drawn across, then fade.
import { AnimatePresence, motion } from 'motion/react'
import { SPRING, useSprings } from './motion.ts'

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export function Notes({ mask, struck }: { mask: number; struck: number }) {
  const { t } = useSprings()
  if ((mask | struck) === 0) return null // no empty 3×3 grid on blank cells
  return (
    <span className="notes" aria-hidden>
      {DIGITS.map((d) => {
        const on = (mask | struck) & (1 << d)
        const hit = (struck & (1 << d)) !== 0
        return (
          <span className="note-slot" key={d}>
            <AnimatePresence>
              {on ? (
                <motion.span
                  key="n"
                  className="note"
                  data-struck={hit || undefined}
                  data-n={d}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: hit ? 0.25 : 1 }}
                  exit={{ scale: 0.8, opacity: 0, transition: t(SPRING.noteOut) }}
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
