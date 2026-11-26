// Zustand store around the pure game logic. Components read with narrow selectors.
// One active game plus one saved in-progress game per other level; all persisted without
// undo history (which stays in memory). Stats are recorded here as side effects.
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { grade } from '../engine/grade.ts'
import type { Level } from '../engine/types.ts'
import { stepFor } from './coach.ts'
import { FINISH_STEP_MS, finishPlan } from './finish.ts'
import { useFx } from './fxStore.ts'
import * as C from './controls.ts'
import * as G from './game.ts'
import type { BankPuzzle, GameState, Result } from './game.ts'
import { useProgress } from './progressStore.ts'
import { readClock, stopClock } from './clock.ts'
import { safeStorage } from './safeStorage.ts'
import { persistedGame, stash, validGame, validSaved, without, type Saved } from './saves.ts'
import { dayKey } from './stats.ts'
import { useStats } from './statsStore.ts'

type GameStore = {
  game: GameState | null
  /** In-progress games other than the active one, one per level. */
  saved: Saved
  /** Digit focused from the pad while no cell is selected (0 = none). Transient. */
  padDigit: number
  /** Clock stopped and board covered. Transient; nothing on the board can change while paused. */
  paused: boolean
  /** Last monotonic clock reading (performance.now); null while paused. Never persisted. */
  clockLast: number | null
  setPaused: (paused: boolean, now?: number) => void
  /** Finish is filling the last cells one by one; other input waits. Transient. */
  finishing: boolean
  finish: () => void
  clockTick: (now?: number) => void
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
  /** One rung deeper on the hint ladder; at level 4 applies the step. */
  hint: () => void
  /** Jump down the ladder to `level` (never back up). */
  hintTo: (level: G.HintLevel) => void
  reset: () => void
  reveal: () => void
  setAutoNotes: (on: boolean) => void
  tick: (ms: number) => void
}

/** Stats + solved-times side effects of a game that just ended. */
function recordWin(g: GameState): void {
  if (g.revealed) {
    useStats.getState().record({ type: 'revealed', level: g.level })
    return
  }
  useProgress.getState().markSolved(g.id, g.elapsed)
  const now = new Date()
  // grade() runs a full logical solve: keep it out of the winning move's frame so the solve
  // animation starts immediately.
  later(() => useStats.getState().record({
    type: 'finished',
    level: g.level,
    ms: g.elapsed,
    day: dayKey(now),
    at: now.getTime(),
    hints: g.hintsUsed,
    mistakes: g.mistakes,
    autoNotes: g.autoNotesUsed,
    techniques: grade(g.givens).usage,
  }))
}

const nextFrame = (fn: () => void) =>
  // two rAFs: a callback queued during an input task still runs in that same frame
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => requestAnimationFrame(() => fn())) : fn()

const later = (fn: () => void) =>
  typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 0)

export const useGame = create<GameStore>()(
  persist(
    (set, get) => {
      const blocked = () => get().paused || get().finishing
      const update = (fn: (g: GameState) => GameState) => {
        const g = get().game
        if (g && !blocked()) set({ game: fn(g) })
      }
      const run = (fn: (g: GameState) => Result, force = false) => {
        const g = get().game
        if (!g || (!force && blocked())) return
        const r = fn(g)
        if (r.game !== g) set({ game: r.game })
        const justWon = r.game.status === 'won' && g.status !== 'won'
        if (justWon) recordWin(r.game)
        // The winning move's frame already re-renders the board (won state); the solve wave
        // starts on the next frame so the two costs never share one.
        if (justWon) nextFrame(() => useFx.getState().emit(r.events))
        else useFx.getState().emit(r.events)
      }
      return {
        game: null,
        saved: {},
        padDigit: 0,
        paused: false,
        clockLast: null,
        finishing: false,
        finish: () => {
          const g = get().game
          const plan = g && !blocked() ? finishPlan(g) : null
          if (!plan) return
          set({ finishing: true, padDigit: 0 })
          plan.forEach((p, k) =>
            setTimeout(() => {
              const cur = get().game
              if (cur?.status === 'playing' && cur.id === g!.id)
                run((x) => G.input({ ...x, selected: p.cell, noteMode: false }, p.digit), true)
              if (k === plan.length - 1) set({ finishing: false })
            }, k * FINISH_STEP_MS),
          )
        },
        setPaused: (paused, now = performance.now()) => {
          const { game, clockLast } = get()
          if (paused === get().paused) return
          if (!paused) return set({ paused, clockLast: now })
          const c = stopClock({ elapsed: game?.elapsed ?? 0, last: clockLast }, now)
          set({ paused, clockLast: null, game: game && game.status === 'playing' ? { ...game, elapsed: c.elapsed } : game })
        },
        clockTick: (now = performance.now()) => {
          const { game, paused, clockLast } = get()
          if (!game || paused || game.status !== 'playing') return
          const c = readClock({ elapsed: game.elapsed, last: clockLast ?? now }, now)
          set({ clockLast: now, game: c.elapsed === game.elapsed ? game : { ...game, elapsed: c.elapsed } })
        },
        start: (p) => {
          const { game, saved } = get()
          set({
            game: G.newGame(p),
            saved: without(stash(saved, game), p.level),
            padDigit: 0,
            paused: false,
            finishing: false,
            clockLast: null,
          })
          useStats.getState().record({ type: 'started', level: p.level })
        },
        resume: (level) => {
          const { game, saved } = get()
          const target = saved[level]
          if (!target || game?.level === level) return
          set({ game: target, saved: without(stash(saved, game), level), padDigit: 0, clockLast: null })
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
        hint: () => {
          const g = get().game
          if (!g || g.status !== 'playing') return
          if (g.hintLevel < 4) get().hintTo((g.hintLevel + 1) as G.HintLevel)
          else run((x) => G.applyStep(x, stepFor(x)))
        },
        hintTo: (level) => {
          const g = get().game
          if (!g || blocked() || g.status !== 'playing' || g.hintLevel >= level) return
          let next = g
          while (next.hintLevel < level) next = C.deepenHint(next)
          set({ game: next })
          // the ladder names the technique at level 2: that counts as one coached use (seals)
          if (g.hintLevel < 2 && level >= 2) {
            const step = stepFor(g)
            if (step.technique !== 'none')
              useStats.getState().record({ type: 'technique', id: step.technique, at: Date.now() })
          }
        },
        reset: () => {
          update(C.reset)
          set({ clockLast: null })
        },
        reveal: () => run(C.reveal),
        setAutoNotes: (on) => update((g) => C.setAutoNotes(g, on)),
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
