// Spreads many small jobs over animation frames: at most PER_FRAME per frame, lowest key first.
// Used to start the 81 solve-wave animations without one 50 ms frame (Motion's animate() costs
// ~0.5 ms per call). Jobs get the time they waited so they can shorten their own delay.
export const PER_FRAME = 12

type Job = { key: number; queued: number; run: (waitedMs: number) => void; cancelled: boolean }

const queue: Job[] = []
let scheduled = false

const raf = (fn: () => void) =>
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(fn) : setTimeout(fn, 16)

function flush(): void {
  scheduled = false
  const now = performance.now()
  let n = 0
  while (queue.length && n < PER_FRAME) {
    const job = queue.shift()!
    if (job.cancelled) continue
    job.run(now - job.queued)
    n++
  }
  if (queue.length) schedule()
}

function schedule(): void {
  if (scheduled) return
  scheduled = true
  raf(flush)
}

/** Queue a job; returns a cancel function. Jobs with a lower key run first. */
export function inFrames(key: number, run: (waitedMs: number) => void): () => void {
  const job: Job = { key, queued: performance.now(), run, cancelled: false }
  let k = queue.length
  while (k > 0 && queue[k - 1].key > key) k--
  queue.splice(k, 0, job)
  schedule()
  return () => {
    job.cancelled = true
  }
}
