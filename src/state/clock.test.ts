import { describe, expect, it } from 'vitest'
import { MAX_TICK_GAP_MS, playDelta, readClock, startClock, stopClock, type Clock } from './clock.ts'

describe('game clock', () => {
  it('adds real time between ticks', () => {
    let c: Clock = startClock({ elapsed: 0, last: null }, 1000)
    c = readClock(c, 2000)
    c = readClock(c, 3000)
    expect(c.elapsed).toBe(2000)
  })

  it('does not move while paused, and resumes exactly where it stopped', () => {
    let c: Clock = startClock({ elapsed: 0, last: null }, 0)
    c = readClock(c, 1000)
    c = stopClock(c, 1500)
    expect(c.elapsed).toBe(1500)
    c = readClock(c, 60_000) // paused: ignored
    expect(c.elapsed).toBe(1500)
    c = startClock(c, 100_000)
    c = readClock(c, 101_000)
    expect(c.elapsed).toBe(2500)
  })

  it('sleep or a frozen tab adds nothing', () => {
    expect(playDelta(0, MAX_TICK_GAP_MS)).toBe(MAX_TICK_GAP_MS)
    expect(playDelta(0, MAX_TICK_GAP_MS + 1)).toBe(0)
    expect(playDelta(5, 3)).toBe(0) // clock went backwards
    let c: Clock = startClock({ elapsed: 10_000, last: null }, 0)
    c = readClock(c, 3_600_000) // laptop slept an hour
    expect(c.elapsed).toBe(10_000)
    c = readClock(c, 3_601_000)
    expect(c.elapsed).toBe(11_000)
  })

  it('a reload starts from the stored elapsed time only', () => {
    const stored = JSON.parse(JSON.stringify({ elapsed: 42_000 })) as { elapsed: number }
    const c = readClock(startClock({ elapsed: stored.elapsed, last: null }, 999_999), 1_000_999)
    expect(c.elapsed).toBe(43_000)
  })
})
