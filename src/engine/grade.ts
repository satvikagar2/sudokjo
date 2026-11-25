// Difficulty = hardest technique the ladder needs; score = sum of step weights.
import { parseGrid, candidatesFromGrid } from './grid.ts'
import { solveByLogic } from './nextStep.ts'
import { LADDER, LEVELS, TECHNIQUE_LEVEL, stepWeight } from './techniques/index.ts'
import type { Grid, Level, TechniqueId } from './types.ts'

export type Grade = {
  solved: boolean
  /** 'beyond' when the ladder gets stuck: excluded from the bank. */
  level: Level | 'beyond'
  hardest: TechniqueId
  score: number
  steps: number
  usage: Partial<Record<TechniqueId, number>>
}

/** Position on the ladder (ties in weight are broken by ladder order). */
export const techniqueRank = (id: TechniqueId): number => LADDER.findIndex((r) => r.id === id)

export const levelIndex = (l: Level): number => LEVELS.indexOf(l)

export function grade(puzzle: string | Grid): Grade {
  const grid = typeof puzzle === 'string' ? parseGrid(puzzle) : Uint8Array.from(puzzle)
  const run = solveByLogic({ grid, cands: candidatesFromGrid(grid), solution: null })
  let hardest: TechniqueId = 'none'
  let score = 0
  const usage: Partial<Record<TechniqueId, number>> = {}
  for (const step of run.steps) {
    score += stepWeight(step)
    usage[step.technique] = (usage[step.technique] ?? 0) + 1
    if (hardest === 'none' || techniqueRank(step.technique) > techniqueRank(hardest))
      hardest = step.technique
  }
  const level: Level | 'beyond' = !run.solved
    ? 'beyond'
    : hardest === 'none'
      ? 'easy'
      : TECHNIQUE_LEVEL[hardest]
  return {
    solved: run.solved,
    level,
    hardest,
    score: Math.round(score * 10) / 10,
    steps: run.steps.length,
    usage,
  }
}
