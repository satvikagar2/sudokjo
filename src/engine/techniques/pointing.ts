// Pointing: inside a box, a digit is confined to one row (or column),
// so it can be removed from the rest of that row (column) outside the box.
import { UNITS, colOf, rowOf, unitFocus } from '../grid.ts'
import type { CellDigit, Technique } from '../types.ts'
import { cellsOf, cellsWithDigit, makeStep, roles, tidy } from './util.ts'

export const pointing: Technique = (s) => {
  for (let u = 18; u < 27; u++) {
    for (let d = 1; d <= 9; d++) {
      const cells = cellsWithDigit(s, u, d)
      if (cells.length < 2) continue
      const lines: number[] = []
      if (cells.every((i) => rowOf(i) === rowOf(cells[0]))) lines.push(rowOf(cells[0]))
      if (cells.every((i) => colOf(i) === colOf(cells[0]))) lines.push(9 + colOf(cells[0]))
      for (const line of lines) {
        const box = new Set(UNITS[u])
        const elims: CellDigit[] = UNITS[line]
          .filter((i) => !box.has(i) && s.grid[i] === 0 && (s.cands[i] & (1 << d)) !== 0)
          .map((cell) => ({ cell, digit: d }))
        if (elims.length === 0) continue
        return makeStep('pointing', {
          eliminations: tidy(elims),
          focus: [unitFocus(u), unitFocus(line)],
          digits: [d],
          roles: roles([
            ['source', cells],
            ['target', cellsOf(elims)],
          ]),
        })
      }
    }
  }
  return null
}
