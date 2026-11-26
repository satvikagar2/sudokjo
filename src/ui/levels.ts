// Level copy for the home screen. Seals match TECHNIQUE_LEVEL in the engine.
import type { Level, TechniqueId } from '../engine/types.ts'

export const LEVEL_INFO: Record<Level, { name: string; blurb: string; techniques: TechniqueId[] }> = {
  easy: { name: 'Easy', blurb: 'Singles only', techniques: ['fullHouse', 'hiddenSingle', 'nakedSingle'] },
  medium: {
    name: 'Medium',
    blurb: 'Pairs and pointing',
    techniques: ['pointing', 'claiming', 'nakedPair', 'hiddenPair'],
  },
  hard: { name: 'Hard', blurb: 'Triples and X-wings', techniques: ['nakedTriple', 'hiddenTriple', 'xWing'] },
  expert: { name: 'Expert', blurb: 'XY-wings and swordfish', techniques: ['xyWing', 'swordfish'] },
}
