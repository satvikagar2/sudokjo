import { describe, expect, it } from 'vitest'
import { newGame } from './game.ts'
import { blocked, focusDigit } from './highlight.ts'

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
