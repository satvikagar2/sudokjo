// "Check my work" as coach text. A tutor names the region first and lets the player find the cell;
// only when asked again (`exact`) does it point at the cells themselves.
import { badNotes, wrongEntries } from './check.ts'
import { boxOf } from './grid.ts'
import { mCells, mRegions } from './markup.ts'
import type { EngineState, Focus, Grid } from './types.ts'

export type CheckReport = {
  /** Nothing wrong found. */
  ok: boolean
  markup: string
  /** Cells the report points at (only when exact). */
  cells: number[]
  /** A second ask would say more. */
  canNarrow: boolean
}

const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']
const count = (n: number) => COUNT[n] ?? String(n)

const boxesOf = (cells: readonly number[]): Focus[] =>
  [...new Set(cells.map(boxOf))].sort((a, b) => a - b).map((index) => ({ kind: 'box', index }))

/**
 * `givens`: the puzzle's givens only (grid) + solution. `entries`: the player's digits (0 = none).
 * `notes`: the player's pencil marks.
 */
export function checkReport(givens: EngineState, entries: Grid, notes: Uint16Array, exact: boolean): CheckReport {
  const wrong = wrongEntries(givens, entries)
  const bad = badNotes(givens, notes, entries).map((b) => b.cell)
  const filled = entries.some((d, i) => d !== 0 && givens.grid[i] === 0)
  if (wrong.length === 0 && bad.length === 0) {
    const markup = filled
      ? 'Everything you have entered is correct so far.'
      : 'Nothing to check yet: place a few digits first.'
    return { ok: true, markup, cells: [], canNarrow: false }
  }

  const parts: string[] = []
  if (wrong.length > 0) {
    const n = wrong.length
    parts.push(
      exact
        ? `${n === 1 ? 'This digit is' : 'These digits are'} wrong: ${mCells(wrong)}.`
        : `${count(n)} of your digits ${n === 1 ? 'is' : 'are'} wrong, in ${mRegions(boxesOf(wrong))}.`,
    )
  }
  if (bad.length > 0) {
    parts.push(
      exact
        ? `Your notes in ${mCells(bad)} leave out the digit that belongs there.`
        : `Your notes in ${mRegions(boxesOf(bad))} have crossed out a digit that belongs there.`,
    )
  }
  if (!exact) parts.push('Look again, or ask once more and I will point to the cells.')
  return { ok: false, markup: parts.join(' '), cells: exact ? [...wrong, ...bad] : [], canNarrow: !exact }
}
