// Which digit the board is focused on, and where it can't go. Pure; read by tiles per index.
import { PEERS, sees } from '../engine/grid.ts'
import { digitAt, type GameState } from './game.ts'

type Board = Pick<GameState, 'givens' | 'entries' | 'selected'>

/** The selected cell's digit, or the pad digit when nothing is selected (0 = none). */
export function focusDigit(g: Board, padDigit: number): number {
  if (g.selected >= 0) return digitAt(g, g.selected)
  return padDigit
}

/**
 * "d can't go here": the clicked digit's row, column and box; with a pad digit (no selection),
 * every cell that sees any copy of it. Cells holding the digit itself are never hatched.
 */
export function blocked(g: Board, padDigit: number, i: number): boolean {
  const d = focusDigit(g, padDigit)
  if (!d || digitAt(g, i) === d) return false
  if (g.selected >= 0) return sees(i, g.selected)
  return PEERS[i].some((j) => digitAt(g, j) === d)
}
