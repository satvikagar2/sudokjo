// Naked single: a cell with only one candidate left.
import { CELL_UNITS, PEERS, firstDigit, popcount, unitFocus } from '../grid.ts'
import type { Technique } from '../types.ts'
import { makeStep, roles } from './util.ts'

export const nakedSingle: Technique = (s) => {
  for (let i = 0; i < 81; i++) {
    if (s.grid[i] !== 0 || popcount(s.cands[i]) !== 1) continue
    const d = firstDigit(s.cands[i])
    // One placed peer per other digit: "row has 1, 2…, column has 5…" for the show level.
    const sources: number[] = []
    for (let e = 1; e <= 9; e++) {
      if (e === d) continue
      const p = PEERS[i].find((j) => s.grid[j] === e)
      if (p !== undefined) sources.push(p)
    }
    return makeStep('nakedSingle', {
      placements: [{ cell: i, digit: d }],
      focus: [unitFocus(CELL_UNITS[i][2])],
      digits: [d],
      roles: roles([
        ['source', sources.sort((a, b) => a - b)],
        ['target', [i]],
      ]),
    })
  }
  return null
}
