import { describe, expect, it } from 'vitest'
import { draft, easiest, except, expectAll, fmt, only, row } from '../testing.ts'
import { nakedTriple } from './nakedTriple.ts'

describe('nakedTriple', () => {
  it('{1,2} {2,3} {1,3} in row 4 clear 1, 2, 3 from the rest of row 4', () => {
    const s = draft()
    only(s, ['r4c1'], [1, 2])
    only(s, ['r4c5'], [2, 3])
    only(s, ['r4c9'], [1, 3])
    const step = nakedTriple(s)!
    expect(fmt(step.eliminations)).toEqual(
      expectAll(except(row(4), 'r4c1', 'r4c5', 'r4c9'), [1, 2, 3]),
    )
    expect(step.digits).toEqual([1, 2, 3])
    expect(easiest(s)).toBe('nakedTriple')
  })
})
