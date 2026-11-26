// "Only singles left": can the board be finished with full house / hidden single / naked single
// alone, on basic candidates? Returns the placements in the order the singles find them.
import { LADDER } from './techniques/index.ts'
import { applyStep, isSolvedState } from './state.ts'
import type { CellDigit, EngineState } from './types.ts'

const SINGLES = LADDER.filter((r) => r.id === 'fullHouse' || r.id === 'hiddenSingle' || r.id === 'nakedSingle')

export function finishBySingles(state: EngineState): CellDigit[] | null {
  let s = state
  const out: CellDigit[] = []
  for (let k = 0; k < 81 && !isSolvedState(s); k++) {
    let step = null
    for (const r of SINGLES) if ((step = r.find(s))) break
    if (!step || step.placements.length === 0) return null
    out.push(...step.placements)
    s = applyStep(s, step)
  }
  return isSolvedState(s) ? out : null
}
