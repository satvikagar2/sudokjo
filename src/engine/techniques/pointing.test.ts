import { describe, expect, it } from 'vitest'
import { box, draft, easiest, except, expectAll, fmt, rolesOf, row, strip } from '../testing.ts'
import { pointing } from './pointing.ts'

describe('pointing', () => {
  it("box 1's 3s sit in row 2 → no 3 elsewhere in row 2", () => {
    const s = draft()
    strip(s, [...row(1).slice(0, 3), ...row(3).slice(0, 3)], [3])
    const step = pointing(s)!
    expect(fmt(step.eliminations)).toEqual(expectAll(except(row(2), ...box(1)), [3]))
    expect(step.focus).toEqual([
      { kind: 'box', index: 0 },
      { kind: 'row', index: 1 },
    ])
    expect(rolesOf(step, 'source')).toEqual(['r2c1', 'r2c2', 'r2c3'])
    expect(easiest(s)).toBe('pointing')
  })
})
