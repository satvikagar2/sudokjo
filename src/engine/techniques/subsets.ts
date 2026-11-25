// Shared finders for naked and hidden subsets (pairs, triples). Wrapped per technique.
import { UNITS, commonUnits, digitsOf, popcount, unitFocus } from '../grid.ts'
import type { CellDigit, EngineState, Step, TechniqueId } from '../types.ts'
import { cellsOf, combinations, makeStep, roles, tidy, unitHasDigit } from './util.ts'

/**
 * Naked subset: k cells in one unit whose candidates together are exactly k digits.
 * Those digits go nowhere else in any unit the k cells share.
 */
export function nakedSubset(s: EngineState, k: number, id: TechniqueId): Step | null {
  for (let u = 0; u < 27; u++) {
    const pool = UNITS[u].filter((i) => {
      const n = popcount(s.cands[i])
      return s.grid[i] === 0 && n >= 2 && n <= k
    })
    for (const combo of combinations(pool, k)) {
      const union = combo.reduce((m, i) => m | s.cands[i], 0)
      if (popcount(union) !== k) continue
      const set = new Set(combo)
      const elims: CellDigit[] = []
      for (const su of commonUnits(combo))
        for (const j of UNITS[su]) {
          if (set.has(j) || s.grid[j] !== 0) continue
          for (const d of digitsOf(s.cands[j] & union)) elims.push({ cell: j, digit: d })
        }
      if (elims.length === 0) continue
      return makeStep(id, {
        eliminations: tidy(elims),
        focus: [unitFocus(u)],
        digits: digitsOf(union),
        roles: roles([
          ['source', combo],
          ['target', cellsOf(elims)],
        ]),
      })
    }
  }
  return null
}

/**
 * Hidden subset: k digits that, within one unit, fit only in the same k cells.
 * Those cells can hold nothing else.
 */
export function hiddenSubset(s: EngineState, k: number, id: TechniqueId): Step | null {
  for (let u = 0; u < 27; u++) {
    const unit = UNITS[u]
    const where = new Map<number, number>() // digit → bitmask of positions 0..8 in the unit
    for (let d = 1; d <= 9; d++) {
      if (unitHasDigit(s, u, d)) continue
      let m = 0
      unit.forEach((i, p) => {
        if (s.grid[i] === 0 && s.cands[i] & (1 << d)) m |= 1 << p
      })
      const n = popcount(m)
      if (n >= 2 && n <= k) where.set(d, m)
    }
    for (const digits of combinations([...where.keys()], k)) {
      const posMask = digits.reduce((m, d) => m | (where.get(d) ?? 0), 0)
      if (popcount(posMask) !== k) continue
      const cells = unit.filter((_, p) => posMask & (1 << p))
      const keep = digits.reduce((m, d) => m | (1 << d), 0)
      const elims: CellDigit[] = []
      for (const c of cells)
        for (const d of digitsOf(s.cands[c] & ~keep)) elims.push({ cell: c, digit: d })
      if (elims.length === 0) continue
      return makeStep(id, {
        eliminations: tidy(elims),
        focus: [unitFocus(u)],
        digits,
        roles: roles([['source', cells]]),
      })
    }
  }
  return null
}
