// The board: a lacquer tray resting at a gentle tilt, 81 thick paper tiles. DOM, not WebGL.
import { motion } from 'motion/react'
import './Board.css'
import { SPRING, useSprings } from './motion.ts'
import { TILT } from './tilt.ts'
import { Tile } from './Tile.tsx'
import { useTilt } from './useTilt.ts'

const ROWS = Array.from({ length: 9 }, (_, r) => r)
/** Grid track for row/col k: tracks 4 and 8 are the extra gap between boxes. */
const track = (k: number) => k + Math.floor(k / 3) + 1

export function Board() {
  const { angle, won } = useTilt()
  const { t } = useSprings()
  return (
    <div className="board-stage" style={{ perspective: `${TILT.perspective}px` }}>
      <motion.div
        className="board-tilt"
        initial={false}
        animate={{ rotateX: angle }}
        transition={won ? { ...t(SPRING.settle), delay: 0.9 } : t(SPRING.tilt)}
      >
        <span className="board-shadow" aria-hidden />
        <div className="tray">
          <div className="grid" role="grid" aria-label="Sudoku board" aria-rowcount={9} aria-colcount={9}>
            {ROWS.map((r) => (
              <div role="row" className="grid-row" key={r}>
                {ROWS.map((c) => (
                  <div
                    key={c}
                    className="grid-cell"
                    style={{ gridRow: track(r), gridColumn: track(c) }}
                  >
                    <Tile i={r * 9 + c} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
