import { describe, expect, it } from 'vitest'
import { draft, easiest, except, expectAll, fmt, row, strip } from '../testing.ts'
import { hiddenTriple } from './hiddenTriple.ts'

describe('hiddenTriple', () => {
  it('1, 5, 8 fit only r7c1, r7c5, r7c9 → those cells drop everything else', () => {
    const s = draft()
    strip(s, except(row(7), 'r7c1', 'r7c5', 'r7c9'), [1, 5, 8])
    const step = hiddenTriple(s)!
    expect(fmt(step.eliminations)).toEqual(
      expectAll(['r7c1', 'r7c5', 'r7c9'], [2, 3, 4, 6, 7, 9]),
    )
    expect(step.digits).toEqual([1, 5, 8])
    expect(easiest(s)).toBe('hiddenTriple')
  })
})
