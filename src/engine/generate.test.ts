import { describe, expect, it } from 'vitest'
import { generate } from './generate.ts'
import { mulberry32 } from './rng.ts'

// Fast checks only. The 20-puzzle and timing checks live in generate.slow.test.ts (npm run test:slow).
describe('generate', () => {
  it('is deterministic for a seed', () => {
    const a = generate(mulberry32(42), 'easy')
    const b = generate(mulberry32(42), 'easy')
    expect(a).not.toBeNull()
    expect(a).toEqual(b)
  })
})
