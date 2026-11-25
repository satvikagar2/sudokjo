// EngineState construction and step application. Candidates only ever shrink.
import { ALL_CANDS, PEERS, candidatesFromGrid, parseGrid } from './grid.ts'
import { countSolutions, solve } from './solver.ts'
import type { EngineState, Grid, Step } from './types.ts'

/**
 * Build a state from a puzzle. If `solution` is omitted it is computed, and left null when the
 * puzzle does not have exactly one solution.
 */
export function createState(puzzle: string | Grid, solution?: Grid | null): EngineState {
  const grid = typeof puzzle === 'string' ? parseGrid(puzzle) : Uint8Array.from(puzzle)
  const sol =
    solution !== undefined ? solution : countSolutions(grid) === 1 ? solve(grid) : null
  return { grid, cands: candidatesFromGrid(grid), solution: sol }
}

/** Empty grid, every candidate open. Base for hand-made technique tests. */
export function blankState(): EngineState {
  return { grid: new Uint8Array(81), cands: new Uint16Array(81).fill(ALL_CANDS), solution: null }
}

/** Return a new state with the step's placements and eliminations applied. */
export function applyStep(state: EngineState, step: Step): EngineState {
  const grid = Uint8Array.from(state.grid)
  const cands = Uint16Array.from(state.cands)
  for (const { cell, digit } of step.placements) {
    grid[cell] = digit
    cands[cell] = 0
    const mask = ~(1 << digit)
    for (const p of PEERS[cell]) cands[p] &= mask
  }
  for (const { cell, digit } of step.eliminations) cands[cell] &= ~(1 << digit)
  return { grid, cands, solution: state.solution }
}

export const isSolvedState = (s: EngineState): boolean => s.grid.every((d) => d !== 0)
