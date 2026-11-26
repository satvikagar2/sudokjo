// "⋯" on the top bar: Auto notes, label settings, Reset and Solve (both confirmed first).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useGame } from '../state/gameStore.ts'
import { useProgress } from '../state/progressStore.ts'
import { Confirm } from './Confirm.tsx'
import './GameMenu.css'
import { SPRING, useSprings } from './motion.ts'

type Ask = 'reset' | 'solve' | null

export function GameMenu() {
  const [open, setOpen] = useState(false)
  const [ask, setAsk] = useState<Ask>(null)
  const autoNotes = useGame((s) => s.game?.autoNotes ?? false)
  const playing = useGame((s) => s.game?.status === 'playing')
  const settings = useProgress((s) => s.settings)
  const setSetting = useProgress((s) => s.setSetting)
  const root = useRef<HTMLDivElement>(null)
  const { t } = useSprings()

  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('pointerdown', away)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('pointerdown', away)
      window.removeEventListener('keydown', esc)
    }
  }, [open])

  const choose = (a: Ask) => {
    setOpen(false)
    setAsk(a)
  }
  const s = () => useGame.getState()

  return (
    <div className="menu" ref={root}>
      <button
        type="button"
        className="key menu-key"
        aria-label="Game menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        ⋯
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            className="menu-slip"
            role="menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: t(SPRING.noteOut) }}
            transition={t(SPRING.fade)}
          >
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={autoNotes}
              className="menu-item"
              disabled={!playing}
              onClick={() => s().setAutoNotes(!autoNotes)}
            >
              <span>Auto notes</span>
              <span className="menu-check" aria-hidden>
                {autoNotes ? 'On' : 'Off'}
              </span>
            </button>
            {(['showLabels', 'shortNotation'] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="menuitemcheckbox"
                aria-checked={settings[k]}
                className="menu-item"
                onClick={() => setSetting(k, !settings[k])}
              >
                <span>{k === 'showLabels' ? 'Show labels' : 'Short notation (r3c5)'}</span>
                <span className="menu-check" aria-hidden>
                  {settings[k] ? 'On' : 'Off'}
                </span>
              </button>
            ))}
            <button type="button" role="menuitem" className="menu-item" onClick={() => choose('reset')}>
              Reset puzzle…
            </button>
            <button
              type="button"
              role="menuitem"
              className="menu-item"
              disabled={!playing}
              onClick={() => choose('solve')}
            >
              Solve…
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <Confirm
        open={ask === 'reset'}
        title="Reset this puzzle?"
        body="Your digits and notes are cleared, the timer goes back to 0 and undo history is emptied. The printed digits stay."
        confirmLabel="Reset"
        onCancel={() => setAsk(null)}
        onConfirm={() => {
          s().setPaused(false)
          s().reset()
          setAsk(null)
        }}
      />
      <Confirm
        open={ask === 'solve'}
        title="Solve this puzzle?"
        body="This ends the game and won't count in your stats: no best time, no streak, no seals."
        confirmLabel="Solve"
        onCancel={() => setAsk(null)}
        onConfirm={() => {
          s().setPaused(false)
          s().reveal()
          setAsk(null)
        }}
      />
    </div>
  )
}
