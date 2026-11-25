import { describe, expect, it } from 'vitest'
import { draft, easiest, except, expectAll, fmt, row, strip } from '../testing.ts'
import { hiddenPair } from './hiddenPair.ts'

describe('hiddenPair', () => {
  it('4 and 9 fit only r1c2 and r1c8 → those cells drop everything else', () => {
    const s = draft()
    strip(s, except(row(1), 'r1c2', 'r1c8'), [4, 9])
    const step = hiddenPair(s)!
    expect(fmt(step.eliminations)).toEqual(expectAll(['r1c2', 'r1c8'], [1, 2, 3, 5, 6, 7, 8]))
    expect(step.digits).toEqual([4, 9])
    expect(easiest(s)).toBe('hiddenPair')
  })
})
