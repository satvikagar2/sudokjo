// Pure helpers for board effects: who animates, and with what delay.
import { UNITS, colOf, rowOf } from '../engine/grid.ts'
import type { GameEvent } from './game.ts'

export const WORM_STAGGER_MS = 45
export const COMPLETE_STAGGER_MS = 45
export const REVEAL_STAGGER_MS = 28

/** Worm: each tile pops out high, tips toward the viewer, then bounces back down. */
export const WORM = { lift: 70, scale: 1.2, tiltX: -16, upMs: 150 } as const

/**
 * Puzzle solved: tiles launch in a wave from the last filled cell (nearest first), hang a beat, then
 * rain back down one by one with bouncy landings. Staggers are by rank so that no more than ~25
 * tiles are moving in any frame (tested).
 */
export const SOLVE = {
  lift: 90,
  scale: 1.25,
  launchStagger: 10,
  launchMs: 260,
  hangMs: 260,
  rainStagger: 22,
  fallMs: 240,
  landMs: 280, // squish + settle after touching down
} as const

export type SolveTimeline = { launch: number[]; rain: number[]; totalMs: number }

export function solveTimeline(origin: number): SolveTimeline {
  const dist = (i: number) => Math.hypot(rowOf(i) - rowOf(origin), colOf(i) - colOf(origin))
  const byDistance = Array.from({ length: 81 }, (_, i) => i).sort((a, b) => dist(a) - dist(b) || a - b)
  const launch = Array<number>(81).fill(0)
  byDistance.forEach((c, k) => (launch[c] = k * SOLVE.launchStagger))
  const allUp = 80 * SOLVE.launchStagger + SOLVE.launchMs + SOLVE.hangMs
  // rain in a scattered but fixed order (53 is coprime with 81, so this visits every cell once)
  const rain = Array<number>(81).fill(0)
  for (let k = 0; k < 81; k++) rain[(k * 53 + origin) % 81] = allUp + k * SOLVE.rainStagger
  return { launch, rain, totalMs: allUp + 80 * SOLVE.rainStagger + SOLVE.fallMs + SOLVE.landMs }
}

/** Length of the whole solve sequence (the same from any origin). */
export const SOLVE_TOTAL_MS = solveTimeline(0).totalMs

/** How many tiles are moving at time t (ms) — for the ≤ 25 budget test. */
export function movingAt(tl: SolveTimeline, t: number): number {
  let n = 0
  for (let i = 0; i < 81; i++) {
    const up = t >= tl.launch[i] && t < tl.launch[i] + SOLVE.launchMs
    const down = t >= tl.rain[i] && t < tl.rain[i] + SOLVE.fallMs + SOLVE.landMs
    if (up || down) n++
  }
  return n
}

/** Order a worm travels through a unit: rows/cols straight, boxes as a snake (→ ← →). */
export function unitPath(unit: number): number[] {
  const cells = [...UNITS[unit]]
  if (unit < 18) return cells
  return [...cells.slice(0, 3), ...cells.slice(3, 6).reverse(), ...cells.slice(6)]
}

/**
 * Per-cell delay (ms) for the "unit complete" worm; -1 = not in any completed unit.
 * The worm starts at the cell just filled and travels outward both ways along the path.
 * Several units at once run together (a cell in two of them takes the earlier delay).
 */
export function unitWaveDelays(units: { unit: number; origin: number }[]): number[] {
  const delays = Array<number>(81).fill(-1)
  for (const { unit, origin } of units) {
    const path = unitPath(unit)
    const o = Math.max(0, path.indexOf(origin))
    path.forEach((c, k) => {
      const d = Math.abs(k - o) * WORM_STAGGER_MS
      delays[c] = delays[c] < 0 ? d : Math.min(delays[c], d)
    })
  }
  return delays
}

/** Per-cell delay (ms) for the puzzle-complete wave, outward from the last cell. */
export function completeWaveDelays(origin: number): number[] {
  return Array.from({ length: 81 }, (_, i) =>
    Math.round(Math.hypot(rowOf(i) - rowOf(origin), colOf(i) - colOf(origin)) * COMPLETE_STAGGER_MS),
  )
}

/** Per-cell delay (ms) for revealed digits dropping in, in the order they were filled. */
export function revealDelays(cells: number[]): number[] {
  const delays = Array<number>(81).fill(-1)
  cells.forEach((c, k) => (delays[c] = k * REVEAL_STAGGER_MS))
  return delays
}

export type WaveKind = 'unit' | 'complete'

export type FxPlan = {
  press: number[]
  shake: number[]
  /** delays: worm start per cell (unit) or launch per cell (complete); rain only for complete */
  wave: { delays: number[]; kind: WaveKind; rain?: number[] } | null
  reveal: number[] | null
  /** cells whose digit the coach placed: ink-in instead of the drop-in */
  ink: number[]
  complete: boolean
}

export function planFx(events: GameEvent[]): FxPlan {
  const plan: FxPlan = { press: [], shake: [], wave: null, reveal: null, ink: [], complete: false }
  const units: { unit: number; origin: number }[] = []
  for (const e of events) {
    if (e.kind === 'press') plan.press.push(e.cell)
    else if (e.kind === 'conflict') plan.shake.push(e.cell)
    else if (e.kind === 'unit') units.push(e)
    else if (e.kind === 'reveal') plan.reveal = revealDelays(e.cells)
    else if (e.kind === 'ink') plan.ink.push(...e.cells)
    else if (e.kind === 'complete') {
      plan.complete = true
      const tl = solveTimeline(e.origin)
      plan.wave = { delays: tl.launch, kind: 'complete', rain: tl.rain }
    }
  }
  if (!plan.wave && units.length > 0) plan.wave = { delays: unitWaveDelays(units), kind: 'unit' }
  return plan
}
