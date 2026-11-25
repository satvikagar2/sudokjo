import { describe, expect, it } from 'vitest'
import { box, draft, easiest, except, expectAll, fmt, row, strip } from '../testing.ts'
import { claiming } from './claiming.ts'

describe('claiming', () => {
  it("row 5's 8s sit in box 5 → no 8 elsewhere in box 5", () => {
    const s = draft()
    strip(s, except(row(5), 'r5c4', 'r5c5', 'r5c6'), [8])
    const step = claiming(s)!
    expect(fmt(step.eliminations)).toEqual(expectAll(except(box(5), ...row(5)), [8]))
    expect(step.focus).toEqual([
      { kind: 'row', index: 4 },
      { kind: 'box', index: 4 },
    ])
    expect(easiest(s)).toBe('claiming')
  })
})
