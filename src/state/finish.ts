// The Finish button: offered when the end is mechanical — at most 6 empty cells, no wrong digits,
// and singles alone can fill the rest. Pressing it fills them one by one (normal win).
import { candidatesFromGrid } from '../engine/grid.ts'
import { finishBySingles } from '../engine/singles.ts'
import type { CellDigit } from '../engine/types.ts'
import { boardOf, isGiven, type GameState } from './game.ts'

export const FINISH_MAX_EMPTY = 6
export const FINISH_STEP_MS = 120

type Board = Pick<GameState, 'givens' | 'entries' | 'solution' | 'status'>

/** Placements to finish the board (in singles order), or null when Finish isn't offered. */
export function finishPlan(g: Board): CellDigit[] | null {
  if (g.status !== 'playing') return null
  let empty = 0
  for (let i = 0; i < 81; i++) {
    if (isGiven(g, i)) continue
    const d = g.entries[i]
    if (d === 0) empty++
    else if (d !== Number(g.solution[i])) return null // a wrong digit: no shortcut
  }
  if (empty === 0 || empty > FINISH_MAX_EMPTY) return null
  const grid = boardOf(g)
  return finishBySingles({ grid, cands: candidatesFromGrid(grid), solution: null })
}

export const canFinish = (g: Board): boolean => finishPlan(g) !== null
