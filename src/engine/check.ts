// "Check my work": wrong digits, bad pencil marks, and unit conflicts.
import { UNITS } from './grid.ts'
import type { CellDigit, EngineState, Grid } from './types.ts'

function needSolution(state: EngineState): Grid {
  if (!state.solution) throw new Error('check needs a puzzle with a known unique solution')
  return state.solution
}

/** Cells where the user's digit (not a given) differs from the solution. Ascending. */
export function wrongEntries(state: EngineState, entries: Grid): number[] {
  const sol = needSolution(state)
  const out: number[] = []
  for (let i = 0; i < 81; i++)
    if (state.grid[i] === 0 && entries[i] !== 0 && entries[i] !== sol[i]) out.push(i)
  return out
}

/**
 * Empty cells whose pencil marks leave out the true digit — the user crossed off the answer.
 * Cells with no notes, givens, and cells with a digit entered are skipped.
 */
export function badNotes(state: EngineState, notes: Uint16Array, entries?: Grid): CellDigit[] {
  const sol = needSolution(state)
  const out: CellDigit[] = []
  for (let i = 0; i < 81; i++) {
    if (state.grid[i] !== 0 || notes[i] === 0) continue
    if (entries && entries[i] !== 0) continue
    if (!(notes[i] & (1 << sol[i]))) out.push({ cell: i, digit: sol[i] })
  }
  return out
}

/** Cells whose digit appears twice in some unit of `board` (givens + entries). Ascending. */
export function conflicts(board: Grid): number[] {
  const bad = new Set<number>()
  for (const unit of UNITS) {
    const at = new Map<number, number[]>()
    for (const i of unit) {
      const d = board[i]
      if (d !== 0) at.set(d, [...(at.get(d) ?? []), i])
    }
    for (const cells of at.values()) if (cells.length > 1) for (const c of cells) bad.add(c)
  }
  return [...bad].sort((a, b) => a - b)
}
