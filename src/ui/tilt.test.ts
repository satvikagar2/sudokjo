import { describe, expect, it } from 'vitest'
import { completeWaveDelays, planFx, unitWaveDelays } from '../state/fx.ts'
import { TILT, topToBottomScale } from './tilt.ts'

describe('tilt rule', () => {
  it('top-row digits stay ≥ 92% of bottom-row size at rest on the largest board', () => {
    expect(topToBottomScale(TILT.perspective, TILT.maxBoard, TILT.rest)).toBeGreaterThanOrEqual(0.92)
  })
  it('engaged tilt is nearly flat', () => {
    expect(topToBottomScale(TILT.perspective, TILT.maxBoard, TILT.engaged)).toBeGreaterThan(0.97)
  })
  it('the formula is sane', () => {
    expect(topToBottomScale(1600, 600, 0)).toBe(1)
    expect(topToBottomScale(1600, 600, 30)).toBeLessThan(topToBottomScale(1600, 600, 10))
  })
})

describe('fx planning', () => {
  it('unit wave staggers outward from the placed cell', () => {
    const d = unitWaveDelays([{ unit: 0, origin: 4 }]) // row 1, from r1c5
    expect(d[4]).toBe(0)
    expect(d[3]).toBe(d[5])
    expect(d[0]).toBeGreaterThan(d[3])
    expect(d[9]).toBe(-1)
  })
  it('complete wave covers every cell, origin first', () => {
    const d = completeWaveDelays(40)
    expect(d[40]).toBe(0)
    expect(Math.min(...d)).toBe(0)
    expect(d[0]).toBe(d[80])
  })
  it('plans press, shake, and prefers the completion wave', () => {
    const p = planFx([
      { kind: 'press', cell: 3 },
      { kind: 'conflict', cell: 3 },
      { kind: 'unit', unit: 0, origin: 3 },
      { kind: 'complete', origin: 3 },
    ])
    expect(p.press).toEqual([3])
    expect(p.shake).toEqual([3])
    expect(p.complete).toBe(true)
    expect(p.wave?.kind).toBe('complete')
  })
})
