import { beforeEach, describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from '../engine/fixtures.ts'
import { renderText } from '../engine/markup.ts'
import { parseCell } from '../engine/notation.ts'
import { askCheck, askChoose, askHint, askWhy, explainPicked } from './coachActions.ts'
import { notesFor, useCoach } from './coachStore.ts'
import { useGame } from './gameStore.ts'
import { useStats } from './statsStore.ts'

const visible = () => notesFor(useCoach.getState().notes, useGame.getState().game?.entries)
const text = (kind: string) => renderText(visible().find((n) => n.kind === kind)?.markup ?? '', 'short')

beforeEach(() => {
  useStats.getState().reset()
  useCoach.getState().clear()
  useGame.getState().start({ id: 'c', level: 'medium', puzzle: START, solution: START_SOLUTION, score: 0, hardest: '' })
})

describe('coach chips', () => {
  it('Hint walks the ladder; reaching level 2 records one coached technique (seal)', () => {
    askHint()
    expect(useGame.getState().game?.hintLevel).toBe(1)
    expect(Object.keys(useStats.getState().stats.techniques)).toHaveLength(0)
    askHint()
    expect(useGame.getState().game?.hintLevel).toBe(2)
    const t = useStats.getState().stats.techniques
    expect(Object.values(t).map((x) => x?.uses)).toEqual([1])
    askHint()
    askHint()
    expect(useGame.getState().game?.hintLevel).toBe(4)
    const before = useGame.getState().game!.entries.filter(Boolean).length
    askHint() // level 4: applies the step
    const g = useGame.getState().game!
    expect(g.hintLevel).toBe(0)
    expect(g.entries.filter(Boolean).length + g.coachElims.filter(Boolean).length).toBeGreaterThan(before)
  })

  it('Why? jumps to the reason, then explains the idea', () => {
    askWhy()
    expect(useGame.getState().game?.hintLevel).toBe(2)
    askWhy()
    expect(visible().map((n) => n.kind)).toEqual(['idea'])
    expect(visible()[0].after).toBe(2)
  })

  it('Check my work: region first, the cell when asked again; a new digit starts over', () => {
    const s = useGame.getState()
    s.select(parseCell('r1c2'))
    s.input(5) // wrong: solution is 6
    askCheck()
    expect(text('check')).toMatch(/One of your digits is wrong, in box 1/)
    expect(visible()[0].cells).toEqual([])
    askCheck()
    expect(text('check')).toBe('This digit is wrong: r1c2.')
    expect(visible()).toHaveLength(1) // the newer check replaces the older one
    s.select(parseCell('r1c1'))
    s.input(4)
    expect(visible()).toHaveLength(0) // notes belong to the board they were about
    askCheck()
    expect(text('check')).toMatch(/One of your digits is wrong/)
  })

  it('How do I choose? picks cells, then explains them with explainCells', () => {
    useGame.getState().select(parseCell('r1c1'))
    askChoose()
    expect(useCoach.getState()).toMatchObject({ picking: true, picked: [parseCell('r1c1')] })
    useCoach.getState().togglePick(parseCell('r1c2'))
    explainPicked()
    expect(useCoach.getState().picking).toBe(false)
    expect(visible().map((n) => n.kind)).toEqual(['choose'])
    expect(text('choose').length).toBeGreaterThan(10)
  })
})
