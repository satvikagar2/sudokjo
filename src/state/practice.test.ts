import { describe, expect, it } from 'vitest'
import bank from '../../public/puzzles.json'
import { grade } from '../engine/grade.ts'
import { LADDER } from '../engine/techniques/index.ts'
import type { BankPuzzle } from './game.ts'
import { practiceIds, practicePuzzle } from './practice.ts'

const BANK = bank as BankPuzzle[]
const ids = [...new Set(LADDER.map((r) => r.id))]

describe('practice puzzles', () => {
  it.each(ids)('%s: the puzzle picked really uses it', (id) => {
    const p = practicePuzzle(BANK, id, {})
    expect(p).not.toBeNull()
    expect(grade(p!.puzzle).usage[id] ?? 0).toBeGreaterThan(0)
  })

  it('prefers unsolved puzzles and never the one on screen when there is another', () => {
    const [a, b] = practiceIds('xyWing')
    expect(practicePuzzle(BANK, 'xyWing', { [a]: 1 })?.id).toBe(b)
    expect(practicePuzzle(BANK, 'xyWing', {}, a)?.id).toBe(b)
  })
})
