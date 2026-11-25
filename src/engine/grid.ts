// Grid basics: parse/serialise, unit and peer tables, candidate bitmasks.
import type { Cands, Focus, Grid, UnitKind } from './types.ts'

// ---------- bitmasks ----------
/** All digits 1–9 set (bits 1..9). */
export const ALL_CANDS = 0x3fe

export const bit = (d: number): number => 1 << d

export const hasDigit = (mask: number, d: number): boolean => (mask & (1 << d)) !== 0

export function popcount(mask: number): number {
  let n = 0
  for (let m = mask; m !== 0; m &= m - 1) n++
  return n
}

/** Digits set in a mask, ascending. */
export function digitsOf(mask: number): number[] {
  const out: number[] = []
  for (let d = 1; d <= 9; d++) if (mask & (1 << d)) out.push(d)
  return out
}

/** Lowest digit in a mask (0 if empty). */
export function firstDigit(mask: number): number {
  for (let d = 1; d <= 9; d++) if (mask & (1 << d)) return d
  return 0
}

// ---------- tables ----------
export const rowOf = (i: number): number => Math.floor(i / 9)
export const colOf = (i: number): number => i % 9
export const boxOf = (i: number): number => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3)

function buildUnits(): number[][] {
  const units: number[][] = []
  for (let r = 0; r < 9; r++) units.push(Array.from({ length: 9 }, (_, c) => r * 9 + c))
  for (let c = 0; c < 9; c++) units.push(Array.from({ length: 9 }, (_, r) => r * 9 + c))
  for (let b = 0; b < 9; b++) {
    const r0 = Math.floor(b / 3) * 3
    const c0 = (b % 3) * 3
    units.push(Array.from({ length: 9 }, (_, k) => (r0 + Math.floor(k / 3)) * 9 + c0 + (k % 3)))
  }
  return units
}

/** 27 units: rows 0–8, cols 9–17, boxes 18–26. */
export const UNITS: readonly (readonly number[])[] = buildUnits()

/** The 3 unit ids of each cell: [row, col, box]. */
export const CELL_UNITS: readonly (readonly number[])[] = Array.from({ length: 81 }, (_, i) => [
  rowOf(i),
  9 + colOf(i),
  18 + boxOf(i),
])

/** The 20 peers of each cell, ascending. */
export const PEERS: readonly (readonly number[])[] = Array.from({ length: 81 }, (_, i) => {
  const set = new Set<number>()
  for (const u of CELL_UNITS[i]) for (const j of UNITS[u]) if (j !== i) set.add(j)
  return [...set].sort((a, b) => a - b)
})

const PEER_FLAGS: readonly Uint8Array[] = PEERS.map((ps) => {
  const f = new Uint8Array(81)
  for (const p of ps) f[p] = 1
  return f
})

export const sees = (a: number, b: number): boolean => PEER_FLAGS[a][b] === 1

export function unitKind(u: number): UnitKind {
  return u < 9 ? 'row' : u < 18 ? 'col' : 'box'
}

export const unitFocus = (u: number): Focus => ({ kind: unitKind(u), index: u % 9 })

export function focusUnit(f: Focus): number {
  return (f.kind === 'row' ? 0 : f.kind === 'col' ? 9 : 18) + f.index
}

/** Unit ids that contain every one of the given cells. */
export function commonUnits(cells: readonly number[]): number[] {
  if (cells.length === 0) return []
  return CELL_UNITS[cells[0]].filter((u) => cells.every((c) => CELL_UNITS[c].includes(u)))
}

// ---------- parse / serialise ----------
/** Parse an 81-char string; '.', '0' or ' ' mean empty. Throws on bad input. */
export function parseGrid(s: string): Grid {
  if (s.length !== 81) throw new Error(`grid must be 81 chars, got ${s.length}`)
  const g = new Uint8Array(81)
  for (let i = 0; i < 81; i++) {
    const ch = s[i]
    if (ch === '.' || ch === '0' || ch === ' ') continue
    const d = ch.charCodeAt(0) - 48
    if (d < 1 || d > 9) throw new Error(`bad char '${ch}' at ${i}`)
    g[i] = d
  }
  return g
}

/** 81-char string with '.' for empty. */
export function serialiseGrid(g: Grid): string {
  let s = ''
  for (let i = 0; i < 81; i++) s += g[i] === 0 ? '.' : String(g[i])
  return s
}

/** Candidates implied by the placed digits alone (no further deductions). */
export function candidatesFromGrid(g: Grid): Cands {
  const cands = new Uint16Array(81)
  for (let i = 0; i < 81; i++) {
    if (g[i] !== 0) continue
    let m = ALL_CANDS
    for (const p of PEERS[i]) if (g[p] !== 0) m &= ~(1 << g[p])
    cands[i] = m
  }
  return cands
}

/** True if no unit holds the same digit twice. */
export function isValidGrid(g: Grid): boolean {
  for (const unit of UNITS) {
    let seen = 0
    for (const i of unit) {
      const d = g[i]
      if (d === 0) continue
      if (seen & (1 << d)) return false
      seen |= 1 << d
    }
  }
  return true
}

export const isFilled = (g: Grid): boolean => g.every((d) => d !== 0)
