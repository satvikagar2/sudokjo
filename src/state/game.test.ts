import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from '../engine/fixtures.ts'
import { parseCell } from '../engine/notation.ts'
import { stepFor } from './coach.ts'
import {
  HISTORY_CAP,
  applyStep,
  digitAt,
  erase,
  input,
  moveSelection,
  newGame,
  redo,
  select,
  undo,
  type GameState,
} from './game.ts'
import { remaining } from './controls.ts'

const fresh = (): GameState =>
  newGame({ id: 't', level: 'medium', puzzle: START, solution: START_SOLUTION, score: 0, hardest: '' })
const at = (g: GameState, cell: string) => select(g, parseCell(cell))
const kinds = (ev: { kind: string }[]) => ev.map((e) => e.kind)

describe('game: entering digits', () => {
  it('places a digit and cleans that digit from peer notes', () => {
    let g = at(fresh(), 'r1c2')
    g = input(g, 7, true).game // note 7 in r1c2
    g = at(g, 'r1c1')
    const r = input(g, 7)
    expect(digitAt(r.game, parseCell('r1c1'))).toBe(7)
    expect(r.game.notes[parseCell('r1c2')]).toBe(0)
    expect(kinds(r.events)).toEqual(['press', 'place'])
  })
  it('never edits a given', () => {
    const g = at(fresh(), 'r1c6') // given 1
    expect(input(g, 5).game).toBe(g)
    expect(erase(g).game).toBe(g)
  })
  it('same digit again takes it back', () => {
    const g = input(at(fresh(), 'r1c1'), 4).game
    const r = input(g, 4)
    expect(r.game.entries[0]).toBe(0)
    expect(kinds(r.events)).toEqual(['press', 'erase'])
  })
  it('flags conflicts (unit duplicates), not wrongness', () => {
    const r = input(at(fresh(), 'r1c1'), 2) // row 1 already has 2 at r1c7
    expect(kinds(r.events)).toContain('conflict')
    expect(r.game.conflicts).toEqual([parseCell('r1c1'), parseCell('r1c7')])
    const ok = input(at(fresh(), 'r1c1'), 5) // wrong (solution 4) but no duplicate
    expect(ok.game.conflicts).toEqual([])
  })
  it('notes toggle and erase clears them', () => {
    let g = at(fresh(), 'r1c1')
    g = input(g, 4, true).game
    g = input(g, 5, true).game
    expect(g.notes[0]).toBe((1 << 4) | (1 << 5))
    g = input(g, 4, true).game
    expect(g.notes[0]).toBe(1 << 5)
    expect(erase(g).game.notes[0]).toBe(0)
  })
})

describe('game: completion events', () => {
  it('emits unit when a row fills without duplicates', () => {
    // Fill row 1 from the solution, last cell r1c9 is a given; r1c8 is the last empty one.
    let g = fresh()
    const row1 = [0, 1, 2, 3, 4, 7] // empty cells of row 1 in START
    let last = { game: g, events: [] as { kind: string }[] }
    for (const i of row1) {
      g = select(last.game, i)
      last = input(g, Number(START_SOLUTION[i]))
    }
    expect(kinds(last.events)).toContain('unit')
  })
  it('emits complete and freezes input when the board matches the solution', () => {
    let g = fresh()
    let r = { game: g, events: [] as { kind: string }[] }
    for (let i = 0; i < 81; i++) {
      if (START[i] !== '.') continue
      g = select(r.game, i)
      r = input(g, Number(START_SOLUTION[i]))
    }
    expect(r.game.status).toBe('won')
    expect(kinds(r.events)).toContain('complete')
    const won = select(r.game, 0)
    expect(input(won, 1).game).toBe(won)
  })
})

describe('game: undo / redo', () => {
  it('undoes and redoes entries and notes', () => {
    let g = at(fresh(), 'r1c1')
    g = input(g, 4).game
    g = at(g, 'r1c2')
    g = input(g, 6, true).game
    const u1 = undo(g)
    expect(u1.notes[1]).toBe(0)
    const u2 = undo(u1)
    expect(u2.entries[0]).toBe(0)
    expect(undo(u2)).toBe(u2) // nothing left
    const r1 = redo(u2)
    expect(r1.entries[0]).toBe(4)
    expect(redo(r1).notes[1]).toBe(1 << 6)
  })
  it('undo and redo select the cell that changed', () => {
    let g = input(at(fresh(), 'r1c1'), 4).game
    g = at(g, 'r5c5')
    expect(undo(g).selected).toBe(parseCell('r1c1'))
    expect(redo(at(undo(g), 'r9c9')).selected).toBe(parseCell('r1c1'))
  })
  it('a new change clears redo; history is capped', () => {
    let g = at(fresh(), 'r1c1')
    g = undo(input(g, 4).game)
    expect(g.future).toHaveLength(1)
    g = input(g, 5).game
    expect(g.future).toHaveLength(0)
    g = at(g, 'r1c2')
    for (let k = 0; k < HISTORY_CAP + 20; k++) g = input(g, (k % 2) + 1, true).game
    expect(g.past.length).toBe(HISTORY_CAP)
  })
})

describe('game: misc', () => {
  it('moves selection with wrap-around', () => {
    const g = at(fresh(), 'r1c1')
    expect(moveSelection(g, -1, 0).selected).toBe(parseCell('r9c1'))
    expect(moveSelection(g, 0, -1).selected).toBe(parseCell('r1c9'))
    expect(moveSelection(fresh(), 1, 0).selected).toBe(40)
  })
  it('counts remaining digits', () => {
    const left = remaining(fresh())
    expect(left.slice(1).reduce((a, b) => a + b, 0)).toBe(81 - 31)
  })
  it('applies a coach step and records its eliminations', () => {
    const g = fresh()
    const step = stepFor(g)
    expect(step.technique).not.toBe('none')
    const r = applyStep(g, step)
    for (const p of step.placements) expect(r.game.entries[p.cell]).toBe(p.digit)
    for (const e of step.eliminations) expect(r.game.coachElims[e.cell] & (1 << e.digit)).not.toBe(0)
    // the coach moves on instead of repeating itself
    expect(stepFor(r.game)).not.toEqual(step)
  })
  it('coach placements ink in; eliminations-only steps emit no ink', () => {
    const g = fresh()
    const step = stepFor(g)
    const r1c1 = parseCell('r1c1') // empty in START, solution 4
    const place = { ...step, placements: [{ cell: r1c1, digit: 4 }], eliminations: [] }
    const ink = applyStep(g, place).events.find((e) => e.kind === 'ink')
    expect(ink).toEqual({ kind: 'ink', cells: [r1c1] })
    const elimOnly = { ...step, placements: [], eliminations: [{ cell: r1c1, digit: 1 }] }
    expect(applyStep(g, elimOnly).events.some((e) => e.kind === 'ink')).toBe(false)
  })
  it('coach ignores wrong player digits', () => {
    const g = input(at(fresh(), 'r1c1'), 5).game // wrong
    expect(stepFor(g)).toEqual(stepFor(fresh()))
  })
})
