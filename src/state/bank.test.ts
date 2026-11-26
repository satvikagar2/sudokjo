import { describe, expect, it } from 'vitest'
import bank from '../../public/puzzles.json'
import type { BankPuzzle } from './game.ts'
import { countSolved, pickPuzzle } from './bank.ts'

const B = bank as BankPuzzle[]

describe('bank picking', () => {
  it('picks a puzzle of the requested level', () => {
    const p = pickPuzzle(B, 'hard', {}, () => 0.5)
    expect(p?.level).toBe('hard')
  })
  it('prefers unsolved puzzles and avoids the one just played', () => {
    const easy = B.filter((p) => p.level === 'easy')
    const solved = Object.fromEntries(easy.slice(1).map((p) => [p.id, { ms: 1, at: 1 }]))
    expect(pickPuzzle(B, 'easy', solved, () => 0.99)?.id).toBe(easy[0].id)
    // all solved → any, but not the one we avoid
    const allSolved = Object.fromEntries(easy.map((p) => [p.id, 1]))
    for (const r of [0, 0.3, 0.99]) expect(pickPuzzle(B, 'easy', allSolved, () => r, easy[0].id)?.id).not.toBe(easy[0].id)
  })
  it('counts solved per level', () => {
    const id = B.find((p) => p.level === 'expert')!.id
    expect(countSolved(B, 'expert', { [id]: 1 })).toBe(1)
    expect(countSolved(B, 'easy', { [id]: 1 })).toBe(0)
  })
})
