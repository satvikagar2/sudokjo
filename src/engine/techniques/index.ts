// The technique ladder, easiest first, with difficulty weights and levels.
import type { Level, Step, Technique, TechniqueId } from '../types.ts'
import { claiming } from './claiming.ts'
import { fullHouse } from './fullHouse.ts'
import { hiddenPair } from './hiddenPair.ts'
import { hiddenSingleBox, hiddenSingleLine } from './hiddenSingle.ts'
import { hiddenTriple } from './hiddenTriple.ts'
import { nakedPair } from './nakedPair.ts'
import { nakedSingle } from './nakedSingle.ts'
import { nakedTriple } from './nakedTriple.ts'
import { pointing } from './pointing.ts'
import { swordfish } from './swordfish.ts'
import { xWing } from './xWing.ts'
import { xyWing } from './xyWing.ts'

export type Rung = { id: TechniqueId; weight: number; find: Technique }

export const LADDER: readonly Rung[] = [
  { id: 'fullHouse', weight: 1, find: fullHouse },
  { id: 'hiddenSingle', weight: 1, find: hiddenSingleBox },
  { id: 'hiddenSingle', weight: 1.2, find: hiddenSingleLine },
  { id: 'nakedSingle', weight: 1.5, find: nakedSingle },
  { id: 'pointing', weight: 2, find: pointing },
  { id: 'claiming', weight: 2, find: claiming },
  { id: 'nakedPair', weight: 2.5, find: nakedPair },
  { id: 'hiddenPair', weight: 3, find: hiddenPair },
  { id: 'nakedTriple', weight: 3, find: nakedTriple },
  { id: 'hiddenTriple', weight: 3.5, find: hiddenTriple },
  { id: 'xWing', weight: 4, find: xWing },
  { id: 'xyWing', weight: 4.5, find: xyWing },
  { id: 'swordfish', weight: 5, find: swordfish },
]

/** Difficulty weight of a step (hidden singles in a box count less than in a line). */
export function stepWeight(step: Step): number {
  if (step.technique === 'none') return 0
  if (step.technique === 'hiddenSingle') return step.focus[0]?.kind === 'box' ? 1 : 1.2
  return LADDER.find((r) => r.id === step.technique)?.weight ?? 0
}

export const TECHNIQUE_LEVEL: Record<Exclude<TechniqueId, 'none'>, Level> = {
  fullHouse: 'easy',
  hiddenSingle: 'easy',
  nakedSingle: 'easy',
  pointing: 'medium',
  claiming: 'medium',
  nakedPair: 'medium',
  hiddenPair: 'medium',
  nakedTriple: 'hard',
  hiddenTriple: 'hard',
  xWing: 'hard',
  xyWing: 'expert',
  swordfish: 'expert',
}

/** Plain-word names shown to the user. */
export const TECHNIQUE_NAME: Record<TechniqueId, string> = {
  fullHouse: 'full house',
  hiddenSingle: 'hidden single',
  nakedSingle: 'naked single',
  pointing: 'pointing pair',
  claiming: 'box/line claim',
  nakedPair: 'naked pair',
  hiddenPair: 'hidden pair',
  nakedTriple: 'naked triple',
  hiddenTriple: 'hidden triple',
  xWing: 'X-wing',
  xyWing: 'XY-wing',
  swordfish: 'swordfish',
  none: 'no step',
}

export const LEVELS: readonly Level[] = ['easy', 'medium', 'hard', 'expert']
