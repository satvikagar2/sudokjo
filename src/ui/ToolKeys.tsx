// Tool keys: Notes · Auto (auto notes) · Erase · Undo · Redo · Hint (primary) · Coach (portrait).
import { motion } from 'motion/react'
import { useGame } from '../state/gameStore.ts'
import { useUi } from '../state/uiStore.ts'
import { SPRING, useSprings } from './motion.ts'
import './ToolKeys.css'

export function ToolKeys() {
  const noteMode = useGame((s) => s.game?.noteMode ?? false)
  const canUndo = useGame((s) => (s.game?.past.length ?? 0) > 0 && s.game?.status === 'playing')
  const canRedo = useGame((s) => (s.game?.future.length ?? 0) > 0 && s.game?.status === 'playing')
  const won = useGame((s) => s.game?.status === 'won')
  const autoNotes = useGame((s) => s.game?.autoNotes ?? false)
  const { toggleNoteMode, erase, undo, redo, hint } = useGame.getState()
  const coachOpen = useUi((s) => s.coachOpen)
  const { t } = useSprings()
  const tap = { whileTap: { y: 2 }, transition: t(SPRING.press) }
  return (
    <div className="tools" role="group" aria-label="Tools">
      <motion.button type="button" className="key" aria-pressed={noteMode} onClick={toggleNoteMode} {...tap}>
        Notes <span className="key-hint">N</span>
      </motion.button>
      <motion.button
        type="button"
        className="key"
        aria-pressed={autoNotes}
        aria-label="Auto notes"
        onClick={() => useGame.getState().setAutoNotes(!autoNotes)}
        disabled={won}
        {...tap}
      >
        Auto <span className="key-hint">A</span>
      </motion.button>
      <motion.button type="button" className="key" onClick={erase} disabled={won} {...tap}>
        Erase <span className="key-hint">⌫</span>
      </motion.button>
      <motion.button type="button" className="key" onClick={undo} disabled={!canUndo} {...tap}>
        Undo <span className="key-hint">Ctrl Z</span>
      </motion.button>
      <motion.button type="button" className="key" onClick={redo} disabled={!canRedo} {...tap}>
        Redo <span className="key-hint">Ctrl Y</span>
      </motion.button>
      <motion.button
        type="button"
        className="key tools-hint"
        data-primary
        onClick={() => {
          hint()
          useUi.getState().setCoachOpen(true)
        }}
        disabled={won}
        {...tap}
      >
        Hint <span className="key-hint">H</span>
      </motion.button>
      <motion.button
        type="button"
        className="key only-portrait"
        aria-pressed={coachOpen}
        onClick={() => useUi.getState().setCoachOpen(!coachOpen)}
        {...tap}
      >
        Coach
      </motion.button>
    </div>
  )
}
