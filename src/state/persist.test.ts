import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from '../engine/fixtures.ts'
import { input, newGame, select } from './game.ts'
import { persistedGame, validGame } from './gameStore.ts'
import { useProgress } from './progressStore.ts'
import { safeStorage } from './safeStorage.ts'

const game = () =>
  input(select(newGame({ id: 't', level: 'easy', puzzle: START, solution: START_SOLUTION, score: 0, hardest: '' }), 0), 4)
    .game

describe('persistence', () => {
  it('stores the game without undo history', () => {
    const g = game()
    expect(g.past.length).toBe(1)
    const p = persistedGame(g)!
    expect(p.past).toEqual([])
    expect(p.entries[0]).toBe(4)
    expect(persistedGame(null)).toBeNull()
  })

  it('round-trips through JSON and rejects corrupt saves', () => {
    const back = validGame(JSON.parse(JSON.stringify(persistedGame(game()))))
    expect(back?.entries[0]).toBe(4)
    expect(back?.hintLevel).toBe(0)
    expect(validGame({ givens: 'x' })).toBeNull()
    expect(validGame(null)).toBeNull()
    expect(validGame({ ...persistedGame(game()), entries: [1, 2] })).toBeNull()
  })

  it('storage never throws without localStorage', () => {
    expect(() => safeStorage.setItem('k', 'v')).not.toThrow()
    expect(safeStorage.getItem('k')).toBeNull()
  })

  it('progress keeps the best time per puzzle', () => {
    const { markSolved } = useProgress.getState()
    markSolved('p1', 90_000)
    markSolved('p1', 120_000)
    expect(useProgress.getState().solved.p1.ms).toBe(90_000)
    markSolved('p1', 60_000)
    expect(useProgress.getState().solved.p1.ms).toBe(60_000)
  })
})
