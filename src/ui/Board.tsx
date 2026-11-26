// The board: a lacquer tray resting at a gentle tilt, 81 thick paper tiles. DOM, not WebGL.
// Row/column numbers sit in the tray margin; box numbers appear on demand (BoardLabels.tsx).
import { motion } from 'motion/react'
import { memo, useRef, type CSSProperties } from 'react'
import { useProgress } from '../state/progressStore.ts'
import { SOLVE_TOTAL_MS } from '../state/fx.ts'
import { useUi } from '../state/uiStore.ts'
import './Board.css'
import { BoxMarks, EdgeLabels, track } from './BoardLabels.tsx'
import { SPRING, useSprings } from './motion.ts'
import { TILT } from './tilt.ts'
import { Tile } from './Tile.tsx'
import { useCoachPainter } from './useCoachPainter.ts'
import { useGridPainter } from './useGridPainter.ts'
import { useTilt } from './useTilt.ts'

const ROWS = Array.from({ length: 9 }, (_, r) => r)
const LONG_PRESS_MS = 450

/** `boxes`: boxes the coach is talking about (0-based) — their numbers show. */
export function Board({ boxes = [] }: { boxes?: readonly number[] }) {
  const { angle, won } = useTilt()
  const grid = useRef<HTMLDivElement>(null)
  useGridPainter(grid)
  useCoachPainter(grid)
  const { t } = useSprings()
  const always = useProgress((s) => s.settings.showLabels)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hold = (on: boolean) => {
    clearTimeout(timer.current)
    if (on) timer.current = setTimeout(() => useUi.getState().setLabelsHeld(true), LONG_PRESS_MS)
    else useUi.getState().setLabelsHeld(false)
  }
  return (
    <div className="board-stage" style={{ perspective: `${TILT.perspective}px` }}>
      <motion.div
        className="board-tilt"
        initial={false}
        animate={{ rotateX: angle }}
        transition={won ? { ...t(SPRING.settle), delay: SOLVE_TOTAL_MS / 1000 } : t(SPRING.tilt)}
      >
        <span className="board-shadow" aria-hidden />
        <div
          className="tray"
          data-labels-always={always || undefined}
          onPointerDown={() => hold(true)}
          onPointerUp={() => hold(false)}
          onPointerCancel={() => hold(false)}
          onPointerLeave={() => hold(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <EdgeLabels />
          <div
            className="grid"
            role="grid"
            aria-label="Sudoku board"
            aria-rowcount={9}
            aria-colcount={9}
            ref={grid}
          >
            <GridCells />
            <BoxMarks boxes={boxes} />
            <span className="link-region" aria-hidden />
          </div>
        </div>
      </motion.div>
    </div>
  )
}

/** The 81 cells never re-render with the board: each Tile subscribes to its own slice. */
const GridCells = memo(function GridCells() {
  return ROWS.map((r) => (
    <div role="row" className="grid-row" key={r}>
      {ROWS.map((c) => (
        <div
          key={c}
          className="grid-cell"
          style={
            {
              gridRow: track(r),
              gridColumn: track(c),
              // each tile shows a different patch of the newsprint grain
              '--grain-at': `${(c * 61 + r * 17) % 192}px ${(r * 47 + c * 29) % 192}px`,
            } as CSSProperties
          }
        >
          <Tile i={r * 9 + c} />
        </div>
      ))}
    </div>
  ))
})
