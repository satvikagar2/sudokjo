// Resting tilt → nearly flat while the player is active → back after 4 s idle → flat when solved.
import { useEffect, useRef, useState } from 'react'
import { useGame } from '../state/gameStore.ts'
import { useProgress } from '../state/progressStore.ts'
import { TILT } from './tilt.ts'
import { useMediaQuery } from './useMediaQuery.ts'
import { useSprings } from './motion.ts'

export function useTilt(): { angle: number; won: boolean } {
  const phone = useMediaQuery(TILT.phoneQuery)
  const { reduced } = useSprings()
  const won = useGame((s) => s.game?.status === 'won')
  const enabled = useProgress((s) => s.settings.tilt)
  // Any selection move, entry, undo or redo counts as activity.
  const activity = useGame((s) =>
    s.game ? `${s.game.selected}|${s.game.past.length}|${s.game.future.length}|${s.game.noteMode}` : '',
  )
  const [engaged, setEngaged] = useState(false)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setEngaged(true)
    const t = setTimeout(() => setEngaged(false), TILT.idleMs)
    return () => clearTimeout(t)
  }, [activity])

  const angle = !enabled || phone || reduced || won ? 0 : engaged ? TILT.engaged : TILT.rest
  return { angle, won }
}
