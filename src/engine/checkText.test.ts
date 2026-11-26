import { describe, expect, it } from 'vitest'
import { checkReport } from './checkText.ts'
import { START } from './fixtures.ts'
import { renderText } from './markup.ts'
import { parseCell } from './notation.ts'
import { createState } from './state.ts'

const s = createState(START)
const mask = (...ds: number[]) => ds.reduce((m, d) => m | (1 << d), 0)

describe('checkReport', () => {
  it('names the region first, the cell only when asked again', () => {
    const entries = new Uint8Array(81)
    entries[parseCell('r1c1')] = 4 // correct
    entries[parseCell('r1c2')] = 5 // wrong (solution 6), box 1
    const notes = new Uint16Array(81)
    const first = checkReport(s, entries, notes, false)
    expect(first.ok).toBe(false)
    expect(first.cells).toEqual([])
    expect(first.canNarrow).toBe(true)
    expect(renderText(first.markup, 'short')).toContain('One of your digits is wrong, in box 1.')
    expect(renderText(first.markup, 'short')).not.toContain('r1c2')

    const again = checkReport(s, entries, notes, true)
    expect(again.cells).toEqual([parseCell('r1c2')])
    expect(renderText(again.markup, 'short')).toBe('This digit is wrong: r1c2.')
  })

  it('reports crossed-out answers in notes without giving the digit', () => {
    const notes = new Uint16Array(81)
    notes[parseCell('r1c3')] = mask(1, 2) // solution 5 missing
    const r = checkReport(s, new Uint8Array(81), notes, false)
    expect(renderText(r.markup, 'short')).toContain('Your notes in box 1 have crossed out a digit')
    expect(r.markup).not.toContain('5')
  })

  it('says all is well when nothing is wrong', () => {
    const entries = new Uint8Array(81)
    entries[parseCell('r1c1')] = 4
    expect(checkReport(s, entries, new Uint16Array(81), false)).toMatchObject({ ok: true, canNarrow: false })
    expect(checkReport(s, new Uint8Array(81), new Uint16Array(81), false).markup).toMatch(/Nothing to check/)
  })
})
