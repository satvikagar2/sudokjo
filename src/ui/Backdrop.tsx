// Loads the 3D room (scene/Scene.tsx, its own chunk with three.js) only after the first paint and
// when the browser is idle, so the board never waits on it. None with reduced motion. If the chunk
// can't load (offline, old build) it quietly renders nothing.
import { useReducedMotion } from 'motion/react'
import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react'

const Scene = lazy<ComponentType>(() =>
  import('../scene/Scene.tsx').then(
    (m) => ({ default: m.Scene }),
    () => ({ default: () => null }),
  ),
)

type IdleWindow = { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }

export function Backdrop() {
  const reduced = useReducedMotion() ?? false
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (reduced) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const go = () => setReady(true)
    // two frames: the app has painted; then idle (Safari: a short timeout instead)
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const idle = (window as IdleWindow).requestIdleCallback
        if (idle) idle(go, { timeout: 2000 })
        else timer = setTimeout(go, 400)
      }),
    )
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [reduced])
  if (reduced || !ready) return null
  return (
    <Suspense fallback={null}>
      <Scene />
    </Suspense>
  )
}
