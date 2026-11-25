import { describe, expect, it } from 'vitest'
import { grade } from './grade.ts'
import { generate } from './generate.ts'
import { isValidGrid, parseGrid, serialiseGrid } from './grid.ts'
import { nextStep, solveByLogic } from './nextStep.ts'
import { createState } from './state.ts'
import { mulberry32 } from './rng.ts'
import { countSolutions } from './solver.ts'
import type { Level } from './types.ts'

const symmetric = (p: string) => [...p].every((ch, i) => (ch === '.') === (p[80 - i] === '.'))

describe('generate', () => {
  it('makes an Expert puzzle in under 2 s on average', () => {
    // Single seeds vary (an unlucky one needs several attempts), so budget the mean.
    const t0 = performance.now()
    for (let k = 0; k < 5; k++) expect(generate(mulberry32(77 + k), 'expert')?.level).toBe('expert')
    expect((performance.now() - t0) / 5).toBeLessThan(2000)
  }, 30_000)

  it('is deterministic for a seed', () => {
    const a = generate(mulberry32(42), 'easy')
    const b = generate(mulberry32(42), 'easy')
    expect(a).not.toBeNull()
    expect(a).toEqual(b)
  })

  it('makes 20 seeded puzzles: unique, symmetric, graded into the requested level', () => {
    const levels: Level[] = ['easy', 'medium', 'hard', 'expert']
    const seen = new Set<string>()
    for (const level of levels) {
      for (let k = 0; k < 5; k++) {
        const p = generate(mulberry32(1000 * (levels.indexOf(level) + 1) + k), level)
        expect(p, `${level} #${k}`).not.toBeNull()
        if (!p) continue
        expect(countSolutions(parseGrid(p.puzzle))).toBe(1)
        expect(isValidGrid(parseGrid(p.solution))).toBe(true)
        expect(symmetric(p.puzzle)).toBe(true)
        expect(grade(p.puzzle).level).toBe(level)
        expect(p.level).toBe(level)
        // Logic alone reaches the true solution: no unsound step anywhere on the path.
        const s = createState(p.puzzle)
        expect(serialiseGrid(solveByLogic(s).state.grid)).toBe(p.solution)
        const t0 = performance.now()
        nextStep(s)
        expect(performance.now() - t0).toBeLessThan(5)
        seen.add(p.puzzle)
      }
    }
    expect(seen.size).toBe(20)
  }, 180_000)
})
