// App shell. (Step 1: board only, on the START puzzle. Home + persistence come next.)
import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import './App.css'
import { START, START_SOLUTION } from './engine/fixtures.ts'
import { useGame } from './state/gameStore.ts'
import { Board } from './ui/Board.tsx'

const DEMO = { id: 'start', level: 'medium' as const, puzzle: START, solution: START_SOLUTION, score: 0, hardest: '' }

export function App() {
  const hasGame = useGame((s) => s.game !== null)
  useEffect(() => {
    if (!useGame.getState().game) useGame.getState().start(DEMO)
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <main className="app">{hasGame && <Board />}</main>
    </MotionConfig>
  )
}
