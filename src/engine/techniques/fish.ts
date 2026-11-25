// Shared finder for basic fish (X-wing n=2, swordfish n=3).
// n base lines where digit d sits only within the same n cover lines → d leaves the cover lines
// everywhere outside the base lines.
import { UNITS, popcount, unitFocus } from '../grid.ts'
import type { CellDigit, EngineState, Step, TechniqueId } from '../types.ts'
import { cellsOf, combinations, makeStep, roles, tidy } from './util.ts'

export function fish(s: EngineState, n: number, id: TechniqueId): Step | null {
  for (let d = 1; d <= 9; d++) {
    const b = 1 << d
    for (const baseOffset of [0, 9]) {
      const coverOffset = baseOffset === 0 ? 9 : 0
      // For each base line: mask of cross positions (0..8) where d can go.
      const lines: { u: number; mask: number }[] = []
      for (let k = 0; k < 9; k++) {
        const u = baseOffset + k
        let mask = 0
        UNITS[u].forEach((i, p) => {
          if (s.grid[i] === 0 && s.cands[i] & b) mask |= 1 << p
        })
        const cnt = popcount(mask)
        if (cnt >= 2 && cnt <= n) lines.push({ u, mask })
      }
      for (const combo of combinations(lines, n)) {
        const cover = combo.reduce((m, l) => m | l.mask, 0)
        if (popcount(cover) !== n) continue
        const baseSet = new Set(combo.flatMap((l) => UNITS[l.u]))
        const elims: CellDigit[] = []
        for (let p = 0; p < 9; p++) {
          if (!(cover & (1 << p))) continue
          for (const i of UNITS[coverOffset + p])
            if (!baseSet.has(i) && s.grid[i] === 0 && s.cands[i] & b) elims.push({ cell: i, digit: d })
        }
        if (elims.length === 0) continue
        const baseCells = combo.flatMap((l) => UNITS[l.u].filter((_, p) => l.mask & (1 << p)))
        const coverLines: number[] = []
        for (let p = 0; p < 9; p++) if (cover & (1 << p)) coverLines.push(coverOffset + p)
        return makeStep(id, {
          eliminations: tidy(elims),
          focus: [...combo.map((l) => unitFocus(l.u)), ...coverLines.map(unitFocus)],
          digits: [d],
          roles: roles([
            ['base', baseCells.sort((a, b2) => a - b2)],
            ['target', cellsOf(elims)],
          ]),
        })
      }
    }
  }
  return null
}
