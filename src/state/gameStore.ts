// Zustand store around the pure game logic. Components read with narrow selectors.
// The current game is persisted (without undo history, which stays in memory).
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { stepFor } from './coach.ts'
import { useFx } from './fxStore.ts'
import * as G from './game.ts'
import type { BankPuzzle, GameState, HintLevel, Result } from './game.ts'
import { useProgress } from './progressStore.ts'
import { safeStorage } from './safeStorage.ts'

type GameStore = {
  game: GameState | null
  /** Digit focused from the pad while no cell is selected (0 = none). Transient. */
  padDigit: number
  start: (p: BankPuzzle) => void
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
  return ok ? { ...g, past: [], future: [], conflicts: g.conflicts ?? [], hintLevel: 0 } : null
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
        if (r.game.status === 'won' && g.status !== 'won')
          useProgress.getState().markSolved(r.game.id, r.game.elapsed)
        useFx.getState().emit(r.events)
      }
      return {
        game: null,
        padDigit: 0,
        start: (p) => set({ game: G.newGame(p), padDigit: 0 }),
        quit: () => set({ game: null }),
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
            if (g.hintLevel < 4)
              return { game: G.setHintLevel(g, (g.hintLevel + 1) as HintLevel), events: [] }
            return G.applyStep(g, stepFor(g))
          }),
        tick: (ms) => update((g) => G.tick(g, ms)),
      }
    },
    {
      name: 'sudokjo.game.v1',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ game: persistedGame(s.game) }),
      merge: (persisted, current) => ({
        ...current,
        game: validGame((persisted as { game?: unknown } | undefined)?.game),
      }),
    },
  ),
)
