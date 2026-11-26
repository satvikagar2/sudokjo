// Hint text per technique, four levels: [nudge, reason, show, answer].
// Written as markup (see markup.ts): board references render as plain words or short r#c# notation.
// The technique name is introduced in bold once, at level 2.
import { mCell, mCells, mFocus, renderText, type Notation } from '../markup.ts'
import { digitSet } from '../notation.ts'
import type { Step, TechniqueId } from '../types.ts'
// Glossary terms ([[t:id:text]]) are tappable in the coach: technique names at level 2 (bold), and
// words like "candidate" and "unit".
import {
  answerText,
  cap,
  digitWords,
  named,
  regions,
  term,
  theDigits,
  withRole,
} from './phrases.ts'

export type HintTexts = readonly [nudge: string, reason: string, show: string, answer: string]
type Template = (step: Step) => HintTexts

const fullHouse: Template = (s) => {
  const where = mFocus(s.focus[0])
  const [{ cell, digit }] = s.placements
  return [
    `Look at ${where}. Only one cell there is still empty.`,
    `${cap(where)} already has eight digits, so its last empty cell must take the one that's missing. This is called a ${named('fullHouse', 'full house')}.`,
    `${mCell(cell)} is the only empty cell in ${where}, and ${digit} is the only digit ${where} is missing.`,
    answerText(s),
  ]
}

const hiddenSingle: Template = (s) => {
  const where = mFocus(s.focus[0])
  const [{ cell, digit }] = s.placements
  const src = withRole(s, 'source')
  const show =
    src.length > 0
      ? `The ${digit}s in ${mCells(src)} rule ${digit} out of every other empty cell in ${where}, so ${mCell(cell)} is the only place left for it.`
      : `Every other empty cell in ${where} has already lost ${digit} as a ${term('candidate', 'candidate')}, so ${mCell(cell)} is the only place left for it.`
  return [
    `Look at ${where} and ${theDigits([digit])}.`,
    `${cap(where)} needs a ${digit} somewhere. Check each empty cell in ${where}: the ${digit}s already on the board rule out all but one of them. This is called a ${named('hiddenSingle', 'hidden single')}.`,
    show,
    answerText(s),
  ]
}

const nakedSingle: Template = (s) => {
  const where = mFocus(s.focus[0])
  const [{ cell, digit }] = s.placements
  return [
    `Look at ${where}. One cell there has only one digit that fits.`,
    `For each empty cell in ${where}, list the digits already in its row, column and box. When eight different digits show up, only one is left. This is called a ${named('nakedSingle', 'naked single')}.`,
    `${mCell(cell)} already sees every digit except ${digit} in its row, column and box.`,
    answerText(s),
  ]
}

/** Pointing and claiming share a shape: digit confined to the overlap of two units. */
const lockedCandidates =
  (id: TechniqueId, name: (n: number) => string): Template =>
  (s) => {
    const [from, to] = s.focus.map(mFocus)
    const d = s.digits[0]
    const src = withRole(s, 'source')
    return [
      `Look at ${from} and ${theDigits([d])}.`,
      `In ${from}, every spot left for ${d} lies in ${to}. So the ${d} for ${from} will be somewhere in that overlap, and no other cell of ${to} can be ${d}. This is called a ${named(id, name(src.length))}.`,
      `${cap(mCells(src))} ${src.length === 2 ? 'are the only two' : 'are the only'} spots for ${d} in ${from}, all inside ${to}. Every other ${d} in ${to} gets struck out.`,
      answerText(s),
    ]
  }

const pointing = lockedCandidates('pointing', (n) => (n === 3 ? 'pointing triple' : 'pointing pair'))
const claiming = lockedCandidates('claiming', () => 'box/line claim')

const nakedSubset =
  (id: TechniqueId, name: string): Template =>
  (s) => {
    const where = mFocus(s.focus[0])
    const cells = withRole(s, 'source')
    return [
      `Look at ${where} and ${theDigits(s.digits)}.`,
      `${cap(mCells(cells))} can only be ${digitWords(s.digits, 'or')}. Between them they will use up all of ${digitWords(s.digits)}, so no other cell they share a ${term('unit', 'unit')} with can hold those digits. This is called a ${named(id, name)}.`,
      `Highlighted: ${mCells(cells)} hold ${digitSet(s.digits)} between them. Struck: ${digitWords(s.digits)} in every other cell that shares a unit with all of them.`,
      answerText(s),
    ]
  }

const hiddenSubset =
  (id: TechniqueId, name: string): Template =>
  (s) => {
    const where = mFocus(s.focus[0])
    const cells = withRole(s, 'source')
    return [
      `Look at ${where} and ${theDigits(s.digits)}.`,
      `In ${where}, ${digitWords(s.digits)} fit in only ${cells.length} cells. Those cells must hold exactly those digits, so nothing else can go in them. This is called a ${named(id, name)}.`,
      `${cap(mCells(cells))} are the only places in ${where} for ${digitWords(s.digits)}. Their other ${term('candidate', 'candidates')} get struck out.`,
      `${cap(mCells(cells))} can only be ${digitWords(s.digits, 'or')}. ${answerText(s)}`,
    ]
  }

const fish =
  (id: TechniqueId, name: string, article: string): Template =>
  (s) => {
    const n = s.focus.length / 2
    const base = regions(s.focus.slice(0, n))
    const cover = regions(s.focus.slice(n))
    const d = s.digits[0]
    return [
      `Look at ${theDigits([d])} in ${base}.`,
      `In ${base}, the ${d} fits only within ${cover}. Each of those ${n} lines needs its own ${d}, so the ${d}s for ${cover} must come from ${base}. This is called ${article} ${named(id, name)}.`,
      `The highlighted cells ${mCells(withRole(s, 'base'))} are every spot for ${d} in ${base}. Any other ${d} in ${cover} gets struck out.`,
      answerText(s),
    ]
  }

const xyWing: Template = (s) => {
  const [z, x, y] = s.digits
  const [pivot] = withRole(s, 'pivot')
  const [a, b] = withRole(s, 'pincer')
  const P = mCell(pivot)
  const A = mCell(a)
  const B = mCell(b)
  return [
    `Look at the cells with only two ${term('candidate', 'candidates')} around ${mFocus(s.focus[0])}, and ${theDigits([z])}.`,
    `${P} is either ${x} or ${y}. If it's ${x}, ${A} must be ${z}; if it's ${y}, ${B} must be ${z}. Either way one of them is ${z}, so a cell that sees both can't be ${z}. This is called an ${named('xyWing', 'XY-wing')}.`,
    `Pivot ${P} ${digitSet([x, y])}, pincers ${A} ${digitSet([x, z])} and ${B} ${digitSet([y, z])}. Cells that see both pincers lose ${z}.`,
    answerText(s),
  ]
}

const none: Template = () => {
  const msg =
    "I can't find a step with the techniques I know. Check your entries with \"Check my work\" first."
  return [msg, msg, msg, msg]
}

export const TEMPLATES: Record<TechniqueId, Template> = {
  fullHouse,
  hiddenSingle,
  nakedSingle,
  pointing,
  claiming,
  nakedPair: nakedSubset('nakedPair', 'naked pair'),
  nakedTriple: nakedSubset('nakedTriple', 'naked triple'),
  hiddenPair: hiddenSubset('hiddenPair', 'hidden pair'),
  hiddenTriple: hiddenSubset('hiddenTriple', 'hidden triple'),
  xWing: fish('xWing', 'X-wing', 'an'),
  swordfish: fish('swordfish', 'swordfish', 'a'),
  xyWing,
  none,
}

/** All four hint texts for a step, as markup (for the coach UI: links and terms). */
export const hintMarkup = (step: Step): HintTexts => TEMPLATES[step.technique](step)

/** All four hint texts for a step as plain text (short r#c# notation unless asked for words). */
export const hintTexts = (step: Step, style: Notation = 'short'): HintTexts =>
  hintMarkup(step).map((t) => renderText(t, style)) as unknown as HintTexts
