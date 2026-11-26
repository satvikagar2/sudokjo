// Player stats: pure reducer + versioned migration. Local only (stored by statsStore.ts).
import { TECHNIQUE_NAME } from '../engine/techniques/index.ts'
import type { Level, TechniqueId } from '../engine/types.ts'

export const STATS_VERSION = 1
const LEVEL_KEYS: readonly Level[] = ['easy', 'medium', 'hard', 'expert']

export type LevelStats = {
  started: number
  finished: number // solved by the player (revealed games never count here)
  revealed: number
  totalMs: number // over finished games
  bestMs: number | null
  hints: number // over finished games
  mistakes: number // over finished games
  autoNotes: number // finished games that used auto notes
}

/** A technique counts once per coached step and once per use in each puzzle the player solves. */
export type TechniqueStats = { first: number; uses: number }

export type Stats = {
  version: typeof STATS_VERSION
  levels: Record<Level, LevelStats>
  streak: { current: number; best: number; lastDay: string | null }
  techniques: Partial<Record<TechniqueId, TechniqueStats>>
}

export type GameTally = { hints: number; mistakes: number; autoNotes: boolean }

export type StatEvent =
  | { type: 'started'; level: Level }
  | ({ type: 'finished'; level: Level; ms: number; day: string; at: number } & GameTally & {
        techniques: Partial<Record<TechniqueId, number>>
      })
  | { type: 'revealed'; level: Level }
  | { type: 'technique'; id: TechniqueId; at: number }

const emptyLevel = (): LevelStats => ({
  started: 0,
  finished: 0,
  revealed: 0,
  totalMs: 0,
  bestMs: null,
  hints: 0,
  mistakes: 0,
  autoNotes: 0,
})

export const emptyStats = (): Stats => ({
  version: STATS_VERSION,
  levels: { easy: emptyLevel(), medium: emptyLevel(), hard: emptyLevel(), expert: emptyLevel() },
  streak: { current: 0, best: 0, lastDay: null },
  techniques: {},
})

/** Local calendar day "YYYY-MM-DD". */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Whole days from a to b (both "YYYY-MM-DD"), calendar-based so DST can't skew it. */
export function daysBetween(a: string, b: string): number {
  const t = (s: string) => Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)))
  return Math.round((t(b) - t(a)) / 86_400_000)
}

function bumpTechnique(s: Stats, id: TechniqueId, n: number, at: number): Stats['techniques'] {
  if (id === 'none' || n <= 0) return s.techniques
  const prev = s.techniques[id]
  return { ...s.techniques, [id]: { first: prev?.first ?? at, uses: (prev?.uses ?? 0) + n } }
}

export function reduceStats(s: Stats, e: StatEvent): Stats {
  switch (e.type) {
    case 'started': {
      const l = s.levels[e.level]
      return { ...s, levels: { ...s.levels, [e.level]: { ...l, started: l.started + 1 } } }
    }
    case 'revealed': {
      const l = s.levels[e.level]
      return { ...s, levels: { ...s.levels, [e.level]: { ...l, revealed: l.revealed + 1 } } }
    }
    case 'technique':
      return { ...s, techniques: bumpTechnique(s, e.id, 1, e.at) }
    case 'finished': {
      const l = s.levels[e.level]
      const level: LevelStats = {
        ...l,
        finished: l.finished + 1,
        totalMs: l.totalMs + e.ms,
        bestMs: l.bestMs === null ? e.ms : Math.min(l.bestMs, e.ms),
        hints: l.hints + e.hints,
        mistakes: l.mistakes + e.mistakes,
        autoNotes: l.autoNotes + (e.autoNotes ? 1 : 0),
      }
      const { lastDay } = s.streak
      const gap = lastDay ? daysBetween(lastDay, e.day) : Infinity
      const current = gap === 0 ? s.streak.current : gap === 1 ? s.streak.current + 1 : 1
      let techniques = s.techniques
      for (const [id, n] of Object.entries(e.techniques) as [TechniqueId, number][])
        techniques = bumpTechnique({ ...s, techniques }, id, n, e.at)
      return {
        ...s,
        levels: { ...s.levels, [e.level]: level },
        streak: { current, best: Math.max(s.streak.best, current), lastDay: gap < 0 ? lastDay : e.day },
        techniques,
      }
    }
  }
}

/** The streak as of `today`: it lapses once a whole day passes without a finished puzzle. */
export function currentStreak(s: Stats, today: string): number {
  const { lastDay, current } = s.streak
  if (!lastDay) return 0
  return daysBetween(lastDay, today) <= 1 ? current : 0
}

export const averageMs = (l: LevelStats): number | null => (l.finished ? l.totalMs / l.finished : null)

const num = (x: unknown, d = 0): number => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : d)

/**
 * Bring any stored or imported value up to the current version. Unknown shapes → empty stats;
 * missing fields get defaults; bad numbers are zeroed. Version 0 = the unversioned draft shape.
 */
export function migrateStats(raw: unknown): Stats {
  const out = emptyStats()
  if (!raw || typeof raw !== 'object') return out
  const r = raw as Record<string, unknown>
  const v = num(r.version)
  if (v > STATS_VERSION) return out // from a newer app: don't guess
  const levels = (r.levels ?? {}) as Record<string, Record<string, unknown> | undefined>
  for (const k of LEVEL_KEYS) {
    const l = levels[k]
    if (!l) continue
    out.levels[k] = {
      started: num(l.started),
      finished: num(l.finished),
      revealed: num(l.revealed),
      totalMs: num(l.totalMs),
      bestMs: typeof l.bestMs === 'number' && l.bestMs > 0 ? l.bestMs : null,
      hints: num(l.hints),
      mistakes: num(l.mistakes),
      autoNotes: num(l.autoNotes),
    }
  }
  const st = (r.streak ?? {}) as Record<string, unknown>
  const lastDay = typeof st.lastDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(st.lastDay) ? st.lastDay : null
  out.streak = { current: num(st.current), best: Math.max(num(st.best), num(st.current)), lastDay }
  const tq = (r.techniques ?? {}) as Record<string, Record<string, unknown> | undefined>
  for (const [id, t] of Object.entries(tq)) {
    if (!t || id === 'none' || !(id in TECHNIQUE_NAME)) continue
    out.techniques[id as TechniqueId] = { first: num(t.first, Date.now()), uses: num(t.uses) }
  }
  return out
}
