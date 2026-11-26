// App shell: home ↔ game · stats · learn. The bank loads in the background; a saved game can be resumed.
import { MotionConfig } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import './App.css'
import type { Level } from './engine/types.ts'
import { loadBank, pickPuzzle } from './state/bank.ts'
import type { BankPuzzle } from './state/game.ts'
import { Backdrop } from './ui/Backdrop.tsx'
import { useGame } from './state/gameStore.ts'
import { useProgress } from './state/progressStore.ts'
import { GameScreen } from './ui/GameScreen.tsx'
import { HomeScreen } from './ui/HomeScreen.tsx'
import { LearnScreen } from './ui/LearnScreen.tsx'
import { StatsScreen } from './ui/StatsScreen.tsx'

export function App() {
  const [screen, setScreen] = useState<'home' | 'game' | 'stats' | 'learn'>('home')
  const [bank, setBank] = useState<BankPuzzle[] | null>(null)
  const [error, setError] = useState(false)
  const hasGame = useGame((s) => s.game !== null)

  const fetchBank = useCallback(() => {
    setError(false)
    loadBank().then(setBank, () => setError(true))
  }, [])
  useEffect(fetchBank, [fetchBank])

  const play = (p: BankPuzzle) => {
    useGame.getState().start(p)
    setScreen('game')
    window.scrollTo(0, 0)
  }
  const pick = (level: Level) => {
    if (!bank) return
    const avoid = useGame.getState().game?.id
    const p = pickPuzzle(bank, level, useProgress.getState().solved, Math.random, avoid)
    if (p) play(p)
  }

  return (
    <MotionConfig reducedMotion="user">
      <Backdrop />
      <div className="app">
        {screen === 'game' && hasGame ? (
          <GameScreen
            onHome={() => {
              useGame.getState().setPaused(true)
              setScreen('home')
            }}
            onNext={bank ? () => pick(useGame.getState().game?.level ?? 'easy') : undefined}
          />
        ) : screen === 'stats' ? (
          <StatsScreen onHome={() => setScreen('home')} />
        ) : screen === 'learn' ? (
          <LearnScreen bank={bank} onHome={() => setScreen('home')} onPractise={play} />
        ) : (
          <HomeScreen
            bank={bank}
            error={error}
            onRetry={fetchBank}
            onPick={pick}
            onResume={(level) => {
              useGame.getState().resume(level)
              useGame.getState().setPaused(false)
              setScreen('game')
              window.scrollTo(0, 0)
            }}
            onStats={() => setScreen('stats')}
            onLearn={() => {
              setScreen('learn')
              window.scrollTo(0, 0)
            }}
          />
        )}
      </div>
    </MotionConfig>
  )
}
