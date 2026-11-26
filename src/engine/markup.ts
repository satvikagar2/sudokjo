// Coach text markup. Templates write board references and glossary terms as tokens so the UI can
// render them as plain words or short notation, and make each one a link (cells/regions) or a
// popover (terms). Tokens: [[c:3,40]] cells · [[row:2]] [[col:2]] [[box:2]] (0-based) ·
// [[t:nakedPair:naked pair]] term id + shown text. Everything else is literal text.
import { boxOf, colOf, rowOf } from './grid.ts'
import { listWords } from './notation.ts'
import type { Focus, UnitKind } from './types.ts'

export type Notation = 'words' | 'short'

export type Segment =
  | { kind: 'text'; text: string }
  | { kind: 'cells'; cells: number[] }
  | { kind: 'region'; focus: Focus; repeat?: boolean }
  | { kind: 'term'; id: string; text: string }

export const mCell = (i: number): string => `[[c:${i}]]`
export const mCells = (cells: readonly number[]): string => `[[c:${cells.join(',')}]]`
export const mFocus = (f: Focus): string => `[[${f.kind}:${f.index}]]`
export const mRegions = (fs: readonly Focus[]): string => listWords(fs.map(mFocus))
export const mTerm = (id: string, text: string): string => `[[t:${id}:${text}]]`

const TOKEN = /\[\[(c|row|col|box|t):([^\]]+)\]\]/g

export function parseMarkup(s: string): Segment[] {
  const out: Segment[] = []
  let last = 0
  for (const m of s.matchAll(TOKEN)) {
    if (m.index > last) out.push({ kind: 'text', text: s.slice(last, m.index) })
    const [, tag, body] = m
    if (tag === 'c') out.push({ kind: 'cells', cells: body.split(',').map(Number) })
    else if (tag === 't') {
      const k = body.indexOf(':')
      out.push({ kind: 'term', id: body.slice(0, k), text: body.slice(k + 1) })
    } else out.push({ kind: 'region', focus: { kind: tag as UnitKind, index: Number(body) } })
    last = m.index + m[0].length
  }
  if (last < s.length) out.push({ kind: 'text', text: s.slice(last) })
  return out
}

const BOX_WORDS = [
  'top-left',
  'top-middle',
  'top-right',
  'middle-left',
  'centre',
  'middle-right',
  'bottom-left',
  'bottom-middle',
  'bottom-right',
]

/** "row 3, column 5" (words) or "r3c5" (short). */
export function cellWords(i: number, style: Notation): string {
  return style === 'short' ? `r${rowOf(i) + 1}c${colOf(i) + 1}` : `row ${rowOf(i) + 1}, column ${colOf(i) + 1}`
}

/** "row 3" / "column 3" / "the top-right box (box 3)" (words) or "box 3" (short). */
export function regionWords(f: Focus, style: Notation): string {
  if (f.kind === 'row') return `row ${f.index + 1}`
  if (f.kind === 'col') return `column ${f.index + 1}`
  return style === 'short' ? `box ${f.index + 1}` : `the ${BOX_WORDS[f.index]} box (box ${f.index + 1})`
}

/** Cell lists in words contain commas, so 3+ items are separated by semicolons. */
function cellsWords(cells: readonly number[], style: Notation): string {
  const items = cells.map((c) => cellWords(c, style))
  if (style === 'short' || items.length <= 2) return listWords(items)
  return `${items.slice(0, -1).join('; ')} and ${items[items.length - 1]}`
}

/** Text for one segment. Sentence starts are capitalised, except short cell names ("r1c2"). */
export function segmentText(seg: Segment, style: Notation, sentenceStart = false): string {
  const up = (s: string) => (sentenceStart ? s.charAt(0).toUpperCase() + s.slice(1) : s)
  switch (seg.kind) {
    case 'text':
      return seg.text
    case 'term':
      return up(seg.text)
    case 'region':
      return up(regionWords(seg.focus, seg.repeat ? 'short' : style))
    case 'cells':
      return style === 'short' ? cellsWords(seg.cells, style) : up(cellsWords(seg.cells, style))
  }
}

export type Placed = { seg: Segment; start: boolean }

/**
 * Segments with a flag for "this one starts a sentence". In words, a box is named in full
 * ("the top-right box (box 3)") only the first time in a text; repeats become short ("box 3").
 */
export function placeSegments(segs: Segment[], style: Notation): Placed[] {
  const named = new Set<number>()
  return segs.map((seg, k) => {
    const prev = segs[k - 1]
    const start = k === 0 || (prev.kind === 'text' && /[.!?]\s*$/.test(prev.text))
    if (style === 'words' && seg.kind === 'region' && seg.focus.kind === 'box') {
      if (named.has(seg.focus.index)) return { seg: { ...seg, repeat: true }, start }
      named.add(seg.focus.index)
    }
    return { seg, start }
  })
}

export function renderText(s: string, style: Notation): string {
  return placeSegments(parseMarkup(s), style)
    .map(({ seg, start }) => segmentText(seg, style, start))
    .join('')
}

/** Cells a segment points at on the board (for hover/tap outlines). */
export function segmentCells(seg: Segment): number[] {
  if (seg.kind === 'cells') return seg.cells
  if (seg.kind !== 'region') return []
  const { kind, index } = seg.focus
  return Array.from({ length: 81 }, (_, i) => i).filter((i) =>
    kind === 'row' ? rowOf(i) === index : kind === 'col' ? colOf(i) === index : boxOf(i) === index,
  )
}

/** Boxes the text refers to (0-based), for the box-number watermark. */
export const boxesIn = (s: string): number[] =>
  parseMarkup(s).flatMap((seg) => (seg.kind === 'region' && seg.focus.kind === 'box' ? [seg.focus.index] : []))
