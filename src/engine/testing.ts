// Test-only helpers for building hand-made candidate grids. Not imported by app code.
import { UNITS } from './grid.ts'
import { cellName, parseCell } from './notation.ts'
import { blankState } from './state.ts'
import { LADDER } from './techniques/index.ts'
import type { CellDigit, EngineState, Step } from './types.ts'

export type Draft = { grid: Uint8Array; cands: Uint16Array; solution: null }

/** Mutable empty state with every candidate open. */
export function draft(): Draft {
  const s = blankState()
  return { grid: Uint8Array.from(s.grid), cands: Uint16Array.from(s.cands), solution: null }
}

const toCell = (c: number | string): number => (typeof c === 'string' ? parseCell(c) : c)

/** Set the cells' candidates to exactly `digits`. */
export function only(s: Draft, cells: (number | string)[], digits: number[]): void {
  const m = digits.reduce((a, d) => a | (1 << d), 0)
  for (const c of cells) s.cands[toCell(c)] = m
}

/** Remove `digits` from the cells' candidates. */
export function strip(s: Draft, cells: (number | string)[], digits: number[]): void {
  const m = digits.reduce((a, d) => a | (1 << d), 0)
  for (const c of cells) s.cands[toCell(c)] &= ~m
}

/** 1-based unit cells. */
export const row = (r: number): number[] => [...UNITS[r - 1]]
export const col = (c: number): number[] => [...UNITS[9 + c - 1]]
export const box = (b: number): number[] => [...UNITS[18 + b - 1]]

/** `except(row(2), 'r2c3', 'r2c7')` → row 2 without those cells. */
export const except = (cells: number[], ...drop: (number | string)[]): number[] => {
  const d = new Set(drop.map(toCell))
  return cells.filter((c) => !d.has(c))
}

/** "r1c2-8" strings, sorted — readable assertions. */
export const fmt = (list: readonly CellDigit[]): string[] =>
  list.map((e) => `${cellName(e.cell)}-${e.digit}`).sort()

/** Every combination of cells × digits as "r#c#-d", sorted. */
export const expectAll = (cells: (number | string)[], digits: number[]): string[] =>
  cells.flatMap((c) => digits.map((d) => `${cellName(toCell(c))}-${d}`)).sort()

export const asState = (s: Draft): EngineState => s

/** Id of the easiest ladder rung that fires — proves a grid "needs exactly" that technique. */
export function easiest(s: EngineState): string {
  for (const rung of LADDER) if (rung.find(s)) return rung.id
  return 'none'
}

export const rolesOf = (step: Step, role: string): string[] =>
  step.roles.filter((r) => r.role === role).map((r) => cellName(r.cell))
