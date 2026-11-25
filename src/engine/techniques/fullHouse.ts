// Full house: a unit with exactly one empty cell takes the one missing digit.
import { ALL_CANDS, UNITS, firstDigit, unitFocus } from '../grid.ts'
import type { Technique } from '../types.ts'
import { makeStep } from './util.ts'

/** Boxes, then rows, then columns: boxes are what people scan first. */
export const UNIT_ORDER: readonly number[] = [
  ...Array.from({ length: 9 }, (_, k) => 18 + k),
  ...Array.from({ length: 18 }, (_, k) => k),
]

export const fullHouse: Technique = (s) => {
  for (const u of UNIT_ORDER) {
    let empty = -1
    let n = 0
    let used = 0
    for (const i of UNITS[u]) {
      if (s.grid[i] === 0) {
        empty = i
        n++
      } else used |= 1 << s.grid[i]
    }
    if (n !== 1) continue
    const d = firstDigit(ALL_CANDS & ~used)
    if (d === 0) continue
    return makeStep('fullHouse', {
      placements: [{ cell: empty, digit: d }],
      focus: [unitFocus(u)],
      digits: [d],
      roles: [{ cell: empty, role: 'target' }],
    })
  }
  return null
}
