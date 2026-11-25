// XY-wing: pivot {x,y} sees pincer A {x,z} and pincer B {y,z}. Whichever the pivot is,
// one pincer must be z, so z goes from every cell that sees both pincers.
import { CELL_UNITS, PEERS, digitsOf, popcount, sees, unitFocus } from '../grid.ts'
import type { CellDigit, Step, Technique } from '../types.ts'
import { cellsOf, makeStep, roles, tidy } from './util.ts'

/**
 * Step.digits for an XY-wing is [z, x, y]: the eliminated digit first, then the pivot's digits
 * in the order matching pincers [A, B] in `roles`.
 */
export const xyWing: Technique = (s) => {
  const bivalue = (i: number) => s.grid[i] === 0 && popcount(s.cands[i]) === 2
  for (let pivot = 0; pivot < 81; pivot++) {
    if (!bivalue(pivot)) continue
    const pm = s.cands[pivot]
    const [x, y] = digitsOf(pm)
    const wings = PEERS[pivot].filter(bivalue)
    for (const a of wings) {
      const am = s.cands[a]
      // A must share exactly x with the pivot (not y) and add a third digit z.
      if (!(am & (1 << x)) || am & (1 << y)) continue
      const z = digitsOf(am & ~pm)[0]
      const want = (1 << y) | (1 << z)
      for (const b of wings) {
        if (b === a || s.cands[b] !== want) continue
        const step = build(s.cands, s.grid, pivot, a, b, x, y, z)
        if (step) return step
      }
    }
  }
  return null
}

function build(
  cands: Uint16Array,
  grid: Uint8Array,
  pivot: number,
  a: number,
  b: number,
  x: number,
  y: number,
  z: number,
): Step | null {
  const elims: CellDigit[] = []
  for (const j of PEERS[a]) {
    if (j === b || j === pivot || grid[j] !== 0) continue
    if (cands[j] & (1 << z) && sees(j, b)) elims.push({ cell: j, digit: z })
  }
  if (elims.length === 0) return null
  return makeStep('xyWing', {
    eliminations: tidy(elims),
    focus: [unitFocus(CELL_UNITS[pivot][2])],
    digits: [z, x, y],
    roles: roles([
      ['pivot', [pivot]],
      ['pincer', [a, b]],
      ['target', cellsOf(elims)],
    ]),
  })
}
