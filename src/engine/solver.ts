// Brute-force backtracking (bitmasks + fewest-options-first). Used for uniqueness checks and
// generation only — hints never come from here.
import { ALL_CANDS, boxOf, colOf, digitsOf, popcount, rowOf } from './grid.ts'
import { shuffle, type Rng } from './rng.ts'
import type { Grid } from './types.ts'

const R = Uint8Array.from({ length: 81 }, (_, i) => rowOf(i))
const C = Uint8Array.from({ length: 81 }, (_, i) => colOf(i))
const B = Uint8Array.from({ length: 81 }, (_, i) => boxOf(i))

type Search = { count: number; first: Grid | null }

function search(grid: Grid, limit: number, rng: Rng | null): Search {
  const g = Uint8Array.from(grid)
  const rows = new Uint16Array(9)
  const cols = new Uint16Array(9)
  const boxes = new Uint16Array(9)
  const empties: number[] = []
  for (let i = 0; i < 81; i++) {
    const d = g[i]
    if (d === 0) {
      empties.push(i)
      continue
    }
    const b = 1 << d
    if ((rows[R[i]] | cols[C[i]] | boxes[B[i]]) & b) return { count: 0, first: null }
    rows[R[i]] |= b
    cols[C[i]] |= b
    boxes[B[i]] |= b
  }

  const out: Search = { count: 0, first: null }

  // Returns true when the search should stop (limit reached).
  const rec = (): boolean => {
    let best = -1
    let bestMask = 0
    let bestN = 10
    for (const i of empties) {
      if (g[i] !== 0) continue
      const mask = ALL_CANDS & ~(rows[R[i]] | cols[C[i]] | boxes[B[i]])
      const n = popcount(mask)
      if (n === 0) return false
      if (n < bestN) {
        best = i
        bestMask = mask
        bestN = n
        if (n === 1) break
      }
    }
    if (best === -1) {
      out.count++
      if (out.first === null) out.first = Uint8Array.from(g)
      return out.count >= limit
    }
    const digits = digitsOf(bestMask)
    if (rng) shuffle(digits, rng)
    const r = R[best]
    const c = C[best]
    const bx = B[best]
    for (const d of digits) {
      const b = 1 << d
      g[best] = d
      rows[r] |= b
      cols[c] |= b
      boxes[bx] |= b
      const stop = rec()
      rows[r] &= ~b
      cols[c] &= ~b
      boxes[bx] &= ~b
      if (stop) {
        g[best] = 0
        return true
      }
    }
    g[best] = 0
    return false
  }

  rec()
  return out
}

/** First solution found, or null if none. Does not check uniqueness. */
export function solve(grid: Grid): Grid | null {
  return search(grid, 1, null).first
}

/** Number of solutions, stopping once `limit` is reached (default 2: enough to test uniqueness). */
export function countSolutions(grid: Grid, limit = 2): number {
  return search(grid, limit, null).count
}

/** A random complete, valid grid (shuffled backtracking from empty). */
export function randomSolution(rng: Rng): Grid {
  const res = search(new Uint8Array(81), 1, rng).first
  if (!res) throw new Error('unreachable: empty grid always has a solution')
  return res
}
