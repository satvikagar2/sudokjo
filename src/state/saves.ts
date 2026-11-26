// Save-file helpers: what a game looks like on disk, and the one-slot-per-level map.
import type { Level } from '../engine/types.ts'
import type { GameState } from './game.ts'

export type Saved = Partial<Record<Level, GameState>>

/** What goes to localStorage: the game without history (kept small; written on every move). */
export function persistedGame(game: GameState | null): GameState | null {
  return game ? { ...game, past: [], future: [] } : null
}

/** Accept a stored game only if it looks like one (old or corrupt saves are dropped). */
export function validGame(x: unknown): GameState | null {
  const g = x as GameState | null
  const ok =
    !!g &&
    typeof g.givens === 'string' &&
    g.givens.length === 81 &&
    typeof g.solution === 'string' &&
    g.solution.length === 81 &&
    Array.isArray(g.entries) &&
    g.entries.length === 81 &&
    Array.isArray(g.notes) &&
    g.notes.length === 81 &&
    Array.isArray(g.coachElims) &&
    g.coachElims.length === 81
  if (!ok) return null
  return {
    ...g,
    past: [],
    future: [],
    conflicts: g.conflicts ?? [],
    hintLevel: 0,
    elapsed: typeof g.elapsed === 'number' && g.elapsed >= 0 ? g.elapsed : 0,
    hintsUsed: g.hintsUsed ?? 0,
    mistakes: g.mistakes ?? 0,
    revealed: g.revealed ?? false,
    autoNotes: g.autoNotes ?? false,
    autoMask:
      Array.isArray(g.autoMask) && g.autoMask.length === 81
        ? g.autoMask.map((a, i) => a & g.notes[i])
        : Array<number>(81).fill(0),
    autoNotesUsed: g.autoNotesUsed ?? false,
  }
}

/** Put the active game (if still in progress) into its level's slot. */
export function stash(saved: Saved, game: GameState | null): Saved {
  if (!game || game.status !== 'playing') return saved
  return { ...saved, [game.level]: persistedGame(game)! }
}

export function without(saved: Saved, level: Level): Saved {
  const next = { ...saved }
  delete next[level]
  return next
}

export function validSaved(x: unknown): Saved {
  const out: Saved = {}
  if (!x || typeof x !== 'object') return out
  for (const [k, v] of Object.entries(x)) {
    const g = validGame(v)
    if (g && g.level === k && g.status === 'playing') out[k as Level] = g
  }
  return out
}
