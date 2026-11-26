// Number pad: 9 physical keys with the count still to place. In notes mode the digits shrink.
import { motion } from 'motion/react'
import { remaining } from '../state/controls.ts'
import { useGame } from '../state/gameStore.ts'
import { SPRING, useSprings } from './motion.ts'
import './Pad.css'

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export function Pad() {
  const left = useGame((s) => (s.game ? remaining(s.game).join(',') : ''))
  const noteMode = useGame((s) => s.game?.noteMode ?? false)
  const pad = useGame((s) => s.pad)
  const padDigit = useGame((s) => s.padDigit)
  const { t } = useSprings()
  const counts = left.split(',').map(Number)
  return (
    <div className="pad" role="group" aria-label={noteMode ? 'Pencil a digit' : 'Enter a digit'}>
      {DIGITS.map((d) => (
        <motion.button
          key={d}
          type="button"
          className="key pad-key"
          data-notes={noteMode || undefined}
          data-spent={counts[d] === 0 || undefined}
          aria-label={`${noteMode ? 'Pencil' : 'Enter'} ${d}, ${counts[d]} left`}
          whileTap={{ y: 2 }}
          transition={t(SPRING.press)}
          aria-pressed={padDigit === d}
          onClick={() => pad(d)}
        >
          <span className="pad-digit">{d}</span>
          <span className="key-hint">{counts[d]}</span>
        </motion.button>
      ))}
    </div>
  )
}
