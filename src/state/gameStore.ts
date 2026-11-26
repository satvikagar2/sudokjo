// Zustand store around the pure game logic. Components read with narrow selectors.
// One active game plus one saved in-progress game per other level; all persisted without
// undo history (which stays in memory). Stats are recorded here as side effects.
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { grade } from '../engine/grade.ts'
import type { Level } from '../engine/types.ts'
import { stepFor } from './coach.ts'
import { useFx } from './fxStore.ts'
import * as G from './game.ts'
import type { BankPuzzle, GameState, Result } from './game.ts'
import { useProgress } from './progressStore.ts'
import { safeStorage } from './safeStorage.ts'
import { dayKey } from './stats.ts'
import { useStats } from './statsStore.ts'

export type Saved = Partial<Record<Level, GameState>>

type GameStore = {
  game: GameState | null
  /** In-progress games other than the active one, one per level. */
  saved: Saved
  /** Digit focused from the pad while no cell is selected (0 = none). Transient. */
  padDigit: number
  start: (p: BankPuzzle) => void
  resume: (level: Level) => void
  quit: () => void
  select: (i: number) => void
  move: (dr: number, dc: number) => void
  input: (d: number, asNote?: boolean) => void
  /** Pad / digit key: enters into the selected cell, or focuses the digit when none is selected. */
  pad: (d: number, asNote?: boolean) => void
  erase: () => void
  toggleNoteMode: () => void
  undo: () => void
  redo: () => void
  hint: () => void
  tick: (ms: number) => void
}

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

function validSaved(x: unknown): Saved {
  const out: Saved = {}
  if (!x || typeof x !== 'object') return out
  for (const [k, v] of Object.entries(x)) {
    const g = validGame(v)
    if (g && g.level === k && g.status === 'playing') out[k as Level] = g
  }
  return out
}

/** Stats + solved-times side effects of a game that just ended. */
function recordWin(g: GameState): void {
  if (g.revealed) {
    useStats.getState().record({ type: 'revealed', level: g.level })
    return
  }
  useProgress.getState().markSolved(g.id, g.elapsed)
  const now = new Date()
  useStats.getState().record({
    type: 'finished',
    level: g.level,
    ms: g.elapsed,
    day: dayKey(now),
    at: now.getTime(),
    hints: g.hintsUsed,
    mistakes: g.mistakes,
    autoNotes: g.autoNotesUsed,
    techniques: grade(g.givens).usage,
  })
}

export const useGame = create<GameStore>()(
  persist(
    (set, get) => {
      const update = (fn: (g: GameState) => GameState) => {
        const g = get().game
        if (g) set({ game: fn(g) })
      }
      const run = (fn: (g: GameState) => Result) => {
        const g = get().game
        if (!g) return
        const r = fn(g)
        if (r.game !== g) set({ game: r.game })
        if (r.game.status === 'won' && g.status !== 'won') recordWin(r.game)
        useFx.getState().emit(r.events)
      }
      return {
        game: null,
        saved: {},
        padDigit: 0,
        start: (p) => {
          const { game, saved } = get()
          set({ game: G.newGame(p), saved: without(stash(saved, game), p.level), padDigit: 0 })
          useStats.getState().record({ type: 'started', level: p.level })
        },
        resume: (level) => {
          const { game, saved } = get()
          const target = saved[level]
          if (!target || game?.level === level) return
          set({ game: target, saved: without(stash(saved, game), level), padDigit: 0 })
        },
        quit: () => set((s) => ({ game: null, saved: stash(s.saved, s.game) })),
        select: (i) => {
          update((g) => G.select(g, i))
          if (get().padDigit) set({ padDigit: 0 })
        },
        move: (dr, dc) => update((g) => G.moveSelection(g, dr, dc)),
        input: (d, asNote) => run((g) => G.input(g, d, asNote)),
        pad: (d, asNote) => {
          const g = get().game
          if (!g) return
          if (g.selected >= 0) get().input(d, asNote)
          else set({ padDigit: get().padDigit === d ? 0 : d })
        },
        erase: () => run(G.erase),
        toggleNoteMode: () => update((g) => G.setNoteMode(g, !g.noteMode)),
        undo: () => update(G.undo),
        redo: () => update(G.redo),
        hint: () =>
          run((g) => {
            if (g.status !== 'playing') return { game: g, events: [] }
            if (g.hintLevel < 4) return { game: G.deepenHint(g), events: [] }
            return G.applyStep(g, stepFor(g))
          }),
        tick: (ms) => update((g) => G.tick(g, ms)),
      }
    },
    {
      name: 'sudokjo.game.v1',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ game: persistedGame(s.game), saved: s.saved }),
      merge: (persisted, current) => {
        const p = persisted as { game?: unknown; saved?: unknown } | undefined
        const game = validGame(p?.game)
        const saved = validSaved(p?.saved)
        return { ...current, game, saved: game ? without(saved, game.level) : saved }
      },
    },
  ),
)
