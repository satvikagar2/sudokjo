// Acceptance (Phase 3): replay START using only the coach (Hint ×4, then apply). At every point the
// coach's step and its four texts must match what the engine's own nextStep says on its own state.
import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from '../engine/fixtures.ts'
import { hintMarkup } from '../engine/hints/templates.ts'
import { nextStep } from '../engine/nextStep.ts'
import { applyStep, createState } from '../engine/state.ts'
import { askHint } from './coachActions.ts'
import { stepFor } from './coach.ts'
import { useGame } from './gameStore.ts'

describe('replay START with the coach', () => {
  it('every hint matches the engine, and the coach alone solves the puzzle', () => {
    useGame.getState().start({ id: 'replay', level: 'medium', puzzle: START, solution: START_SOLUTION, score: 0, hardest: '' })
    let engine = createState(START)
    let steps = 0
    while (useGame.getState().game!.status === 'playing') {
      const g = useGame.getState().game!
      const expected = nextStep(engine)
      expect(expected.technique).not.toBe('none')
      const coach = stepFor(g)
      expect(coach).toEqual(expected)
      for (let level = 1; level <= 4; level++) {
        askHint()
        expect(useGame.getState().game!.hintLevel).toBe(level)
      }
      expect(hintMarkup(stepFor(useGame.getState().game!))).toEqual(hintMarkup(expected))
      askHint() // apply
      engine = applyStep(engine, expected)
      const after = useGame.getState().game!
      for (const p of expected.placements) expect(after.entries[p.cell]).toBe(p.digit)
      for (const e of expected.eliminations) expect(after.coachElims[e.cell] & (1 << e.digit)).toBeTruthy()
      if (++steps > 300) throw new Error('replay did not finish')
    }
    expect(useGame.getState().game!.entries.map((d, i) => d || Number(START[i]))).toEqual([...START_SOLUTION].map(Number))
    expect(steps).toBeGreaterThan(10)
  })
})
