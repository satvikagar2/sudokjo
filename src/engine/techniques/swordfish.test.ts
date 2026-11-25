import { describe, expect, it } from 'vitest'
import { col, draft, easiest, except, expectAll, fmt, row, strip } from '../testing.ts'
import { swordfish } from './swordfish.ts'
import { xWing } from './xWing.ts'

describe('swordfish', () => {
  it('7 in rows 1, 5, 9 only within columns 1, 4, 8 → no 7 elsewhere in those columns', () => {
    const s = draft()
    strip(s, except(row(1), 'r1c1', 'r1c4'), [7])
    strip(s, except(row(5), 'r5c4', 'r5c8'), [7])
    strip(s, except(row(9), 'r9c1', 'r9c8'), [7])
    expect(xWing(s)).toBeNull()
    const step = swordfish(s)!
    const cover = [...col(1), ...col(4), ...col(8)]
    const base = [...row(1), ...row(5), ...row(9)]
    expect(fmt(step.eliminations)).toEqual(expectAll(except(cover, ...base), [7]))
    expect(step.digits).toEqual([7])
    expect(easiest(s)).toBe('swordfish')
  })
})
