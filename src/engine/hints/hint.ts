// Structured hint data per level. Each level reveals more:
// 1 nudge (focus + digits) · 2 reason · 3 show (roles + eliminations to animate) · 4 answer (+ placements).
import type { CellDigit, Focus, Role, Step, TechniqueId } from '../types.ts'
import { hintTexts } from './templates.ts'

export type HintLevel = 1 | 2 | 3 | 4

export type Hint = {
  level: HintLevel
  technique: TechniqueId
  text: string
  focus: Focus[]
  digits: number[]
  roles: { cell: number; role: Role }[]
  eliminations: CellDigit[]
  placements: CellDigit[]
}

export function buildHint(step: Step, level: HintLevel): Hint {
  const text = hintTexts(step)[level - 1]
  return {
    level,
    technique: step.technique,
    text,
    focus: step.focus,
    digits: step.digits,
    roles: level >= 3 ? step.roles : [],
    eliminations: level >= 3 ? step.eliminations : [],
    placements: level >= 4 ? step.placements : [],
  }
}

/** All four levels, nudge first. */
export const hintLadder = (step: Step): Hint[] =>
  ([1, 2, 3, 4] as const).map((l) => buildHint(step, l))
