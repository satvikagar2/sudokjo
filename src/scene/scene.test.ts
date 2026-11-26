import { describe, expect, it } from 'vitest'
import { MOTES, makeMotes, motePosition } from './motes.ts'
import { startTicker, type TickerEnv } from './ticker.ts'

describe('motes', () => {
  it('stay within the 400 budget, deterministic per seed', () => {
    expect(makeMotes(1000).base.length / 3).toBe(400)
    const a = makeMotes()
    expect(a.base.length / 3).toBe(MOTES.count)
    expect(makeMotes().base).toEqual(a.base)
  })
  it('drift stays inside the box (y wraps), over minutes', () => {
    const d = makeMotes()
    const [bx, by, bz] = MOTES.box
    for (const t of [0, 1, 60, 600, 3600])
      for (let k = 0; k < MOTES.count; k += 7) {
        const [x, y, z] = motePosition(d, k, t)
        expect(Math.abs(x)).toBeLessThanOrEqual(bx + MOTES.sway)
        expect(Math.abs(y)).toBeLessThanOrEqual(by)
        expect(Math.abs(z)).toBeLessThanOrEqual(bz + MOTES.sway)
      }
  })
})

/** Fake clock + visibility for the ticker. */
function fakeEnv() {
  let frames = new Map<number, (now: number) => void>()
  let next = 1
  let hidden = false
  const listeners = new Set<() => void>()
  const env: TickerEnv = {
    raf: (cb) => (frames.set(next, cb), next++),
    caf: (id) => void frames.delete(id),
    hidden: () => hidden,
    onVisibility: (cb) => (listeners.add(cb), () => listeners.delete(cb)),
  }
  return {
    env,
    /** run `n` display frames at 60 Hz starting at `t0` ms */
    run(n: number, t0: number) {
      for (let k = 0; k < n; k++) {
        const due = frames
        frames = new Map()
        for (const cb of due.values()) cb(t0 + k * (1000 / 60))
      }
    },
    setHidden(h: boolean) {
      hidden = h
      for (const l of listeners) l()
    },
    pending: () => frames.size,
  }
}

describe('ticker', () => {
  it('ticks at the asked rate on a 60 Hz display', () => {
    const f = fakeEnv()
    let ticks = 0
    startTicker(() => ticks++, 30, f.env)
    f.run(60, 0) // one second
    expect(ticks).toBe(30)
  })
  it('stops while hidden and resumes when visible', () => {
    const f = fakeEnv()
    let ticks = 0
    const stop = startTicker(() => ticks++, 30, f.env)
    f.run(10, 0)
    f.setHidden(true)
    const before = ticks
    expect(f.pending()).toBe(0) // no frames requested at all
    f.run(60, 1000)
    expect(ticks).toBe(before)
    f.setHidden(false)
    f.run(60, 5000)
    expect(ticks).toBeGreaterThan(before)
    stop()
    expect(f.pending()).toBe(0)
  })
})
