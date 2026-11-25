import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION, XY_EXPECTED, XY_STATE } from './fixtures.ts'
import { UNITS, hasDigit, serialiseGrid } from './grid.ts'
import { nextStep, solveByLogic } from './nextStep.ts'
import { cellAt, cellName } from './notation.ts'
import { applyStep, createState } from './state.ts'
import { xyWing } from './techniques/xyWing.ts'
import type { EngineState, Step } from './types.ts'

/** Every placement matches the solution; no elimination removes the true digit. */
function assertSound(state: EngineState, steps: Step[]) {
  const sol = state.solution!
  for (const st of steps) {
    for (const p of st.placements) expect(p.digit, `${st.technique} ${cellName(p.cell)}`).toBe(sol[p.cell])
    for (const e of st.eliminations)
      expect(e.digit, `${st.technique} removes ${cellName(e.cell)}`).not.toBe(sol[e.cell])
  }
}

describe('nextStep', () => {
  it('START solves by the ladder alone to START_SOLUTION', () => {
    const s = createState(START)
    const run = solveByLogic(s)
    expect(run.solved).toBe(true)
    expect(serialiseGrid(run.state.grid)).toBe(START_SOLUTION)
    assertSound(s, run.steps)
  })

  it('XY_STATE: the XY-wing leaves r1c8 as the only 8 in row 1', () => {
    const s = createState(XY_STATE)
    const step = xyWing(s)!
    const after = applyStep(s, step)
    const eights = UNITS[0].filter((i) => after.grid[i] === 0 && hasDigit(after.cands[i], 8))
    const { r, c, digit } = XY_EXPECTED.thenPlace
    expect(eights).toEqual([cellAt(r, c)])
    expect(digit).toBe(8)
  })

  it('XY_STATE solves soundly by logic', () => {
    const s = createState(XY_STATE)
    const run = solveByLogic(s)
    expect(run.solved).toBe(true)
    assertSound(s, run.steps)
  })

  it('returns none on a solved grid', () => {
    expect(nextStep(createState(START_SOLUTION)).technique).toBe('none')
  })

  it('is fast (< 5 ms per call on average)', () => {
    const s = createState(START)
    const t0 = performance.now()
    for (let k = 0; k < 50; k++) nextStep(s)
    expect((performance.now() - t0) / 50).toBeLessThan(5)
  })
})
