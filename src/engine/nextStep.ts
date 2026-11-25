// The coach's core: the easiest logical step from a state. Never guesses, never asks the solver.
import { applyStep, isSolvedState } from './state.ts'
import { LADDER } from './techniques/index.ts'
import type { EngineState, Step } from './types.ts'

export const NO_STEP: Step = {
  technique: 'none',
  placements: [],
  eliminations: [],
  focus: [],
  digits: [],
  roles: [],
}

/** First technique on the ladder that places a digit or removes at least one candidate. */
export function nextStep(state: EngineState): Step {
  for (const rung of LADDER) {
    const step = rung.find(state)
    if (step && (step.placements.length > 0 || step.eliminations.length > 0)) return step
  }
  return NO_STEP
}

export type LogicRun = { state: EngineState; steps: Step[]; solved: boolean }

/** Apply nextStep until solved or stuck. */
export function solveByLogic(state: EngineState, maxSteps = 2000): LogicRun {
  let s = state
  const steps: Step[] = []
  while (!isSolvedState(s) && steps.length < maxSteps) {
    const step = nextStep(s)
    if (step.technique === 'none') break
    steps.push(step)
    s = applyStep(s, step)
  }
  return { state: s, steps, solved: isSolvedState(s) }
}
