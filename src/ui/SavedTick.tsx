// "Saved ✓" fades in after each move so autosave is visible (the store writes synchronously).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useGame } from '../state/gameStore.ts'
import { SPRING, useSprings } from './motion.ts'

export function SavedTick() {
  const entries = useGame((s) => s.game?.entries)
  const notes = useGame((s) => s.game?.notes)
  const [seq, setSeq] = useState(0)
  const first = useRef(true)
  const { t } = useSprings()

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setSeq((n) => n + 1)
    const id = setTimeout(() => setSeq(0), 1400)
    return () => clearTimeout(id)
  }, [entries, notes])

  return (
    <span className="saved-tick" aria-live="polite">
      <AnimatePresence>
        {seq > 0 && (
          <motion.span
            key="saved"
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: t(SPRING.noteOut) }}
            transition={t(SPRING.fade)}
          >
            Saved ✓
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
