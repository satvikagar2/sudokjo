// Render smoke test (no DOM needed): server-render the screens to catch render-time errors and
// check the board's accessible structure.
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import bank from '../../public/puzzles.json'
import { START, START_SOLUTION } from '../engine/fixtures.ts'
import type { BankPuzzle } from '../state/game.ts'
import { useGame } from '../state/gameStore.ts'
import { GameScreen } from './GameScreen.tsx'
import { StatsScreen } from './StatsScreen.tsx'
import { useHintView } from './hintView.ts'
import { HomeScreen } from './HomeScreen.tsx'
import { LearnScreen } from './LearnScreen.tsx'

// Server rendering reads a store's *initial* state object; copy the live state onto it (test only).
const render = (el: Parameters<typeof renderToString>[0]) => {
  Object.assign(useGame.getInitialState(), useGame.getState())
  Object.assign(useHintView.getInitialState(), useHintView.getState())
  return renderToString(el)
}

describe('render smoke', () => {
  it('game screen renders an accessible 81-cell grid, pad and tools', () => {
    useGame.getState().start({ id: 's', level: 'medium', puzzle: START, solution: START_SOLUTION, score: 0, hardest: '' })
    useGame.getState().select(0)
    useGame.getState().input(4, true)
    const html = render(createElement(GameScreen, { onHome: () => {} }))
    expect(html.match(/role="gridcell"/g)).toHaveLength(81)
    expect(html.match(/role="row"/g)).toHaveLength(9)
    expect(html).toContain('aria-label="r1c6, 1"') // a given
    expect(html).toContain('aria-label="r1c1, empty, notes 4"')
    expect(html).toContain('Enter 9,')
    expect(html).toContain('Stuck? Ask for a hint')
    for (const chip of ['Hint', 'Why?', 'How do I choose?', 'Check my work']) expect(html).toContain(chip)
  })

  it('hint level 3 lifts roles and the coach shows the show-level text', () => {
    const s = useGame.getState()
    s.hint()
    s.hint()
    s.hint()
    const html = render(createElement(GameScreen, {}))
    expect(html).toContain('data-role=')
    expect(html).toMatch(/3(<!-- -->)? · (<!-- -->)?See/) // SSR splits text nodes with comments
  })

  it('home screen renders four levels and resume', () => {
    const html = render(
      createElement(HomeScreen, {
        bank: bank as BankPuzzle[],
        error: false,
        onRetry: () => {},
        onPick: () => {},
        onResume: () => {},
        onStats: () => {},
      }),
    )
    for (const name of ['Easy', 'Medium', 'Hard', 'Expert']) expect(html).toContain(`New ${name} game`)
    expect(html).toContain('Resume')
    expect(html).toContain('0 / 40 solved')
  })

  it('learn screen renders one card per technique with an example and Practise', () => {
    const html = render(createElement(LearnScreen, { bank: bank as BankPuzzle[], onHome: () => {}, onPractise: () => {} }))
    expect(html.match(/class="learn-card coach-paper"/g)).toHaveLength(12)
    expect(html.match(/class="mini"/g)).toHaveLength(12)
    expect(html.match(/Practise this/g)).toHaveLength(12)
    expect(html).toContain('swordfish')
  })

  it('stats screen renders levels, streak and the technique seals', () => {
    const html = render(createElement(StatsScreen, { onHome: () => {} }))
    expect(html).toContain('day streak')
    expect(html).toContain('XY-wing')
    expect(html).toContain('Export')
  })
})
