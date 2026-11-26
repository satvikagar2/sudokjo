// Pure game logic: every action returns the next GameState plus events for animation.
// No React, no storage. Wrapped by gameStore.ts.
import { conflicts } from '../engine/check.ts'
import { CELL_UNITS, PEERS, UNITS, colOf, rowOf } from '../engine/grid.ts'
import type { Level, Step } from '../engine/types.ts'

export type BankPuzzle = {
  id: string
  level: Level
  puzzle: string
  solution: string
  score: number
  hardest: string
}

export type Snapshot = { entries: number[]; notes: number[]; coachElims: number[] }

export type HintLevel = 0 | 1 | 2 | 3 | 4

export type GameState = {
  id: string
  level: Level
  givens: string
  solution: string
  entries: number[] // user digits, 0 = none (givens live in `givens`)
  notes: number[] // user pencil marks, bitmask per cell
  coachElims: number[] // candidates the coach has eliminated (engine side), bitmask per cell
  conflicts: number[] // cells whose digit repeats in a unit (derived, kept for cheap reads)
  selected: number // -1 = none
  noteMode: boolean
  hintLevel: HintLevel
  elapsed: number // ms of play (never a start timestamp: reloads and sleep can't inflate it)
  status: 'playing' | 'won'
  hintsUsed: number // hints started (a ladder walk from level 1 counts once)
  mistakes: number // digits placed that disagree with the solution
  revealed: boolean // the player pressed Solve: no best time, streak or seals
  autoNotes: boolean // keep basic candidates pencilled in automatically
  autoNotesUsed: boolean
  past: Snapshot[]
  future: Snapshot[]
}

export type GameEvent =
  | { kind: 'press'; cell: number }
  | { kind: 'place'; cell: number; digit: number }
  | { kind: 'erase'; cell: number }
  | { kind: 'conflict'; cell: number }
  | { kind: 'unit'; unit: number; origin: number }
  | { kind: 'complete'; origin: number }
  | { kind: 'reveal'; cells: number[] }

export type Result = { game: GameState; events: GameEvent[] }

export const HISTORY_CAP = 300
const zeros = () => Array<number>(81).fill(0)

export function newGame(p: BankPuzzle): GameState {
  return {
    id: p.id,
    level: p.level,
    givens: p.puzzle,
    solution: p.solution,
    entries: zeros(),
    notes: zeros(),
    coachElims: zeros(),
    conflicts: [],
    selected: -1,
    noteMode: false,
    hintLevel: 0,
    elapsed: 0,
    status: 'playing',
    hintsUsed: 0,
    mistakes: 0,
    revealed: false,
    autoNotes: false,
    autoNotesUsed: false,
    past: [],
    future: [],
  }
}

type Givens = Pick<GameState, 'givens'>
export const isGiven = (g: Givens, i: number): boolean => g.givens[i] !== '.'
export const givenAt = (g: Givens, i: number): number => (isGiven(g, i) ? Number(g.givens[i]) : 0)
export const digitAt = (g: Pick<GameState, 'givens' | 'entries'>, i: number): number =>
  givenAt(g, i) || g.entries[i]

/** Givens + entries as an engine Grid. */
export function boardOf(g: GameState): Uint8Array {
  return Uint8Array.from({ length: 81 }, (_, i) => digitAt(g, i))
}

const snap = (g: GameState): Snapshot => ({
  entries: g.entries,
  notes: g.notes,
  coachElims: g.coachElims,
})

/** Record the current state before a change; clears redo. */
function withHistory(g: GameState): GameState {
  const past = [...g.past, snap(g)]
  if (past.length > HISTORY_CAP) past.shift()
  return { ...g, past, future: [], hintLevel: 0 }
}

const unchanged = (g: GameState): Result => ({ game: g, events: [] })

export function select(g: GameState, i: number): GameState {
  return i === g.selected ? g : { ...g, selected: i }
}

/** Arrow-key movement, wrapping at the edges. */
export function moveSelection(g: GameState, dr: number, dc: number): GameState {
  if (g.selected < 0) return { ...g, selected: 40 }
  const r = (rowOf(g.selected) + dr + 9) % 9
  const c = (colOf(g.selected) + dc + 9) % 9
  return { ...g, selected: r * 9 + c }
}

export const setNoteMode = (g: GameState, on: boolean): GameState => ({ ...g, noteMode: on })

/** Digit key: places a digit, or toggles a pencil mark in note mode (or when `asNote`). */
export function input(g: GameState, d: number, asNote?: boolean): Result {
  const i = g.selected
  if (g.status !== 'playing' || i < 0 || isGiven(g, i) || d < 1 || d > 9) return unchanged(g)
  return (asNote ?? g.noteMode) ? toggleNote(g, i, d) : place(g, i, d)
}

function toggleNote(g: GameState, i: number, d: number): Result {
  if (g.entries[i] !== 0) return unchanged(g)
  const next = withHistory(g)
  const notes = [...g.notes]
  notes[i] ^= 1 << d
  return { game: { ...next, notes }, events: [{ kind: 'press', cell: i }] }
}

function place(g: GameState, i: number, d: number): Result {
  if (g.entries[i] === d) return erase(g) // same digit again = take it back
  const next = withHistory(g)
  const entries = [...g.entries]
  const notes = [...g.notes]
  entries[i] = d
  notes[i] = 0
  for (const p of PEERS[i]) notes[p] &= ~(1 << d) // tidy the player's marks
  const mistakes = g.mistakes + (d === Number(g.solution[i]) ? 0 : 1)
  return settle({ ...next, entries, notes, mistakes }, [i], [
    { kind: 'press', cell: i },
    { kind: 'place', cell: i, digit: d },
  ])
}

/** Recompute conflicts and emit conflict / unit / complete events for newly placed cells. */
function settle(g: GameState, placed: number[], events: GameEvent[]): Result {
  const board = boardOf(g)
  const bad = conflicts(board)
  const badSet = new Set(bad)
  const out = [...events]
  const doneUnits = new Set<number>()
  for (const i of placed) {
    if (badSet.has(i)) out.push({ kind: 'conflict', cell: i })
    for (const u of CELL_UNITS[i]) {
      if (doneUnits.has(u)) continue
      if (UNITS[u].every((j) => board[j] !== 0 && !badSet.has(j))) {
        doneUnits.add(u)
        out.push({ kind: 'unit', unit: u, origin: i })
      }
    }
  }
  let status = g.status
  if (board.every((d, i) => d === Number(g.solution[i]))) {
    status = 'won'
    out.push({ kind: 'complete', origin: placed[placed.length - 1] })
  }
  return { game: { ...g, conflicts: bad, status }, events: out }
}

/** Erase the selected cell: its digit if any, otherwise its pencil marks. */
export function erase(g: GameState): Result {
  const i = g.selected
  if (g.status !== 'playing' || i < 0 || isGiven(g, i)) return unchanged(g)
  if (g.entries[i] === 0 && g.notes[i] === 0) return unchanged(g)
  const next = withHistory(g)
  const entries = [...g.entries]
  const notes = [...g.notes]
  if (entries[i] !== 0) entries[i] = 0
  else notes[i] = 0
  const conflictsNow = conflicts(boardOf({ ...next, entries }))
  return {
    game: { ...next, entries, notes, conflicts: conflictsNow },
    events: [{ kind: 'press', cell: i }, { kind: 'erase', cell: i }],
  }
}

/** Restore a snapshot and move the selection to the first cell that changed. */
function restore(g: GameState, s: Snapshot): GameState {
  const next = { ...g, ...s, hintLevel: 0 as HintLevel }
  const changed = s.entries.findIndex((d, i) => d !== g.entries[i] || s.notes[i] !== g.notes[i])
  return {
    ...next,
    selected: changed >= 0 ? changed : g.selected,
    conflicts: conflicts(boardOf(next)),
  }
}

export function undo(g: GameState): GameState {
  if (g.past.length === 0 || g.status !== 'playing') return g
  const past = g.past.slice(0, -1)
  return { ...restore(g, g.past[g.past.length - 1]), past, future: [snap(g), ...g.future] }
}

export function redo(g: GameState): GameState {
  if (g.future.length === 0 || g.status !== 'playing') return g
  const [first, ...future] = g.future
  return { ...restore(g, first), past: [...g.past, snap(g)], future }
}

/** Apply an engine step the player asked for (hint level 4). */
export function applyStep(g: GameState, step: Step): Result {
  if (g.status !== 'playing' || (step.placements.length === 0 && step.eliminations.length === 0))
    return unchanged(g)
  const next = withHistory(g)
  const entries = [...g.entries]
  const notes = [...g.notes]
  const coachElims = [...g.coachElims]
  const events: GameEvent[] = []
  for (const { cell, digit } of step.placements) {
    entries[cell] = digit
    notes[cell] = 0
    for (const p of PEERS[cell]) notes[p] &= ~(1 << digit)
    events.push({ kind: 'place', cell, digit })
  }
  for (const { cell, digit } of step.eliminations) {
    coachElims[cell] |= 1 << digit
    notes[cell] &= ~(1 << digit)
  }
  const g2 = { ...next, entries, notes, coachElims }
  return step.placements.length > 0
    ? settle(g2, step.placements.map((p) => p.cell), events)
    : { game: g2, events }
}

export const setHintLevel = (g: GameState, hintLevel: HintLevel): GameState => ({ ...g, hintLevel })

/** One level deeper on the hint ladder; starting a new ladder counts as one hint used. */
export function deepenHint(g: GameState): GameState {
  if (g.status !== 'playing' || g.hintLevel >= 4) return g
  return { ...g, hintLevel: (g.hintLevel + 1) as HintLevel, hintsUsed: g.hintsUsed + (g.hintLevel === 0 ? 1 : 0) }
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

export const tick = (g: GameState, ms: number): GameState =>
  g.status === 'playing' ? { ...g, elapsed: g.elapsed + ms } : g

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
