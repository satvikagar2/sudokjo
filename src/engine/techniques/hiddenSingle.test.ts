import { describe, expect, it } from 'vitest'
import { START_SOLUTION } from '../fixtures.ts'
import { createState } from '../state.ts'
import { box, draft, easiest, except, fmt, rolesOf, row, strip } from '../testing.ts'
import { hiddenSingleBox, hiddenSingleLine } from './hiddenSingle.ts'

describe('hiddenSingle', () => {
  it('box: 4 fits only r2c9 in box 3', () => {
    const s = draft()
    strip(s, except(box(3), 'r2c9'), [4])
    const step = hiddenSingleBox(s)
    expect(fmt(step!.placements)).toEqual(['r2c9-4'])
    expect(step!.focus).toEqual([{ kind: 'box', index: 2 }])
    expect(easiest(s)).toBe('hiddenSingle')
  })
  it('line: 6 fits only r6c2 in row 6', () => {
    const s = draft()
    strip(s, except(row(6), 'r6c2'), [6])
    expect(hiddenSingleBox(s)).toBeNull()
    const step = hiddenSingleLine(s)
    expect(fmt(step!.placements)).toEqual(['r6c2-6'])
    expect(step!.focus).toEqual([{ kind: 'row', index: 5 }])
    expect(easiest(s)).toBe('hiddenSingle')
  })
  it('on a real grid, names the placed digits that block the rest of the box', () => {
    // Solution with r1c1 (4), r1c2 (6), r2c1 (7) blanked: box 1's 4 can only go in r1c1,
    // because column 2 already has a 4 (r9c2) and row 2 has one (r2c9).
    const p = '..' + START_SOLUTION.slice(2, 9) + '.' + START_SOLUTION.slice(10)
    const s = createState(p)
    const step = hiddenSingleBox(s)!
    expect(fmt(step.placements)).toEqual(['r1c1-4'])
    expect(rolesOf(step, 'source').sort()).toEqual(['r2c9', 'r9c2'])
  })
})
