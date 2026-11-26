import { beforeEach, describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from '../engine/fixtures.ts'
import type { BankPuzzle } from './game.ts'
import { useGame } from './gameStore.ts'
import { useStats } from './statsStore.ts'

const puzzle = (id: string, level: BankPuzzle['level']): BankPuzzle => ({
  id,
  level,
  puzzle: START,
  solution: START_SOLUTION,
  score: 0,
  hardest: '',
})

describe('saved games (one per level)', () => {
  beforeEach(() => {
    useGame.setState({ game: null, saved: {} })
    useStats.getState().reset()
  })

  it('starting another level keeps the first game in its slot; resume swaps back', () => {
    const s = useGame.getState()
    s.start(puzzle('e1', 'easy'))
    useGame.getState().tick(5000)
    useGame.getState().start(puzzle('m1', 'medium'))
    expect(useGame.getState().game?.id).toBe('m1')
    expect(useGame.getState().saved.easy?.elapsed).toBe(5000)
    useGame.getState().resume('easy')
    expect(useGame.getState().game?.id).toBe('e1')
    expect(useGame.getState().saved.medium?.id).toBe('m1')
    expect(useGame.getState().saved.easy).toBeUndefined()
  })

  it('a new game at the same level replaces that slot', () => {
    useGame.getState().start(puzzle('e1', 'easy'))
    useGame.getState().start(puzzle('m1', 'medium'))
    useGame.getState().start(puzzle('e2', 'easy'))
    expect(useGame.getState().game?.id).toBe('e2')
    expect(useGame.getState().saved.easy).toBeUndefined()
    expect(useGame.getState().saved.medium?.id).toBe('m1')
  })

  it('records games started, and a hint counts once per ladder', () => {
    useGame.getState().start(puzzle('e1', 'easy'))
    useGame.getState().hint()
    useGame.getState().hint()
    expect(useGame.getState().game?.hintsUsed).toBe(1)
    expect(useStats.getState().stats.levels.easy.started).toBe(1)
  })
})
