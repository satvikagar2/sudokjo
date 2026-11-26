// Game clock maths. Only elapsed play time is stored; readings come from a monotonic clock
// (performance.now) and are never persisted, so reloads, sleep and long stalls can't inflate it.

/** Longest gap between two ticks that still counts as play (a tick normally comes every second). */
export const MAX_TICK_GAP_MS = 4000

/**
 * Play time to add between two monotonic readings. Gaps longer than `maxGap` (laptop asleep,
 * tab frozen) add nothing: the clock simply resumes from where it was.
 */
export function playDelta(last: number, now: number, maxGap = MAX_TICK_GAP_MS): number {
  const d = now - last
  return d > 0 && d <= maxGap ? d : 0
}

export type Clock = { elapsed: number; last: number | null }

/** Start (or resume) measuring from `now`; elapsed is unchanged. */
export const startClock = (c: Clock, now: number): Clock => ({ ...c, last: now })

/** Stop measuring (pause); the time up to `now` is kept. */
export const stopClock = (c: Clock, now: number): Clock =>
  c.last === null ? c : { elapsed: c.elapsed + playDelta(c.last, now), last: null }

/** Add the time since the last reading. Paused clocks don't move. */
export const readClock = (c: Clock, now: number): Clock =>
  c.last === null ? c : { elapsed: c.elapsed + playDelta(c.last, now), last: now }
