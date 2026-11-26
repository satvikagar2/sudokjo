// Game clock: ticks once a second while playing and the tab is visible.
import { useEffect } from 'react'
import { useGame } from '../state/gameStore.ts'
import { formatTime } from './time.ts'

export function Timer() {
  const elapsed = useGame((s) => s.game?.elapsed ?? 0)
  const playing = useGame((s) => s.game?.status === 'playing')
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') useGame.getState().tick(1000)
    }, 1000)
    return () => clearInterval(id)
  }, [playing])
  return (
    <span className="timer" role="timer" aria-label={`Time ${formatTime(elapsed)}`}>
      {formatTime(elapsed)}
    </span>
  )
}
