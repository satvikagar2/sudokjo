// Pure helpers for board effects: who animates, and with what delay.
import { UNITS, colOf, rowOf } from '../engine/grid.ts'
import type { GameEvent } from './game.ts'

export const UNIT_STAGGER_MS = 28
export const COMPLETE_STAGGER_MS = 45

/** Per-cell delay (ms) for the "unit complete" wave; -1 = not in any completed unit. */
export function unitWaveDelays(units: { unit: number; origin: number }[]): number[] {
  const delays = Array<number>(81).fill(-1)
  for (const { unit, origin } of units) {
    const cells = UNITS[unit]
    const o = cells.indexOf(origin)
    cells.forEach((c, k) => {
      const d = Math.abs(k - o) * UNIT_STAGGER_MS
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

export type FxPlan = {
  press: number[]
  shake: number[]
  wave: { delays: number[]; lift: number } | null
  complete: boolean
}

export function planFx(events: GameEvent[]): FxPlan {
  const plan: FxPlan = { press: [], shake: [], wave: null, complete: false }
  const units: { unit: number; origin: number }[] = []
  for (const e of events) {
    if (e.kind === 'press') plan.press.push(e.cell)
    else if (e.kind === 'conflict') plan.shake.push(e.cell)
    else if (e.kind === 'unit') units.push(e)
    else if (e.kind === 'complete') {
      plan.complete = true
      plan.wave = { delays: completeWaveDelays(e.origin), lift: 22 }
    }
  }
  if (!plan.wave && units.length > 0) plan.wave = { delays: unitWaveDelays(units), lift: 10 }
  return plan
}
