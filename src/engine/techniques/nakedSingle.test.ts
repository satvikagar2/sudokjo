import { describe, expect, it } from 'vitest'
import { draft, easiest, fmt, only } from '../testing.ts'
import { nakedSingle } from './nakedSingle.ts'

describe('nakedSingle', () => {
  it('places the only candidate left in r5c3', () => {
    const s = draft()
    only(s, ['r5c3'], [7])
    const step = nakedSingle(s)
    expect(fmt(step!.placements)).toEqual(['r5c3-7'])
    expect(step!.focus).toEqual([{ kind: 'box', index: 3 }])
    expect(easiest(s)).toBe('nakedSingle')
  })
  it('returns null with no single-candidate cell', () => {
    expect(nakedSingle(draft())).toBeNull()
  })
})
