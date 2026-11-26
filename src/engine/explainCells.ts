// Answers "how do I choose between these cells?" from the engine's own candidates.
import {
  ALL_CANDS,
  CELL_UNITS,
  UNITS,
  commonUnits,
  digitsOf,
  firstDigit,
  popcount,
  unitFocus,
} from './grid.ts'
import { hintMarkup } from './hints/templates.ts'
import { cap, digitWords, removeText } from './hints/phrases.ts'
import { nextStep } from './nextStep.ts'
import { mCell, mCells, mFocus, mRegions, mTerm, renderText } from './markup.ts'
import { digitSet } from './notation.ts'
import { hiddenSingleInUnit } from './techniques/hiddenSingle.ts'
import { TECHNIQUE_NAME } from './techniques/index.ts'
import { makeStep, tidy, unitHasDigit } from './techniques/util.ts'
import type { CellDigit, EngineState, Focus, Step } from './types.ts'

export type Explanation =
  | { kind: 'decided'; cell: number; digit: number; step: Step; text: string; markup: string }
  | {
      kind: 'lockedSet'
      setType: 'naked' | 'hidden'
      cells: number[]
      digits: number[]
      unit: Focus
      eliminations: CellDigit[]
      settledBy: Focus[]
      text: string
      markup: string
    }
  | { kind: 'notYet'; step: Step; text: string; markup: string }

/** `markup` for the coach UI (see markup.ts); `text` = the same in short r#c# notation. */
const both = (markup: string) => ({ markup, text: renderText(markup, 'short') })

/** A single (full house, naked or hidden) that lands on this cell, if any. */
function forcedStep(s: EngineState, cell: number): Step | null {
  const units = [...CELL_UNITS[cell]].reverse() // box first
  for (const u of units) {
    const empties = UNITS[u].filter((i) => s.grid[i] === 0)
    if (empties.length === 1) {
      const used = UNITS[u].reduce((m, i) => m | (1 << s.grid[i]), 0)
      const d = firstDigit(ALL_CANDS & ~used)
      return makeStep('fullHouse', {
        placements: [{ cell, digit: d }],
        focus: [unitFocus(u)],
        digits: [d],
        roles: [{ cell, role: 'target' }],
      })
    }
  }
  if (popcount(s.cands[cell]) === 1) {
    const d = firstDigit(s.cands[cell])
    return makeStep('nakedSingle', {
      placements: [{ cell, digit: d }],
      focus: [unitFocus(CELL_UNITS[cell][2])],
      digits: [d],
      roles: [{ cell, role: 'target' }],
    })
  }
  for (const u of units) {
    const step = hiddenSingleInUnit(s, u, cell)
    if (step) return step
  }
  return null
}

function nakedSet(s: EngineState, cells: number[], shared: number[]) {
  const union = cells.reduce((m, i) => m | s.cands[i], 0)
  if (popcount(union) !== cells.length || shared.length === 0) return null
  const set = new Set(cells)
  const elims: CellDigit[] = []
  for (const u of shared)
    for (const j of UNITS[u])
      if (!set.has(j) && s.grid[j] === 0)
        for (const d of digitsOf(s.cands[j] & union)) elims.push({ cell: j, digit: d })
  return { digits: digitsOf(union), unit: shared[0], elims: tidy(elims) }
}

function hiddenSet(s: EngineState, cells: number[], shared: number[]) {
  const set = new Set(cells)
  for (const u of shared) {
    const digits: number[] = []
    for (let d = 1; d <= 9; d++) {
      if (unitHasDigit(s, u, d)) continue
      const where = UNITS[u].filter((i) => s.grid[i] === 0 && s.cands[i] & (1 << d))
      if (where.length > 0 && where.every((i) => set.has(i))) digits.push(d)
    }
    if (digits.length !== cells.length) continue
    const keep = digits.reduce((m, d) => m | (1 << d), 0)
    const elims: CellDigit[] = []
    for (const c of cells)
      for (const d of digitsOf(s.cands[c] & ~keep)) elims.push({ cell: c, digit: d })
    return { digits, unit: u, elims: tidy(elims) }
  }
  return null
}

export function explainCells(s: EngineState, cells: readonly number[]): Explanation {
  const empty = [...new Set(cells)].filter((c) => s.grid[c] === 0).sort((a, b) => a - b)

  for (const cell of empty) {
    const step = forcedStep(s, cell)
    if (!step) continue
    const where = mFocus(step.focus[0])
    const name = TECHNIQUE_NAME[step.technique]
    return {
      kind: 'decided',
      cell,
      digit: step.placements[0].digit,
      step,
      ...both(
        `${mCell(cell)} is already decided, so you don't need to choose. Look at what ${where} still needs: it's a ${mTerm(step.technique, name)}.`,
      ),
    }
  }

  if (empty.length >= 2 && empty.length <= 3) {
    const shared = commonUnits(empty)
    const naked = nakedSet(s, empty, shared)
    const hidden = naked ? null : hiddenSet(s, empty, shared)
    const found = naked
      ? { setType: 'naked' as const, ...naked }
      : hidden
        ? { setType: 'hidden' as const, ...hidden }
        : null
    if (found) {
      const settledBy = settlers(empty, shared)
      const where = mFocus(unitFocus(found.unit))
      const why =
        found.setType === 'naked'
          ? `they hold ${digitSet(found.digits)} between them, so ${digitWords(found.digits)} can go nowhere else in ${where}`
          : `${digitWords(found.digits)} have nowhere else to go in ${where}, so these cells can't hold anything else`
      const use = found.elims.length > 0 ? ` Use that: ${removeText(found.elims)}` : ''
      const later =
        settledBy.length > 0
          ? ` ${cap(mRegions(settledBy))} will settle which is which later.`
          : ''
      return {
        kind: 'lockedSet',
        ...found,
        cells: empty,
        unit: unitFocus(found.unit),
        eliminations: found.elims,
        settledBy,
        ...both(`Nothing decides between ${mCells(empty)} yet: ${why}.${use}${later}`),
      }
    }
  }

  const step = nextStep(s)
  return {
    kind: 'notYet',
    step,
    ...both(`These cells don't decide each other yet. Try somewhere else first. ${hintMarkup(step)[0]}`),
  }
}

/** Units each cell belongs to beyond the ones they all share. */
function settlers(cells: number[], shared: number[]): Focus[] {
  const ids = new Set<number>()
  for (const c of cells) for (const u of CELL_UNITS[c]) if (!shared.includes(u)) ids.add(u)
  return [...ids].sort((a, b) => a - b).map(unitFocus)
}
