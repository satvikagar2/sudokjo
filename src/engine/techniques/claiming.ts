// Claiming (box/line reduction): in a row or column, a digit is confined to one box,
// so it can be removed from the rest of that box.
import { CELL_UNITS, UNITS, unitFocus } from '../grid.ts'
import type { CellDigit, Technique } from '../types.ts'
import { cellsOf, cellsWithDigit, makeStep, roles, tidy } from './util.ts'

export const claiming: Technique = (s) => {
  for (let u = 0; u < 18; u++) {
    for (let d = 1; d <= 9; d++) {
      const cells = cellsWithDigit(s, u, d)
      if (cells.length < 2) continue
      const boxU = CELL_UNITS[cells[0]][2]
      if (!cells.every((i) => CELL_UNITS[i][2] === boxU)) continue
      const line = new Set(UNITS[u])
      const elims: CellDigit[] = UNITS[boxU]
        .filter((i) => !line.has(i) && s.grid[i] === 0 && (s.cands[i] & (1 << d)) !== 0)
        .map((cell) => ({ cell, digit: d }))
      if (elims.length === 0) continue
      return makeStep('claiming', {
        eliminations: tidy(elims),
        focus: [unitFocus(u), unitFocus(boxU)],
        digits: [d],
        roles: roles([
          ['source', cells],
          ['target', cellsOf(elims)],
        ]),
      })
    }
  }
  return null
}
