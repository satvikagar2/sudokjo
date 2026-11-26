// Frosted cover over the board while paused, so the puzzle can't be studied with the clock stopped.
import { AnimatePresence, motion } from 'motion/react'
import { useGame } from '../state/gameStore.ts'
import { SPRING, useSprings } from './motion.ts'

export function PauseCover() {
  const show = useGame((s) => s.paused && s.game?.status === 'playing')
  const { t } = useSprings()
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          key="pause"
          type="button"
          className="pause-cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={t(SPRING.fade)}
          onClick={() => useGame.getState().setPaused(false)}
        >
          <span className="pause-title">Paused</span>
          <span className="pause-hint">tap to resume · P</span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
