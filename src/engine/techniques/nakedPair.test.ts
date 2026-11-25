import { describe, expect, it } from 'vitest'
import { box, draft, easiest, except, expectAll, fmt, only, rolesOf, row } from '../testing.ts'
import { nakedPair } from './nakedPair.ts'

describe('nakedPair', () => {
  it('r1c1 and r1c2 = {2,7} clear 2 and 7 from row 1 and box 1', () => {
    const s = draft()
    only(s, ['r1c1', 'r1c2'], [2, 7])
    const step = nakedPair(s)!
    const others = [...except(row(1), 'r1c1', 'r1c2'), ...except(box(1), ...row(1))]
    expect(fmt(step.eliminations)).toEqual(expectAll(others, [2, 7]))
    expect(step.digits).toEqual([2, 7])
    expect(rolesOf(step, 'source')).toEqual(['r1c1', 'r1c2'])
    expect(easiest(s)).toBe('nakedPair')
  })
})
