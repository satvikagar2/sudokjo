// Pure helpers for board effects: who animates, and with what delay.
import { UNITS, colOf, rowOf } from '../engine/grid.ts'
import type { GameEvent } from './game.ts'

export const WORM_STAGGER_MS = 45
export const COMPLETE_STAGGER_MS = 45
export const REVEAL_STAGGER_MS = 28

/** Lift (px) and scale for each wave kind. */
export const WAVE = {
  unit: { lift: 28, scale: 1.12 },
  complete: { lift: 22, scale: 1.08 },
} as const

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

export type WaveKind = keyof typeof WAVE

export type FxPlan = {
  press: number[]
  shake: number[]
  wave: { delays: number[]; kind: WaveKind } | null
  reveal: number[] | null
  complete: boolean
}

export function planFx(events: GameEvent[]): FxPlan {
  const plan: FxPlan = { press: [], shake: [], wave: null, reveal: null, complete: false }
  const units: { unit: number; origin: number }[] = []
  for (const e of events) {
    if (e.kind === 'press') plan.press.push(e.cell)
    else if (e.kind === 'conflict') plan.shake.push(e.cell)
    else if (e.kind === 'unit') units.push(e)
    else if (e.kind === 'reveal') plan.reveal = revealDelays(e.cells)
    else if (e.kind === 'complete') {
      plan.complete = true
      plan.wave = { delays: completeWaveDelays(e.origin), kind: 'complete' }
    }
  }
  if (!plan.wave && units.length > 0) plan.wave = { delays: unitWaveDelays(units), kind: 'unit' }
  return plan
}
