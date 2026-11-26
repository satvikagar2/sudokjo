// Sudoku terms the coach uses: a one-line definition for the popover, and for techniques the idea
// in one or two sentences (said before the first hint of that kind) plus a one-sentence version.
import type { TechniqueId } from './types.ts'

export type TermId =
  | 'candidate'
  | 'notes'
  | 'peer'
  | 'unit'
  | 'single'
  | Exclude<TechniqueId, 'none'>

export type Term = {
  name: string
  /** One line: what the word means. */
  short: string
  /** Techniques: the idea in one or two sentences. */
  idea?: string
  /** Techniques: the idea in one sentence, for players who have seen it a few times. */
  brief?: string
}

export const GLOSSARY: Record<TermId, Term> = {
  candidate: { name: 'candidate', short: 'A digit that could still go in an empty cell: nothing in its row, column or box rules it out.' },
  notes: { name: 'notes', short: 'Small pencil marks in a cell listing its candidates, so you can strike them out as you learn more.' },
  peer: { name: 'peer', short: 'Any cell that shares a row, column or box with this one. Each cell has 20 peers, and they can never share a digit.' },
  unit: { name: 'unit', short: 'A row, a column or a box: nine cells that must hold 1 to 9 exactly once.' },
  single: { name: 'single', short: 'A cell that can be filled for certain: either only one digit fits it, or it is the only place for a digit.' },
  fullHouse: {
    name: 'full house',
    short: 'A unit with one empty cell left: it takes the one missing digit.',
    idea: 'When a row, column or box has eight digits, its last empty cell must hold the ninth. It is the easiest step there is.',
    brief: 'Eight digits in a unit: the last cell takes the missing one.',
  },
  hiddenSingle: {
    name: 'hidden single',
    short: 'A digit that fits in only one cell of a unit, so it must go there.',
    idea: 'Pick a unit and a digit it still needs. If the same digit already sits in every other row, column or box that crosses the empty cells, only one cell is left for it.',
    brief: 'The digit has only one possible spot in the unit.',
  },
  nakedSingle: {
    name: 'naked single',
    short: 'A cell whose row, column and box already contain eight different digits.',
    idea: 'Look at one cell and collect every digit its row, column and box already hold. If eight different ones show up, the ninth is the answer.',
    brief: 'Only one candidate is left in the cell.',
  },
  pointing: {
    name: 'pointing pair',
    short: 'In a box, a digit fits only along one row or column, so it is struck from the rest of that line.',
    idea: 'If all the spots for a digit inside a box line up in one row or column, the box will use that line for its digit. So nowhere else on that line can hold it.',
    brief: 'A box’s spots for a digit share one line: clear that line outside the box.',
  },
  claiming: {
    name: 'box/line claim',
    short: 'In a row or column, a digit fits only inside one box, so it is struck from the rest of that box.',
    idea: 'If every spot for a digit in a row or column falls inside one box, that line claims the box’s digit. The box’s other cells cannot hold it.',
    brief: 'A line’s spots for a digit sit in one box: clear the rest of the box.',
  },
  nakedPair: {
    name: 'naked pair',
    short: 'Two cells in a unit with the same two candidates: those digits go nowhere else in the unit.',
    idea: 'Two cells that can only be, say, 3 or 7 will use up both digits between them. Every other cell they both see loses 3 and 7.',
    brief: 'Two cells share the same two candidates: their peers lose both.',
  },
  hiddenPair: {
    name: 'hidden pair',
    short: 'Two digits that fit in only the same two cells of a unit: those cells hold nothing else.',
    idea: 'If two digits can only go in the same two cells of a unit, those cells are spoken for. Any other candidates in them can be struck.',
    brief: 'Two digits, two cells: clear the other candidates from those cells.',
  },
  nakedTriple: {
    name: 'naked triple',
    short: 'Three cells in a unit whose candidates together are just three digits.',
    idea: 'Three cells that only share three digits between them will use all three up. The rest of the unit loses those digits.',
    brief: 'Three cells, three digits: their shared unit loses them elsewhere.',
  },
  hiddenTriple: {
    name: 'hidden triple',
    short: 'Three digits that fit in only the same three cells of a unit.',
    idea: 'When three digits are confined to the same three cells of a unit, those cells must hold exactly them. Their other candidates go.',
    brief: 'Three digits confined to three cells: clear the cells’ other candidates.',
  },
  xWing: {
    name: 'X-wing',
    short: 'A digit locked into the same two columns in two rows (or the reverse), forming a rectangle.',
    idea: 'If a digit has exactly two spots in each of two rows, and those spots share the same two columns, the digit takes one corner of the rectangle in each column. Every other cell in those columns loses it.',
    brief: 'Two rows, same two columns: clear the digit from the rest of those columns.',
  },
  xyWing: {
    name: 'XY-wing',
    short: 'A pivot cell with two candidates and two pincers that force one shared digit.',
    idea: 'The pivot is X or Y. Whichever it is, one of its two pincers becomes Z. So any cell that sees both pincers cannot be Z.',
    brief: 'Either pincer is Z: cells seeing both lose Z.',
  },
  swordfish: {
    name: 'swordfish',
    short: 'An X-wing with three rows and three columns.',
    idea: 'If a digit’s spots in three rows all fall within the same three columns, the three rows use up those columns for it. The digit is struck from the rest of the three columns.',
    brief: 'Three rows locked into three columns: clear the columns.',
  },
}

export const isTermId = (id: string): id is TermId => id in GLOSSARY

/** What to say about a technique before its hint, given how often the player has used it. */
export function introFor(id: TechniqueId, uses: number): string | null {
  if (id === 'none') return null
  const t = GLOSSARY[id]
  if (uses === 0) return t.idea ?? null
  if (uses < 3) return t.brief ?? null
  return null
}
