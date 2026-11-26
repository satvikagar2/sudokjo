// Which digit the board is focused on, and where it can't go. Pure; read by tiles per index.
import { PEERS, boxOf, colOf, rowOf, sees } from '../engine/grid.ts'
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

/**
 * Board-level marks, so a click re-renders the board once instead of 81 tiles: the focused digit
 * and which rows/columns/boxes to dim (peers of an empty selection) or hatch (where the focused
 * digit can't go). Tiles holding the focused digit are never hatched (CSS excludes them).
 */
export type GridMarks = { mode: 'none' | 'dim' | 'hatch'; digit: number; rows: number[]; cols: number[]; boxes: number[] }

export function gridMarks(g: Board, padDigit: number): GridMarks {
  const d = focusDigit(g, padDigit)
  const sel = g.selected
  if (sel >= 0) {
    const units = { rows: [rowOf(sel)], cols: [colOf(sel)], boxes: [boxOf(sel)] }
    return { mode: d ? 'hatch' : 'dim', digit: d, ...units }
  }
  if (!d) return { mode: 'none', digit: 0, rows: [], cols: [], boxes: [] }
  const rows = new Set<number>()
  const cols = new Set<number>()
  const boxes = new Set<number>()
  for (let i = 0; i < 81; i++) {
    if (digitAt(g, i) !== d) continue
    rows.add(rowOf(i))
    cols.add(colOf(i))
    boxes.add(boxOf(i))
  }
  const sorted = (s: Set<number>) => [...s].sort((a, b) => a - b)
  return { mode: 'hatch', digit: d, rows: sorted(rows), cols: sorted(cols), boxes: sorted(boxes) }
}

/** Does a cell fall under the marks? (What the CSS does; used by tests.) */
export function marked(m: GridMarks, i: number, digitHere: number): boolean {
  if (m.mode === 'none') return false
  const inUnit = m.rows.includes(rowOf(i)) || m.cols.includes(colOf(i)) || m.boxes.includes(boxOf(i))
  return inUnit && !(m.mode === 'hatch' && digitHere === m.digit)
}
