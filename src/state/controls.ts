// Game controls beyond single moves: hints, reset, solve (reveal), auto notes, progress readouts.
import { colOf, rowOf } from '../engine/grid.ts'
import { basicNotes } from './autoNotes.ts'
import {
  digitAt,
  isGiven,
  withHistory,
  unchanged,
  type GameState,
  type HintLevel,
  type Result,
} from './game.ts'

/** One level deeper on the hint ladder; starting a new ladder counts as one hint used. */
export function deepenHint(g: GameState): GameState {
  if (g.status !== 'playing' || g.hintLevel >= 4) return g
  return { ...g, hintLevel: (g.hintLevel + 1) as HintLevel, hintsUsed: g.hintsUsed + (g.hintLevel === 0 ? 1 : 0) }
}

/** Start over: givens stay; entries, notes, coach marks, timer, tallies and history are cleared. */
export function reset(g: GameState): GameState {
  const zeros = Array<number>(81).fill(0)
  const base: GameState = {
    ...g,
    entries: zeros,
    notes: zeros,
    coachElims: zeros,
    autoMask: zeros,
    conflicts: [],
    selected: -1,
    hintLevel: 0,
    elapsed: 0,
    status: 'playing',
    hintsUsed: 0,
    mistakes: 0,
    revealed: false,
    past: [],
    future: [],
  }
  if (!g.autoNotes) return base
  const basic = basicNotes(base)
  return { ...base, notes: basic, autoMask: basic }
}

/**
 * Solve: fill every remaining (or wrong) cell from the solution, rippling outward from the selected
 * cell (or the centre). Ends the game as revealed: no best time, streak or seals.
 */
export function reveal(g: GameState): Result {
  if (g.status !== 'playing') return unchanged(g)
  const origin = g.selected >= 0 ? g.selected : 40
  const todo: number[] = []
  for (let i = 0; i < 81; i++)
    if (!isGiven(g, i) && g.entries[i] !== Number(g.solution[i])) todo.push(i)
  const dist = (i: number) => Math.hypot(rowOf(i) - rowOf(origin), colOf(i) - colOf(origin))
  todo.sort((a, b) => dist(a) - dist(b) || a - b)
  const entries = g.entries.map((_, i) => (isGiven(g, i) ? 0 : Number(g.solution[i])))
  return {
    game: {
      ...g,
      entries,
      notes: Array<number>(81).fill(0),
      autoMask: Array<number>(81).fill(0),
      conflicts: [],
      hintLevel: 0,
      status: 'won',
      revealed: true,
    },
    events: [{ kind: 'reveal', cells: todo }],
  }
}

/**
 * Auto notes on: every empty cell gets its basic candidates (digits not yet in its row, column or
 * box — never the coach's advanced eliminations); kept up to date on place/erase. Off: notes stay.
 */
export function setAutoNotes(g: GameState, on: boolean): GameState {
  if (on === g.autoNotes) return g
  const next = withHistory(g)
  if (!on) {
    // off: the marks auto notes added go; the ones the player typed stay
    return {
      ...next,
      autoNotes: false,
      notes: g.notes.map((n, i) => n & ~g.autoMask[i]),
      autoMask: Array<number>(81).fill(0),
    }
  }
  const basic = basicNotes(g)
  return {
    ...next,
    autoNotes: true,
    autoNotesUsed: true,
    notes: g.notes.map((n, i) => n | basic[i]),
    autoMask: basic.map((b, i) => b & ~g.notes[i]),
  }
}

/** Share of the puzzle's empty cells the player has filled, 0–1. */
export function filledFraction(g: Pick<GameState, 'givens' | 'entries'>): number {
  let open = 0
  let filled = 0
  for (let i = 0; i < 81; i++) {
    if (g.givens[i] !== '.') continue
    open++
    if (g.entries[i]) filled++
  }
  return open ? filled / open : 1
}

/** How many of each digit are still to place (index 1–9). */
export function remaining(g: GameState): number[] {
  const left = Array<number>(10).fill(9)
  left[0] = 0
  for (let i = 0; i < 81; i++) {
    const d = digitAt(g, i)
    if (d) left[d]--
  }
  return left
}
