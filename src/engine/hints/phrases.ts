// Small phrasing helpers shared by hint templates.
import { mCells, mRegions, mTerm } from '../markup.ts'
import { listWords } from '../notation.ts'
import type { CellDigit, Focus, Role, Step, TechniqueId } from '../types.ts'

/** Capitalise a sentence start. Markup tokens are left alone: the renderer capitalises them. */
export const cap = (s: string): string =>
  s.startsWith('[[') ? s : s.charAt(0).toUpperCase() + s.slice(1)

/** "the digit 4" / "the digits 2 and 7". */
export const theDigits = (ds: readonly number[]): string =>
  ds.length === 1 ? `the digit ${ds[0]}` : `the digits ${listWords(ds.map(String))}`

/** "4" / "2 and 7" / "2 or 7" with a custom joiner. */
export const digitWords = (ds: readonly number[], joiner = 'and'): string => {
  const w = ds.map(String)
  if (w.length <= 1) return w.join('')
  return `${w.slice(0, -1).join(', ')} ${joiner} ${w[w.length - 1]}`
}

export const regions = (fs: readonly Focus[]): string => mRegions(fs)

/** Cells with a given role, in step order. */
export const withRole = (step: Step, role: Role): number[] =>
  step.roles.filter((r) => r.role === role).map((r) => r.cell)

/** "Place 4 in r2c9." */
export const placeText = (ps: readonly CellDigit[]): string =>
  ps.map((p) => `Place ${p.digit} in ${mCells([p.cell])}.`).join(' ')

/**
 * Eliminations grouped so cells losing the same digits share a sentence:
 * "Remove 2 and 7 from r1c3, r1c4 and r2c1."
 */
export function removeText(es: readonly CellDigit[]): string {
  const byCell = new Map<number, number[]>()
  for (const e of es) byCell.set(e.cell, [...(byCell.get(e.cell) ?? []), e.digit])
  const byDigits = new Map<string, { digits: number[]; cells: number[] }>()
  for (const [cell, ds] of byCell) {
    const sorted = [...ds].sort((a, b) => a - b)
    const key = sorted.join(',')
    const g = byDigits.get(key) ?? { digits: sorted, cells: [] }
    g.cells.push(cell)
    byDigits.set(key, g)
  }
  return [...byDigits.values()]
    .map((g) => `Remove ${digitWords(g.digits)} from ${mCells(g.cells.sort((a, b) => a - b))}.`)
    .join(' ')
}

/** Full answer for any step. */
export const answerText = (step: Step): string =>
  [placeText(step.placements), removeText(step.eliminations)].filter(Boolean).join(' ')

/** "**hidden single**" — the technique name, bolded the one time it is introduced (level 2), and a
 * glossary term (tappable in the coach). */
export const named = (id: TechniqueId, name: string): string => mTerm(id, `**${name}**`)

/** A glossary word in running text: "candidate", "unit", … (tappable in the coach). */
export const term = (id: 'candidate' | 'notes' | 'peer' | 'unit' | 'single', text: string): string => mTerm(id, text)
