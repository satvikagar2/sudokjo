import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION, XY_STATE } from './fixtures'

const consistent = (state: string) =>
  [...state].every((ch, i) => ch === '.' || ch === START_SOLUTION[i])

describe('fixtures', () => {
  it('are 81 cells', () => {
    for (const s of [START, START_SOLUTION, XY_STATE]) expect(s).toHaveLength(81)
  })
  it('agree with the solution', () => {
    expect(consistent(START)).toBe(true)
    expect(consistent(XY_STATE)).toBe(true)
  })
})
