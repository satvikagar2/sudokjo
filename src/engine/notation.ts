// User-facing notation: 1-based r#c#, boxes 1–9 left-to-right, top-to-bottom.
import { boxOf, colOf, rowOf } from './grid.ts'
import type { Focus } from './types.ts'

/** 0-based cell → "r1c1". */
export const cellName = (i: number): string => `r${rowOf(i) + 1}c${colOf(i) + 1}`

/** 1-based row/col → 0-based cell index. */
export function cellAt(r: number, c: number): number {
  if (r < 1 || r > 9 || c < 1 || c > 9) throw new Error(`bad r${r}c${c}`)
  return (r - 1) * 9 + (c - 1)
}

/** "r3c5" (case-insensitive) → 0-based cell index. */
export function parseCell(s: string): number {
  const m = /^r([1-9])c([1-9])$/i.exec(s.trim())
  if (!m) throw new Error(`bad cell '${s}'`)
  return cellAt(Number(m[1]), Number(m[2]))
}

/** 1-based box number of a cell. */
export const boxNumber = (i: number): number => boxOf(i) + 1

/** Focus → "row 3" / "column 3" / "box 3". */
export function focusName(f: Focus): string {
  const word = f.kind === 'row' ? 'row' : f.kind === 'col' ? 'column' : 'box'
  return `${word} ${f.index + 1}`
}

/** ["r1c2", "r3c8"] → "r1c2 and r3c8"; three or more use commas. */
export function listWords(items: readonly string[]): string {
  if (items.length <= 1) return items.join('')
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

/** Cells → "r1c2 and r3c8". */
export const cellList = (cells: readonly number[]): string => listWords(cells.map(cellName))

/** Digits → "{3, 6, 7}". */
export const digitSet = (digits: readonly number[]): string => `{${digits.join(', ')}}`
