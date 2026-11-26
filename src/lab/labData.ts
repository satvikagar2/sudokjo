// Real engine output for the static direction studies (deleted with /lab after the pick).
// Board = XY_STATE: givens printed from START, the rest shown as the player's own (ink-blue) digits.
import { START, XY_STATE } from '../engine/fixtures.ts'
import { grade } from '../engine/grade.ts'
import { UNITS, digitsOf, parseGrid, rowOf, sees } from '../engine/grid.ts'
import { hintLadder, type Hint } from '../engine/hints/hint.ts'
import { solveByLogic } from '../engine/nextStep.ts'
import { cellName, focusName } from '../engine/notation.ts'
import { createState } from '../engine/state.ts'
import { TECHNIQUE_NAME } from '../engine/techniques/index.ts'
import { xyWing } from '../engine/techniques/xyWing.ts'
import type { Role, TechniqueId } from '../engine/types.ts'

export type LabCell = {
  i: number
  label: string
  given: number
  entry: number
  notes: number[]
  struck: number[]
  role: Role | null
  selected: boolean
  peer: boolean
}

const state = createState(XY_STATE)
const step = xyWing(state)
if (!step) throw new Error('lab: XY_STATE fixture no longer yields an XY-wing')
const start = parseGrid(START)
const roleAt = new Map(step.roles.map((r) => [r.cell, r.role]))
const selected = step.roles.find((r) => r.role === 'pivot')?.cell ?? -1

const cells: LabCell[] = Array.from({ length: 81 }, (_, i) => {
  const empty = state.grid[i] === 0
  // A player who has pencilled the top band, plus anything the hint points at.
  const notes = empty && (rowOf(i) < 3 || roleAt.has(i)) ? digitsOf(state.cands[i]) : []
  const given = start[i]
  const entry = given ? 0 : state.grid[i]
  const d = given || entry
  return {
    i,
    label: `${cellName(i)}, ${d ? d : notes.length ? `empty, notes ${notes.join(' ')}` : 'empty'}`,
    given,
    entry,
    notes,
    struck: step.eliminations.filter((e) => e.cell === i).map((e) => e.digit),
    role: roleAt.get(i) ?? null,
    selected: i === selected,
    peer: i !== selected && sees(i, selected),
  }
})

/** Cells grouped by box (box 1 first), in reading order inside each box. */
export const BOXES: LabCell[][] = UNITS.slice(18).map((u) => u.map((i) => cells[i]))

/** Levels 1–3 (nudge, reason, show) — the slip shows the ladder up to "show". */
export const HINTS: Hint[] = hintLadder(step).slice(0, 3)
export const LEVEL_NAMES = ['Look', 'Why', 'See', 'Answer'] as const

export const TECHNIQUE = TECHNIQUE_NAME[step.technique]
export const WHERE = focusName(step.focus[0])
export const XY_DIGIT = step.digits[0]

export const SEAL: Record<Exclude<TechniqueId, 'none'>, string> = {
  fullHouse: 'FH',
  hiddenSingle: 'HS',
  nakedSingle: 'NS',
  pointing: 'PP',
  claiming: 'BL',
  nakedPair: 'NP',
  hiddenPair: 'HP',
  nakedTriple: 'NT',
  hiddenTriple: 'HT',
  xWing: 'XW',
  xyWing: 'XY',
  swordfish: 'SF',
}

const path = solveByLogic(createState(START)).steps.map((s) => s.technique)
/** Seals already earned on this puzzle before the XY-wing (from the real logic path). */
export const EARNED = [...new Set(path)].filter(
  (t): t is Exclude<TechniqueId, 'none'> => t !== 'none' && t !== 'xyWing',
)
export const FRESH = 'xyWing' as const

export const LEVEL = grade(START).level
export const MOVES = cells.filter((c) => c.entry).length
export const EMPTY_LEFT = cells.filter((c) => !c.given && !c.entry).length

/** "Pivot r1c3 {5, 6}, pincers …" → first sentence for the serif lead, rest for body. */
export function splitLead(text: string): [string, string] {
  const m = /^(.+?[.!?])\s+(.*)$/s.exec(text)
  return m ? [m[1], m[2]] : [text, '']
}
