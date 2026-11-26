import { describe, expect, it } from 'vitest'
import bank from '../../public/puzzles.json'
import { grade } from './grade.ts'
import { parseGrid, serialiseGrid } from './grid.ts'
import { solveByLogic } from './nextStep.ts'
import { countSolutions } from './solver.ts'
import { createState } from './state.ts'
import { LEVELS } from './techniques/index.ts'

describe('puzzle bank', () => {
  it('has at least 40 puzzles per level with unique ids', () => {
    for (const level of LEVELS) expect(bank.filter((p) => p.level === level).length).toBeGreaterThanOrEqual(40)
    expect(new Set(bank.map((p) => p.id)).size).toBe(bank.length)
    expect(new Set(bank.map((p) => p.puzzle)).size).toBe(bank.length)
  })

  it('every puzzle is unique, solves by logic to its solution, and is graded at its level', () => {
    for (const p of bank) {
      const g = parseGrid(p.puzzle)
      expect(countSolutions(g), p.id).toBe(1)
      expect(serialiseGrid(solveByLogic(createState(g, null)).state.grid), p.id).toBe(p.solution)
      expect(grade(g).level, p.id).toBe(p.level)
    }
  }, 30_000)
})
