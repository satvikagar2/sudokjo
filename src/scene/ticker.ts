// Calls `tick` at most `fps` times a second on animation frames, and not at all while the tab is
// hidden (resumes on visibilitychange). Dependencies injected so it is testable without a browser.
export type TickerEnv = {
  raf: (cb: (now: number) => void) => number
  caf: (id: number) => void
  hidden: () => boolean
  onVisibility: (cb: () => void) => () => void
}

export const browserEnv = (): TickerEnv => ({
  raf: (cb) => requestAnimationFrame(cb),
  caf: (id) => cancelAnimationFrame(id),
  hidden: () => document.hidden,
  onVisibility: (cb) => {
    document.addEventListener('visibilitychange', cb)
    return () => document.removeEventListener('visibilitychange', cb)
  },
})

/** Starts ticking; returns stop(). */
export function startTicker(tick: () => void, fps: number, env: TickerEnv = browserEnv()): () => void {
  const every = 1000 / fps - 1 // 1 ms slack so 60 Hz frames land on a 30 fps grid
  let id = 0
  let last = -Infinity
  let running = false
  const frame = (now: number) => {
    if (now - last >= every) {
      last = now
      tick()
    }
    id = env.raf(frame)
  }
  const sync = () => {
    const want = !env.hidden()
    if (want && !running) {
      running = true
      id = env.raf(frame)
    } else if (!want && running) {
      running = false
      env.caf(id)
    }
  }
  const off = env.onVisibility(sync)
  sync()
  return () => {
    off()
    if (running) env.caf(id)
    running = false
  }
}
