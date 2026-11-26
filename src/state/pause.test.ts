import { beforeEach, describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from '../engine/fixtures.ts'
import { useGame } from './gameStore.ts'

describe('pause', () => {
  beforeEach(() => {
    useGame.setState({ game: null, saved: {}, paused: false, clockLast: null })
    useGame.getState().start({ id: 'p', level: 'easy', puzzle: START, solution: START_SOLUTION, score: 0, hardest: '' })
  })

  it('the clock runs, stops while paused, and continues exactly on resume', () => {
    const s = () => useGame.getState()
    s().clockTick(0)
    s().clockTick(1000)
    s().clockTick(2000)
    s().setPaused(true, 2500)
    expect(s().game?.elapsed).toBe(2500)
    s().clockTick(50_000)
    expect(s().game?.elapsed).toBe(2500)
    s().setPaused(false, 90_000)
    s().clockTick(91_000)
    expect(s().game?.elapsed).toBe(3500)
  })

  it('nothing on the board changes while paused', () => {
    const s = () => useGame.getState()
    const empty = START.indexOf('.')
    s().select(empty)
    s().setPaused(true)
    s().input(Number(START_SOLUTION[empty]))
    s().hint()
    s().select(0)
    expect(s().game?.entries[empty]).toBe(0)
    expect(s().game?.hintLevel).toBe(0)
    expect(s().game?.selected).toBe(empty)
    s().setPaused(false)
    s().input(Number(START_SOLUTION[empty]))
    expect(s().game?.entries[empty]).toBe(Number(START_SOLUTION[empty]))
  })
})
