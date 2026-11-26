// Zustand store around the pure game logic. Components read with narrow selectors.
import { create } from 'zustand'
import { stepFor } from './coach.ts'
import { useFx } from './fxStore.ts'
import * as G from './game.ts'
import type { BankPuzzle, GameState, HintLevel, Result } from './game.ts'

type GameStore = {
  game: GameState | null
  start: (p: BankPuzzle) => void
  quit: () => void
  select: (i: number) => void
  move: (dr: number, dc: number) => void
  input: (d: number, asNote?: boolean) => void
  erase: () => void
  toggleNoteMode: () => void
  undo: () => void
  redo: () => void
  hint: () => void
  tick: (ms: number) => void
}

export const useGame = create<GameStore>()((set, get) => {
  const update = (fn: (g: GameState) => GameState) => {
    const g = get().game
    if (g) set({ game: fn(g) })
  }
  const run = (fn: (g: GameState) => Result) => {
    const g = get().game
    if (!g) return
    const r = fn(g)
    if (r.game !== g) set({ game: r.game })
    useFx.getState().emit(r.events)
  }
  return {
    game: null,
    start: (p) => set({ game: G.newGame(p) }),
    quit: () => set({ game: null }),
    select: (i) => update((g) => G.select(g, i)),
    move: (dr, dc) => update((g) => G.moveSelection(g, dr, dc)),
    input: (d, asNote) => run((g) => G.input(g, d, asNote)),
    erase: () => run(G.erase),
    toggleNoteMode: () => update((g) => G.setNoteMode(g, !g.noteMode)),
    undo: () => update(G.undo),
    redo: () => update(G.redo),
    hint: () =>
      run((g) => {
        if (g.status !== 'playing') return { game: g, events: [] }
        if (g.hintLevel < 4) return { game: G.setHintLevel(g, (g.hintLevel + 1) as HintLevel), events: [] }
        return G.applyStep(g, stepFor(g))
      }),
    tick: (ms) => update((g) => G.tick(g, ms)),
  }
})
