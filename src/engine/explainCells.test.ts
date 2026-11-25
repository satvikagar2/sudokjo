import { describe, expect, it } from 'vitest'
import { explainCells } from './explainCells.ts'
import { focusName, parseCell } from './notation.ts'
import { draft, except, fmt, only, row, strip } from './testing.ts'

const cells = (...names: string[]) => names.map(parseCell)

describe('explainCells', () => {
  it('decided: points at the technique without giving the digit away', () => {
    const s = draft()
    only(s, ['r5c3'], [7])
    const e = explainCells(s, cells('r5c3', 'r5c4'))
    expect(e.kind).toBe('decided')
    if (e.kind !== 'decided') return
    expect(e.cell).toBe(parseCell('r5c3'))
    expect(e.digit).toBe(7)
    expect(e.step.technique).toBe('nakedSingle')
    expect(e.text).toContain('r5c3 is already decided')
    expect(e.text).not.toContain('7')
  })

  it('naked pair: nothing decides it yet, but it eliminates', () => {
    const s = draft()
    only(s, ['r1c1', 'r1c2'], [2, 7])
    const e = explainCells(s, cells('r1c2', 'r1c1'))
    expect(e.kind).toBe('lockedSet')
    if (e.kind !== 'lockedSet') return
    expect(e.setType).toBe('naked')
    expect(e.digits).toEqual([2, 7])
    expect(focusName(e.unit)).toBe('row 1')
    expect(e.eliminations).toHaveLength(26)
    expect(e.settledBy.map(focusName)).toEqual(['column 1', 'column 2'])
    expect(e.text).toMatch(/^Nothing decides between r1c1 and r1c2 yet: they hold \{2, 7\} between them/)
    expect(e.text).toContain('Column 1 and column 2 will settle which is which later.')
  })

  it('hidden pair: the cells keep only the pair digits', () => {
    const s = draft()
    strip(s, except(row(1), 'r1c2', 'r1c8'), [4, 9])
    const e = explainCells(s, cells('r1c2', 'r1c8'))
    expect(e.kind).toBe('lockedSet')
    if (e.kind !== 'lockedSet') return
    expect(e.setType).toBe('hidden')
    expect(e.digits).toEqual([4, 9])
    expect(fmt(e.eliminations)).toHaveLength(14)
    expect(e.settledBy.map(focusName)).toEqual(['column 2', 'column 8', 'box 1', 'box 3'])
  })

  it('notYet: falls back to the current nudge', () => {
    const s = draft()
    strip(s, except(row(2), 'r2c3', 'r2c7'), [5])
    strip(s, except(row(6), 'r6c3', 'r6c7'), [5])
    const e = explainCells(s, cells('r1c1', 'r9c9'))
    expect(e.kind).toBe('notYet')
    if (e.kind !== 'notYet') return
    expect(e.step.technique).toBe('xWing')
    expect(e.text).toContain('Look at the digit 5 in row 2 and row 6.')
  })
})
