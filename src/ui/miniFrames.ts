// Frames for the tiny animated examples (term popovers, Learn cards). Pure: each frame says what
// the mini board marks. Techniques play look → why → result from a real engine step
// (engine/examples.ts); plain terms (candidate, peer, unit…) play over the hidden-single example.
import { exampleFor, EXAMPLES, type Example } from '../engine/examples.ts'
import type { TermId } from '../engine/glossary.ts'
import { CELL_UNITS, PEERS, UNITS } from '../engine/grid.ts'
import type { Role, TechniqueId } from '../engine/types.ts'

export type MiniFrame = {
  /** light tint: the units the example is about */
  tint: number[]
  roles: [number, Role][]
  /** cell → candidate mask shown as tiny notes */
  cands: [number, number][]
  place: [number, number][]
  /** cell → mask of struck candidates */
  strike: [number, number][]
  select: number
}

export type MiniPlay = { grid: string; frames: MiniFrame[] }

const empty = (): MiniFrame => ({ tint: [], roles: [], cands: [], place: [], strike: [], select: -1 })
const unitCells = (u: number) => [...UNITS[u]]
const focusCells = (ex: Example) =>
  ex.step.focus.flatMap((f) => unitCells(f.kind === 'row' ? f.index : f.kind === 'col' ? 9 + f.index : 18 + f.index))

export function techniqueFrames(ex: Example): MiniFrame[] {
  const { step } = ex
  const tint = [...new Set(focusCells(ex))]
  const roles = step.roles.map((r): [number, Role] => [r.cell, r.role])
  const shown = new Set([...step.roles.map((r) => r.cell), ...step.eliminations.map((e) => e.cell)])
  const cands = [...shown].filter((c) => ex.grid[c] === '.' && !step.placements.some((p) => p.cell === c))
    .map((c): [number, number] => [c, ex.cands[c]])
  const strike = new Map<number, number>()
  for (const e of step.eliminations) strike.set(e.cell, (strike.get(e.cell) ?? 0) | (1 << e.digit))
  const look = { ...empty(), tint, cands }
  const why = { ...look, roles }
  const result = {
    ...why,
    place: step.placements.map((p): [number, number] => [p.cell, p.digit]),
    strike: [...strike],
  }
  return [look, why, result]
}

/** The cell a plain-term example centres on: the hidden single's target. */
function centre(ex: Example): number {
  return ex.step.placements[0]?.cell ?? 40
}

function termFrames(id: TermId, ex: Example): MiniFrame[] {
  const c = centre(ex)
  const [row, col, box] = CELL_UNITS[c].map(unitCells)
  const sel = { ...empty(), select: c }
  switch (id) {
    case 'candidate':
    case 'notes':
      return [sel, { ...sel, tint: [...row, ...col, ...box] }, { ...sel, tint: [...row, ...col, ...box], cands: [[c, ex.cands[c]]] }]
    case 'peer':
      return [sel, { ...sel, tint: row }, { ...sel, tint: [...row, ...col] }, { ...sel, tint: [...PEERS[c]] }]
    case 'unit':
      return [{ ...empty(), tint: row }, { ...empty(), tint: col }, { ...empty(), tint: box }]
    default:
      return techniqueFrames(ex)
  }
}

export function playFor(id: TermId | TechniqueId): MiniPlay | null {
  if (id === 'none') return null
  const own = exampleFor(id as TechniqueId)
  if (own) return { grid: own.grid, frames: techniqueFrames(own) }
  const base = exampleFor('hiddenSingle') ?? EXAMPLES[0]
  return base ? { grid: base.grid, frames: termFrames(id as TermId, base) } : null
}
