// Puzzle bank: fetched once from public/puzzles.json (not bundled), then cached.
import type { Level } from '../engine/types.ts'
import type { BankPuzzle } from './game.ts'

let cache: Promise<BankPuzzle[]> | null = null

export function loadBank(): Promise<BankPuzzle[]> {
  cache ??= fetch(`${import.meta.env.BASE_URL}puzzles.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`puzzles.json: ${r.status}`)
      return r.json() as Promise<BankPuzzle[]>
    })
    .catch((e: unknown) => {
      cache = null // allow retry
      throw e
    })
  return cache
}

/** Random puzzle of a level, preferring ones not solved yet and never the one just played. */
export function pickPuzzle(
  bank: readonly BankPuzzle[],
  level: Level,
  solved: Record<string, unknown>,
  random: () => number,
  avoid?: string,
): BankPuzzle | null {
  const all = bank.filter((p) => p.level === level)
  const fresh = all.filter((p) => !(p.id in solved) && p.id !== avoid)
  const pool = fresh.length > 0 ? fresh : all.filter((p) => p.id !== avoid)
  const from = pool.length > 0 ? pool : all
  return from.length > 0 ? from[Math.floor(random() * from.length)] : null
}

export const countSolved = (bank: readonly BankPuzzle[], level: Level, solved: Record<string, unknown>) =>
  bank.filter((p) => p.level === level && p.id in solved).length
