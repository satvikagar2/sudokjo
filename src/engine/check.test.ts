import { describe, expect, it } from 'vitest'
import { badNotes, conflicts, wrongEntries } from './check.ts'
import { START } from './fixtures.ts'
import { parseGrid } from './grid.ts'
import { parseCell } from './notation.ts'
import { blankState, createState } from './state.ts'

const mask = (...ds: number[]) => ds.reduce((m, d) => m | (1 << d), 0)

describe('check', () => {
  const s = createState(START)

  it('wrongEntries flags user digits that differ from the solution', () => {
    const entries = new Uint8Array(81)
    entries[parseCell('r1c1')] = 4 // correct
    entries[parseCell('r1c2')] = 5 // solution is 6
    entries[parseCell('r1c6')] = 9 // r1c6 is a given: ignored
    expect(wrongEntries(s, entries)).toEqual([parseCell('r1c2')])
  })

  it('badNotes flags pencil marks missing the true digit', () => {
    const notes = new Uint16Array(81)
    notes[parseCell('r1c3')] = mask(1, 2) // solution 5 missing
    notes[parseCell('r1c4')] = mask(9) // solution 9 present
    notes[parseCell('r1c5')] = mask(1) // solution 7 missing, but a digit is entered there
    const entries = new Uint8Array(81)
    entries[parseCell('r1c5')] = 7
    expect(badNotes(s, notes, entries)).toEqual([{ cell: parseCell('r1c3'), digit: 5 }])
  })

  it('conflicts finds the same digit twice in a unit', () => {
    const board = parseGrid(START)
    board[parseCell('r1c1')] = 2 // row 1 already has 2 at r1c7
    expect(conflicts(board)).toEqual([parseCell('r1c1'), parseCell('r1c7')])
    expect(conflicts(parseGrid(START))).toEqual([])
  })

  it('needs a known solution', () => {
    expect(() => wrongEntries(blankState(), new Uint8Array(81))).toThrow()
  })
})
