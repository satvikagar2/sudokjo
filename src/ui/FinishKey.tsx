// "Finish" slides up above the pad when only singles are left (≤ 6 cells, no wrong digits).
// Pressing it fills the rest one by one, then the solve animation plays. A normal win.
import { AnimatePresence, motion } from 'motion/react'
import { canFinish } from '../state/finish.ts'
import { useGame } from '../state/gameStore.ts'
import { SPRING, useSprings } from './motion.ts'

export function FinishKey() {
  const show = useGame((s) => !s.finishing && !s.paused && !!s.game && canFinish(s.game))
  const { t } = useSprings()
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          key="finish"
          type="button"
          className="key finish-key"
          data-primary
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 16, opacity: 0, transition: t({ duration: 0.15 }) }}
          transition={t(SPRING.lift)}
          whileTap={{ y: 2 }}
          onClick={() => useGame.getState().finish()}
        >
          Finish <span className="key-hint">only singles left</span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
