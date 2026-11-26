// Game clock display. The clock itself runs in useGameClock (so it ticks even when hidden).
import { useGame } from '../state/gameStore.ts'
import { formatTime } from './time.ts'

export function Timer() {
  const elapsed = useGame((s) => s.game?.elapsed ?? 0)
  return (
    <span className="timer" role="timer" aria-label={`Time ${formatTime(elapsed)}`}>
      {formatTime(elapsed)}
    </span>
  )
}
