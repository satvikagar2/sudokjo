import { describe, expect, it } from 'vitest'
import { sees } from '../engine/grid.ts'
import { digitAt, newGame } from './game.ts'
import { blocked, focusDigit, gridMarks, marked } from './highlight.ts'

const givens = '9' + '.'.repeat(80) // a single 9 at r1c1
const g = { ...newGame({ id: 't', level: 'easy', puzzle: givens, solution: '1'.repeat(81), score: 0, hardest: '' }) }

describe('digit focus', () => {
  it('follows the selected cell, else the pad digit', () => {
    expect(focusDigit({ ...g, selected: 0 }, 4)).toBe(9)
    expect(focusDigit({ ...g, selected: 40 }, 4)).toBe(0)
    expect(focusDigit({ ...g, selected: -1 }, 4)).toBe(4)
  })

  it("hatches the clicked digit's row, column and box only", () => {
    const s = { ...g, selected: 0 }
    expect(blocked(s, 0, 8)).toBe(true) // same row
    expect(blocked(s, 0, 72)).toBe(true) // same column
    expect(blocked(s, 0, 20)).toBe(true) // same box
    expect(blocked(s, 0, 40)).toBe(false)
    expect(blocked(s, 0, 0)).toBe(false) // the 9 itself
  })

  it('with a pad digit, hatches every cell that sees a copy', () => {
    const s = { ...g, selected: -1 }
    expect(blocked(s, 9, 8)).toBe(true)
    expect(blocked(s, 9, 40)).toBe(false)
    expect(blocked(s, 5, 8)).toBe(false) // no 5 on the board
  })
})

describe('grid marks (CSS-driven highlight) match the per-cell rule', () => {
  const puzzle = '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79'
  const base = newGame({ id: 'm', level: 'easy', puzzle, solution: '1'.repeat(81), score: 0, hardest: '' })
  it('for every selection and every pad digit', () => {
    for (let sel = -1; sel < 81; sel++) {
      for (const pad of sel < 0 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [0]) {
        const g = { ...base, selected: sel }
        const m = gridMarks(g, pad)
        for (let i = 0; i < 81; i++) {
          const d = digitAt(g, i)
          if (m.mode === 'hatch') expect(marked(m, i, d)).toBe(blocked(g, pad, i))
          if (m.mode === 'dim') expect(marked(m, i, d) && i !== sel).toBe(sees(i, sel))
        }
      }
    }
  })
})
