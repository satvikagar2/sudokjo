import { describe, expect, it } from 'vitest'
import { XY_EXPECTED, XY_STATE } from '../fixtures.ts'
import { cellAt, cellName } from '../notation.ts'
import { createState } from '../state.ts'
import { draft, easiest, fmt, only, rolesOf } from '../testing.ts'
import { xyWing } from './xyWing.ts'

describe('xyWing', () => {
  it('pivot r5c5 {1,2}, pincers r5c1 {1,3} and r1c5 {2,3} → no 3 in r1c1', () => {
    const s = draft()
    only(s, ['r5c5'], [1, 2])
    only(s, ['r5c1'], [1, 3])
    only(s, ['r1c5'], [2, 3])
    const step = xyWing(s)!
    expect(fmt(step.eliminations)).toEqual(['r1c1-3'])
    expect(rolesOf(step, 'pivot')).toEqual(['r5c5'])
    expect(rolesOf(step, 'pincer').sort()).toEqual(['r1c5', 'r5c1'])
    expect(step.digits[0]).toBe(3)
    expect(easiest(s)).toBe('xyWing')
  })

  it('finds the fixture XY-wing', () => {
    const step = xyWing(createState(XY_STATE))!
    const name = (p: { r: number; c: number }) => cellName(cellAt(p.r, p.c))
    expect(rolesOf(step, 'pivot')).toEqual([name(XY_EXPECTED.pivot)])
    expect(rolesOf(step, 'pincer').sort()).toEqual(XY_EXPECTED.pincers.map(name).sort())
    expect(fmt(step.eliminations)).toEqual(
      XY_EXPECTED.eliminate.map((e) => `${name(e)}-${e.digit}`).sort(),
    )
  })
})
