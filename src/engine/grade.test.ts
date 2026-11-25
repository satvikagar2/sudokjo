import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION, XY_STATE } from './fixtures.ts'
import { grade } from './grade.ts'

describe('grade', () => {
  it('grades START by logic alone', () => {
    const g = grade(START)
    expect(g.solved).toBe(true)
    expect(g.level).not.toBe('beyond')
    expect(g.score).toBeGreaterThan(0)
    expect(g.hardest).not.toBe('none')
  })
  it('a near-complete grid is easy', () => {
    const g = grade('.' + START_SOLUTION.slice(1))
    expect(g).toMatchObject({ solved: true, level: 'easy', hardest: 'fullHouse', steps: 1, score: 1 })
  })
  it('XY_STATE needs at least medium techniques', () => {
    const g = grade(XY_STATE)
    expect(g.solved).toBe(true)
    expect(g.level).not.toBe('easy')
  })
  it('an empty grid is beyond the engine', () => {
    expect(grade('.'.repeat(81)).level).toBe('beyond')
  })
})
