// Technique seals: initials stamped in vermilion. Collecting them is the progress system (Phase 3+).
import type { TechniqueId } from '../engine/types.ts'

export const SEAL: Record<TechniqueId, string> = {
  fullHouse: 'FH',
  hiddenSingle: 'HS',
  nakedSingle: 'NS',
  pointing: 'PP',
  claiming: 'BL',
  nakedPair: 'NP',
  hiddenPair: 'HP',
  nakedTriple: 'NT',
  hiddenTriple: 'HT',
  xWing: 'XW',
  xyWing: 'XY',
  swordfish: 'SF',
  none: '—',
}
