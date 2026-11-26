import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from '../engine/fixtures.ts'
import { PEERS } from '../engine/grid.ts'
import { basicNotes } from './autoNotes.ts'
import { reset, reveal, setAutoNotes } from './controls.ts'
import { erase, input, newGame, select, tick, type GameState } from './game.ts'

const fresh = (): GameState =>
  newGame({ id: 't', level: 'medium', puzzle: START, solution: START_SOLUTION, score: 0, hardest: '' })
const empties = [...START].flatMap((ch, i) => (ch === '.' ? [i] : []))
const sol = (i: number) => Number(START_SOLUTION[i])
const has = (mask: number, d: number) => (mask & (1 << d)) !== 0

describe('reset', () => {
  it('clears entries, notes, timer and history; givens stay', () => {
    let g = input(select(fresh(), empties[0]), sol(empties[0])).game
    g = input(select(g, empties[1]), 3, true).game
    g = tick(g, 9000)
    const r = reset(g)
    expect(r.entries.every((d) => d === 0)).toBe(true)
    expect(r.notes.every((n) => n === 0)).toBe(true)
    expect(r.elapsed).toBe(0)
    expect(r.past).toEqual([])
    expect(r.future).toEqual([])
    expect(r.givens).toBe(START)
    expect(r.status).toBe('playing')
  })
})

describe('solve (reveal)', () => {
  it('fills every cell from the solution and marks the game revealed', () => {
    let g = select(fresh(), empties[0])
    g = input(g, sol(empties[0]) === 9 ? 1 : sol(empties[0]) + 1).game // a wrong digit gets fixed too
    const r = reveal(g)
    expect(r.game.status).toBe('won')
    expect(r.game.revealed).toBe(true)
    for (const i of empties) expect(r.game.entries[i]).toBe(sol(i))
    const ev = r.events[0]
    expect(ev.kind).toBe('reveal')
    if (ev.kind === 'reveal') {
      expect(ev.cells.length).toBe(empties.length)
      expect(ev.cells[0]).toBe(empties[0]) // ripples out from the selected cell
    }
    expect(r.events.some((e) => e.kind === 'complete')).toBe(false)
  })
})

describe('auto notes', () => {
  it('fills basic candidates only, and records that it was used', () => {
    const g = setAutoNotes(fresh(), true)
    expect(g.autoNotesUsed).toBe(true)
    expect(g.notes).toEqual(basicNotes(g))
    for (const i of empties) expect(has(g.notes[i], sol(i))).toBe(true)
    expect(g.coachElims.every((m) => m === 0)).toBe(true)
  })

  it('a placement removes the digit from its peers', () => {
    const i = empties[0]
    const d = sol(i)
    const g = input(select(setAutoNotes(fresh(), true), i), d).game
    expect(g.notes[i]).toBe(0)
    for (const p of PEERS[i]) expect(has(g.notes[p], d)).toBe(false)
    expect(g.notes).toEqual(basicNotes(g))
  })

  it('an erase puts the digit back where it fits again', () => {
    const i = empties[0]
    const d = sol(i)
    const placed = input(select(setAutoNotes(fresh(), true), i), d).game
    const back = erase(placed).game
    expect(back.notes).toEqual(basicNotes(back))
    expect(has(back.notes[i], d)).toBe(true)
  })

  it('manual edits still work on top of auto notes', () => {
    const i = empties[0]
    const auto = setAutoNotes(fresh(), true)
    const d = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((x) => has(auto.notes[i], x))!
    const edited = input(select(auto, i), d, true).game
    expect(has(edited.notes[i], d)).toBe(false)
  })

  it('on → off → on: off removes only the auto marks, keeps mine; on refills', () => {
    const [a, b] = empties
    // my own marks first: a "9-ish" mark that isn't a basic candidate, and one that is
    const notBasic = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((x) => !has(basicNotes(fresh())[a], x))!
    const basicB = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((x) => has(basicNotes(fresh())[b], x))!
    let g = input(select(fresh(), a), notBasic, true).game
    g = input(select(g, b), basicB, true).game
    const mine = [...g.notes]

    const on = setAutoNotes(g, true)
    expect(has(on.notes[a], notBasic)).toBe(true) // kept
    for (const i of empties) expect(on.notes[i] & basicNotes(on)[i]).toBe(basicNotes(on)[i])
    expect(has(on.autoMask[b], basicB)).toBe(false) // it was mine before auto came along

    const off = setAutoNotes(on, false)
    expect(off.notes).toEqual(mine)
    expect(off.autoMask.every((m) => m === 0)).toBe(true)

    const again = setAutoNotes(off, true)
    expect(again.notes).toEqual(on.notes)
  })

  it('a mark I edit while auto is on survives turning it off; erase-refill marks are auto', () => {
    const i = empties[0]
    const d = sol(i)
    const on = setAutoNotes(fresh(), true)
    const twice = input(input(select(on, empties[1]), sol(empties[1]), true).game, sol(empties[1]), true).game
    expect(has(twice.notes[empties[1]], sol(empties[1]))).toBe(true) // toggled off then on: now mine
    const placed = input(select(twice, i), d).game
    const back = erase(placed).game
    const off = setAutoNotes(back, false)
    expect(has(off.notes[empties[1]], sol(empties[1]))).toBe(true)
    expect(off.notes[i]).toBe(0) // refilled by auto notes, so removed with them
  })
})
