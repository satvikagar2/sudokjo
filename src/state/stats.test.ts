import { describe, expect, it } from 'vitest'
import {
  STATS_VERSION,
  averageMs,
  currentStreak,
  emptyStats,
  migrateStats,
  reduceStats,
  type StatEvent,
  type Stats,
} from './stats.ts'

const finish = (day: string, ms = 60_000, extra: Partial<StatEvent> = {}): StatEvent =>
  ({
    type: 'finished',
    level: 'easy',
    ms,
    day,
    at: 1000,
    hints: 2,
    mistakes: 1,
    autoNotes: false,
    techniques: { hiddenSingle: 30, nakedSingle: 4 },
    ...extra,
  }) as StatEvent
const run = (events: StatEvent[], s: Stats = emptyStats()) => events.reduce(reduceStats, s)

describe('stats reducer', () => {
  it('counts started, finished, revealed per level', () => {
    const s = run([
      { type: 'started', level: 'easy' },
      { type: 'started', level: 'easy' },
      { type: 'started', level: 'hard' },
      finish('2026-11-20'),
      { type: 'revealed', level: 'hard' },
    ])
    expect(s.levels.easy).toMatchObject({ started: 2, finished: 1, revealed: 0, hints: 2, mistakes: 1 })
    expect(s.levels.hard).toMatchObject({ started: 1, finished: 0, revealed: 1 })
  })

  it('tracks best and average time over finished games only', () => {
    const s = run([finish('2026-11-20', 90_000), finish('2026-11-20', 30_000)])
    expect(s.levels.easy.bestMs).toBe(30_000)
    expect(averageMs(s.levels.easy)).toBe(60_000)
    expect(averageMs(emptyStats().levels.easy)).toBeNull()
  })

  it('counts auto-notes games', () => {
    const s = run([finish('2026-11-20', 1, { autoNotes: true } as Partial<StatEvent>), finish('2026-11-20')])
    expect(s.levels.easy.autoNotes).toBe(1)
  })

  it('daily streak: same day holds, next day grows, a gap restarts; best is kept', () => {
    let s = run([finish('2026-11-20'), finish('2026-11-20'), finish('2026-11-21'), finish('2026-11-22')])
    expect(s.streak).toEqual({ current: 3, best: 3, lastDay: '2026-11-22' })
    s = run([finish('2026-11-25')], s)
    expect(s.streak).toEqual({ current: 1, best: 3, lastDay: '2026-11-25' })
    expect(currentStreak(s, '2026-11-26')).toBe(1)
    expect(currentStreak(s, '2026-11-27')).toBe(0)
    expect(currentStreak(emptyStats(), '2026-11-27')).toBe(0)
  })

  it('streak crosses month and year ends', () => {
    const s = run([finish('2026-12-31'), finish('2027-01-01')])
    expect(s.streak.current).toBe(2)
  })

  it('techniques: first-used date sticks, uses add up', () => {
    let s = run([{ type: 'technique', id: 'xWing', at: 500 }])
    s = run([finish('2026-11-20'), { type: 'technique', id: 'xWing', at: 900 }], s)
    expect(s.techniques.xWing).toEqual({ first: 500, uses: 2 })
    expect(s.techniques.hiddenSingle).toEqual({ first: 1000, uses: 30 })
    expect(run([{ type: 'technique', id: 'none', at: 1 }]).techniques).toEqual({})
  })
})

describe('stats migration', () => {
  it('garbage → empty current-version stats', () => {
    expect(migrateStats(null)).toEqual(emptyStats())
    expect(migrateStats('x')).toEqual(emptyStats())
    expect(migrateStats({ version: 99 })).toEqual(emptyStats())
  })

  it('round-trips current stats', () => {
    const s = run([finish('2026-11-20'), { type: 'started', level: 'expert' }])
    expect(migrateStats(JSON.parse(JSON.stringify(s)))).toEqual(s)
  })

  it('upgrades an unversioned draft: fills defaults, drops bad values and unknown techniques', () => {
    const m = migrateStats({
      levels: { easy: { started: 3, finished: -2, bestMs: 0 } },
      streak: { current: 4, lastDay: 'yesterday' },
      techniques: { xyWing: { uses: 2, first: 7 }, bogus: { uses: 1 } },
    })
    expect(m.version).toBe(STATS_VERSION)
    expect(m.levels.easy).toMatchObject({ started: 3, finished: 0, bestMs: null, hints: 0 })
    expect(m.streak).toEqual({ current: 4, best: 4, lastDay: null })
    expect(m.techniques).toEqual({ xyWing: { uses: 2, first: 7 } })
  })
})
