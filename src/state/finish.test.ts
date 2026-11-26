import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from '../engine/fixtures.ts'
import { boxOf } from '../engine/grid.ts'
import { FINISH_MAX_EMPTY, canFinish, finishPlan } from './finish.ts'
import { newGame, type GameState } from './game.ts'

const empties = [...START].flatMap((ch, i) => (ch === '.' ? [i] : []))
const sol = (i: number) => Number(START_SOLUTION[i])
/** START with every empty cell filled correctly except `leave`. */
function nearlyDone(leave: number[], wrong?: number): GameState {
  const g = newGame({ id: 'f', level: 'easy', puzzle: START, solution: START_SOLUTION, score: 0, hardest: '' })
  const entries = g.entries.map((_, i) => (START[i] === '.' && !leave.includes(i) ? sol(i) : 0))
  if (wrong !== undefined) entries[wrong] = sol(wrong) === 9 ? 1 : sol(wrong) + 1
  return { ...g, entries }
}

describe('Finish button rule', () => {
  it(`is offered with ≤ ${FINISH_MAX_EMPTY} empty cells that singles can fill`, () => {
    const g = nearlyDone(empties.slice(0, FINISH_MAX_EMPTY))
    expect(canFinish(g)).toBe(true)
    const plan = finishPlan(g)!
    expect(plan.map((p) => p.cell).sort((a, b) => a - b)).toEqual(empties.slice(0, FINISH_MAX_EMPTY))
    for (const p of plan) expect(p.digit).toBe(sol(p.cell))
  })

  it(`is not offered with ${FINISH_MAX_EMPTY + 1} empty cells`, () => {
    expect(canFinish(nearlyDone(empties.slice(0, FINISH_MAX_EMPTY + 1)))).toBe(false)
  })

  it('is hidden while any entry is wrong', () => {
    const leave = empties.slice(0, 3)
    expect(canFinish(nearlyDone(leave, empties[10]))).toBe(false)
  })

  it('is not offered when singles alone get stuck', () => {
    // two rows of one band, two columns in different boxes, digits swapping (a b / b a):
    // with only those four cells empty, no single applies anywhere
    let rect: number[] | null = null
    for (let r1 = 0; r1 < 9 && !rect; r1++)
      for (let r2 = r1 + 1; r2 < 9 && !rect; r2++) {
        if (Math.floor(r1 / 3) !== Math.floor(r2 / 3)) continue
        for (let c1 = 0; c1 < 9 && !rect; c1++)
          for (let c2 = c1 + 1; c2 < 9 && !rect; c2++) {
            const [a, b, c, d] = [r1 * 9 + c1, r1 * 9 + c2, r2 * 9 + c1, r2 * 9 + c2]
            if (boxOf(a) === boxOf(b)) continue
            if (sol(a) === sol(d) && sol(b) === sol(c)) rect = [a, b, c, d]
          }
      }
    expect(rect).not.toBeNull()
    const g = nearlyDone([])
    const entries = g.entries.map((d, i) => (rect!.includes(i) ? 0 : d))
    const givens = [...g.givens].map((ch, i) => (rect!.includes(i) ? '.' : ch)).join('')
    expect(canFinish({ ...g, givens, entries })).toBe(false)
  })

  it('is not offered once the game is over', () => {
    expect(canFinish({ ...nearlyDone(empties.slice(0, 2)), status: 'won' })).toBe(false)
  })
})

describe('Finish (store)', () => {
  it('fills the rest one by one and counts as a normal win', async () => {
    const { vi } = await import('vitest')
    const { useGame } = await import('./gameStore.ts')
    const { useStats } = await import('./statsStore.ts')
    vi.useFakeTimers()
    useStats.getState().reset()
    const leave = empties.slice(0, 4)
    useGame.setState({ game: nearlyDone(leave), saved: {}, paused: false, finishing: false })
    useGame.getState().finish()
    expect(useGame.getState().finishing).toBe(true)
    useGame.getState().input(1) // other input waits while finishing
    vi.advanceTimersByTime(3 * 120 + 5)
    const g = useGame.getState().game!
    expect(g.status).toBe('won')
    expect(g.revealed).toBe(false)
    expect(useGame.getState().finishing).toBe(false)
    vi.runAllTimers() // deferred stats recording
    expect(useStats.getState().stats.levels.easy.finished).toBe(1)
    vi.useRealTimers()
  })
})
