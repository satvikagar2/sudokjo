import { describe, expect, it } from 'vitest'
import { WORM_STAGGER_MS, planFx, unitPath, unitWaveDelays } from './fx.ts'

describe('worm path', () => {
  it('rows run straight, boxes snake', () => {
    expect(unitPath(0)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
    expect(unitPath(18)).toEqual([0, 1, 2, 11, 10, 9, 18, 19, 20])
  })

  it('starts at the filled cell and travels outward both ways', () => {
    const d = unitWaveDelays([{ unit: 0, origin: 4 }])
    expect(d[4]).toBe(0)
    expect(d[3]).toBe(WORM_STAGGER_MS)
    expect(d[5]).toBe(WORM_STAGGER_MS)
    expect(d[0]).toBe(4 * WORM_STAGGER_MS)
    expect(d[9]).toBe(-1)
  })

  it('follows the snake through a box', () => {
    const d = unitWaveDelays([{ unit: 18, origin: 2 }])
    expect(d[2]).toBe(0)
    expect(d[11]).toBe(WORM_STAGGER_MS) // next along the snake, directly below
    expect(d[20]).toBe(6 * WORM_STAGGER_MS)
  })

  it('runs several units together and stays under ~700 ms', () => {
    const plan = planFx([
      { kind: 'unit', unit: 0, origin: 0 },
      { kind: 'unit', unit: 9, origin: 0 },
    ])
    expect(plan.wave?.kind).toBe('unit')
    const d = plan.wave!.delays
    expect(d[8]).toBe(8 * WORM_STAGGER_MS)
    expect(d[72]).toBe(8 * WORM_STAGGER_MS)
    expect(Math.max(...d)).toBeLessThanOrEqual(400) // + ~300 ms rise/settle
  })
})
