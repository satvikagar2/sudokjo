// Basic candidates for auto notes: digits not already in a cell's row, column or box.
import { PEERS, candidatesFromGrid } from '../engine/grid.ts'
import type { GameState } from './game.ts'

type Board = Pick<GameState, 'givens' | 'entries'>

const gridOf = (g: Board) =>
  Uint8Array.from({ length: 81 }, (_, i) => (g.givens[i] !== '.' ? Number(g.givens[i]) : g.entries[i]))

/** Notes for every empty cell = its basic candidates (filled cells get 0). */
export function basicNotes(g: Board): number[] {
  return Array.from(candidatesFromGrid(gridOf(g)))
}

/**
 * After erasing digit `d` from cell `i` (board `g` already without it): the cell gets its basic
 * candidates back, and empty peers regain `d` where it fits again. Marks added here are recorded in
 * `auto`. Mutates `notes` and `auto`.
 */
export function refillAfterErase(g: Board, notes: number[], auto: number[], i: number, d: number): void {
  const cands = candidatesFromGrid(gridOf(g))
  auto[i] = cands[i] & ~notes[i]
  notes[i] = cands[i]
  for (const p of PEERS[i]) {
    const bit = 1 << d
    if (cands[p] & bit && !(notes[p] & bit)) {
      notes[p] |= bit
      auto[p] |= bit
    }
  }
}
