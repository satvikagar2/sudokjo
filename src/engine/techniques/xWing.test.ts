import { describe, expect, it } from 'vitest'
import { col, draft, easiest, except, expectAll, fmt, rolesOf, row, strip } from '../testing.ts'
import { xWing } from './xWing.ts'

describe('xWing', () => {
  it('5 in rows 2 and 6 only at c3/c7 → no 5 elsewhere in columns 3 and 7', () => {
    const s = draft()
    strip(s, except(row(2), 'r2c3', 'r2c7'), [5])
    strip(s, except(row(6), 'r6c3', 'r6c7'), [5])
    const step = xWing(s)!
    const cover = [...col(3), ...col(7)]
    expect(fmt(step.eliminations)).toEqual(
      expectAll(except(cover, 'r2c3', 'r2c7', 'r6c3', 'r6c7'), [5]),
    )
    expect(rolesOf(step, 'base')).toEqual(['r2c3', 'r2c7', 'r6c3', 'r6c7'])
    expect(easiest(s)).toBe('xWing')
  })
})
