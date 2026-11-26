import { describe, expect, it } from 'vitest'
import { EXAMPLES, exampleState } from './examples.ts'
import { nextStep } from './nextStep.ts'
import { LADDER } from './techniques/index.ts'

describe('technique examples (scripts/gen-examples.ts)', () => {
  it('has one example per ladder technique', () => {
    expect(EXAMPLES.map((e) => e.id)).toEqual([...new Set(LADDER.map((r) => r.id))])
  })

  it.each(EXAMPLES.map((e) => [e.id, e] as const))('%s: the engine finds exactly the stored step', (_, ex) => {
    const step = nextStep(exampleState(ex))
    expect(step.technique).toBe(ex.id)
    expect(step.placements).toEqual(ex.step.placements)
    expect(step.eliminations).toEqual(ex.step.eliminations)
  })
})
