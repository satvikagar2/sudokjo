import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from '../fixtures.ts'
import { createState } from '../state.ts'
import { easiest, fmt, rolesOf } from '../testing.ts'
import { fullHouse } from './fullHouse.ts'

describe('fullHouse', () => {
  it('fills the last cell of a unit', () => {
    // Blank only r5c5 of the solution: box 5, row 5 and column 5 each miss just a 9.
    const p = START_SOLUTION.slice(0, 40) + '.' + START_SOLUTION.slice(41)
    const s = createState(p)
    const step = fullHouse(s)
    expect(step).not.toBeNull()
    expect(fmt(step!.placements)).toEqual(['r5c5-9'])
    expect(step!.focus).toEqual([{ kind: 'box', index: 4 }])
    expect(rolesOf(step!, 'target')).toEqual(['r5c5'])
    expect(easiest(s)).toBe('fullHouse')
  })
  it('returns null when no unit has a single gap', () => {
    expect(fullHouse(createState(START))).toBeNull()
  })
})
