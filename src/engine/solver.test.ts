import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION, XY_STATE } from './fixtures.ts'
import { isFilled, isValidGrid, parseGrid, serialiseGrid } from './grid.ts'
import { mulberry32 } from './rng.ts'
import { countSolutions, randomSolution, solve } from './solver.ts'

describe('solver', () => {
  it('solves START to the known solution', () => {
    const s = solve(parseGrid(START))
    expect(s && serialiseGrid(s)).toBe(START_SOLUTION)
  })
  it('counts one solution for the fixtures', () => {
    expect(countSolutions(parseGrid(START))).toBe(1)
    expect(countSolutions(parseGrid(XY_STATE))).toBe(1)
  })
  it('detects multiple and zero solutions', () => {
    expect(countSolutions(new Uint8Array(81))).toBe(2)
    expect(countSolutions(new Uint8Array(81), 5)).toBe(5)
    const bad = parseGrid('11' + '.'.repeat(79))
    expect(countSolutions(bad)).toBe(0)
    expect(solve(bad)).toBeNull()
  })
  it('does not mutate its input', () => {
    const g = parseGrid(START)
    solve(g)
    expect(serialiseGrid(g)).toBe(START)
  })
  it('makes seeded random full grids', () => {
    const a = randomSolution(mulberry32(7))
    const b = randomSolution(mulberry32(7))
    const c = randomSolution(mulberry32(8))
    expect(isFilled(a) && isValidGrid(a)).toBe(true)
    expect(serialiseGrid(a)).toBe(serialiseGrid(b))
    expect(serialiseGrid(a)).not.toBe(serialiseGrid(c))
  })
})
