import { describe, expect, it } from 'vitest'
import { XY_STATE } from './fixtures.ts'
import { hintMarkup, hintTexts } from './hints/templates.ts'
import { boxesIn, mCell, mCells, mFocus, mTerm, parseMarkup, renderText, segmentCells } from './markup.ts'
import { createState } from './state.ts'
import { xyWing } from './techniques/xyWing.ts'

describe('coach text markup', () => {
  it('renders cells as words by default and r#c# in short notation', () => {
    expect(renderText(`Place 4 in ${mCell(22)}.`, 'words')).toBe('Place 4 in row 3, column 5.')
    expect(renderText(`Place 4 in ${mCell(22)}.`, 'short')).toBe('Place 4 in r3c5.')
  })

  it('names boxes by position in words, by number in short notation', () => {
    const b3 = mFocus({ kind: 'box', index: 2 })
    expect(renderText(`Look at ${b3}.`, 'words')).toBe('Look at the top-right box (box 3).')
    expect(renderText(`Look at ${b3}.`, 'short')).toBe('Look at box 3.')
    expect(renderText(`${mFocus({ kind: 'box', index: 4 })} needs a 7.`, 'words')).toBe('The centre box (box 5) needs a 7.')
  })

  it('names a box in full only on its first mention', () => {
    const b = mFocus({ kind: 'box', index: 2 })
    expect(renderText(`${b} needs a 7. Check ${b}.`, 'words')).toBe('The top-right box (box 3) needs a 7. Check box 3.')
  })

  it('capitalises board references that start a sentence (but never r1c2)', () => {
    const t = `${mCells([0, 1])} can only be 4 or 9. ${mFocus({ kind: 'col', index: 0 })} too.`
    expect(renderText(t, 'words')).toBe('Row 1, column 1 and row 1, column 2 can only be 4 or 9. Column 1 too.')
    expect(renderText(t, 'short')).toBe('r1c1 and r1c2 can only be 4 or 9. Column 1 too.')
  })

  it('separates 3+ cells with semicolons in words', () => {
    expect(renderText(mCells([0, 1, 2]), 'words')).toBe('Row 1, column 1; row 1, column 2 and row 1, column 3')
  })

  it('parses terms and maps regions to their cells', () => {
    const segs = parseMarkup(`A ${mTerm('nakedPair', 'naked pair')} in ${mFocus({ kind: 'row', index: 8 })}`)
    expect(segs.map((s) => s.kind)).toEqual(['text', 'term', 'text', 'region'])
    expect(segmentCells(segs[3])).toEqual([72, 73, 74, 75, 76, 77, 78, 79, 80])
    expect(renderText(`${mTerm('x', 'candidates')} left`, 'words')).toBe('Candidates left')
  })

  it('XY-wing hint in plain words', () => {
    const step = xyWing(createState(XY_STATE))!
    const t = hintTexts(step, 'words')
    expect(t[0]).toBe('Look at the cells with only two candidates around the top-left box (box 1), and the digit 8.')
    expect(t[3]).toBe('Remove 8 from row 1, column 2 and row 3, column 8.')
    expect(boxesIn(hintMarkup(step)[0])).toEqual([0])
  })
})
