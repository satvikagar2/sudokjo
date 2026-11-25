// Shared helpers for technique finders.
import { UNITS } from '../grid.ts'
import type { CellDigit, EngineState, Role, Step, TechniqueId } from '../types.ts'

export function makeStep(technique: TechniqueId, p: Partial<Omit<Step, 'technique'>>): Step {
  return {
    technique,
    placements: p.placements ?? [],
    eliminations: p.eliminations ?? [],
    focus: p.focus ?? [],
    digits: p.digits ?? [],
    roles: p.roles ?? [],
  }
}

/** Empty cells of unit `u` that still allow digit d. */
export function cellsWithDigit(s: EngineState, u: number, d: number): number[] {
  const b = 1 << d
  return UNITS[u].filter((i) => s.grid[i] === 0 && (s.cands[i] & b) !== 0)
}

/** Empty cells of unit `u`. */
export const emptyCells = (s: EngineState, u: number): number[] =>
  UNITS[u].filter((i) => s.grid[i] === 0)

/** True if digit d is already placed in unit `u`. */
export const unitHasDigit = (s: EngineState, u: number, d: number): boolean =>
  UNITS[u].some((i) => s.grid[i] === d)

/** Sort by cell then digit, drop duplicates. */
export function tidy(list: CellDigit[]): CellDigit[] {
  const seen = new Set<number>()
  const out: CellDigit[] = []
  for (const e of list) {
    const k = e.cell * 10 + e.digit
    if (!seen.has(k)) {
      seen.add(k)
      out.push(e)
    }
  }
  return out.sort((a, b) => a.cell - b.cell || a.digit - b.digit)
}

/** Roles list: sources/bases first, then targets; a cell keeps its first role. */
export function roles(groups: [Role, readonly number[]][]): { cell: number; role: Role }[] {
  const seen = new Set<number>()
  const out: { cell: number; role: Role }[] = []
  for (const [role, cells] of groups)
    for (const cell of cells)
      if (!seen.has(cell)) {
        seen.add(cell)
        out.push({ cell, role })
      }
  return out
}

/** Distinct cells of a CellDigit list, ascending. */
export const cellsOf = (list: readonly CellDigit[]): number[] =>
  [...new Set(list.map((e) => e.cell))].sort((a, b) => a - b)

/** All k-element combinations of `items`, in lexicographic order. */
export function* combinations<T>(items: readonly T[], k: number): Generator<T[]> {
  const n = items.length
  if (k > n || k <= 0) return
  const idx = Array.from({ length: k }, (_, i) => i)
  while (true) {
    yield idx.map((i) => items[i])
    let i = k - 1
    while (i >= 0 && idx[i] === n - k + i) i--
    if (i < 0) return
    idx[i]++
    for (let j = i + 1; j < k; j++) idx[j] = idx[j - 1] + 1
  }
}
