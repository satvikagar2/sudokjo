// Hidden single: within a unit, a digit fits in only one cell.
// Box version is easier for people (weight 1) than row/column (weight 1.2), so they are separate rungs.
import { PEERS, UNITS, unitFocus } from '../grid.ts'
import type { EngineState, Step, Technique } from '../types.ts'
import { cellsWithDigit, makeStep, roles, unitHasDigit } from './util.ts'

/** First hidden single in unit `u` (optionally only one landing on `onlyCell`). */
export function hiddenSingleInUnit(s: EngineState, u: number, onlyCell?: number): Step | null {
  for (let d = 1; d <= 9; d++) {
    if (unitHasDigit(s, u, d)) continue
    const cells = cellsWithDigit(s, u, d)
    if (cells.length !== 1) continue
    const target = cells[0]
    if (onlyCell !== undefined && target !== onlyCell) continue
    return makeStep('hiddenSingle', {
      placements: [{ cell: target, digit: d }],
      focus: [unitFocus(u)],
      digits: [d],
      roles: roles([
        ['source', blockers(s, u, d, target)],
        ['target', [target]],
      ]),
    })
  }
  return null
}

/** Placed copies of d (outside the unit) that rule d out of the unit's other empty cells. */
function blockers(s: EngineState, u: number, d: number, target: number): number[] {
  const unit = new Set(UNITS[u])
  const out = new Set<number>()
  for (const i of UNITS[u]) {
    if (i === target || s.grid[i] !== 0) continue
    const p = PEERS[i].find((j) => !unit.has(j) && s.grid[j] === d)
    if (p !== undefined) out.add(p)
  }
  return [...out].sort((a, b) => a - b)
}

export const hiddenSingleBox: Technique = (s) => {
  for (let u = 18; u < 27; u++) {
    const step = hiddenSingleInUnit(s, u)
    if (step) return step
  }
  return null
}

export const hiddenSingleLine: Technique = (s) => {
  for (let u = 0; u < 18; u++) {
    const step = hiddenSingleInUnit(s, u)
    if (step) return step
  }
  return null
}

export const hiddenSingle: Technique = (s) => hiddenSingleBox(s) ?? hiddenSingleLine(s)
