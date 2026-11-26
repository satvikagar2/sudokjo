// "Practise this" on the Learn screen: a bank puzzle whose logical solve uses the technique
// (index from scripts/gen-examples.ts), preferring ones not solved yet and not the one on screen.
import practice from '../engine/practice.json'
import type { TechniqueId } from '../engine/types.ts'
import type { BankPuzzle } from './game.ts'

const INDEX = practice as Partial<Record<TechniqueId, string[]>>

export const practiceIds = (id: TechniqueId): string[] => INDEX[id] ?? []

export function practicePuzzle(
  bank: readonly BankPuzzle[],
  id: TechniqueId,
  solved: Record<string, unknown>,
  avoid?: string,
): BankPuzzle | null {
  const byId = new Map(bank.map((p) => [p.id, p]))
  const all = practiceIds(id).flatMap((pid) => byId.get(pid) ?? [])
  return all.find((p) => !(p.id in solved) && p.id !== avoid) ?? all.find((p) => p.id !== avoid) ?? all[0] ?? null
}
