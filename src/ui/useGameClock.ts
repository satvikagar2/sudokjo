// Drives the game clock while the game screen is up, and pauses it automatically when the tab is
// hidden or the window loses focus. Going home pauses too (App's onHome; not an unmount cleanup,
// which StrictMode would fire on mount).
import { useEffect } from 'react'
import { useGame } from '../state/gameStore.ts'

export function useGameClock(): void {
  useEffect(() => {
    const s = () => useGame.getState()
    s().clockTick() // first reading: starts measuring from now
    const id = setInterval(() => s().clockTick(), 1000)
    const pause = () => s().setPaused(true)
    const onVisibility = () => document.visibilityState === 'hidden' && pause()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', pause)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('blur', pause)
    }
  }, [])
}
