// Naked pair: two cells in a unit holding the same two candidates.
import type { Technique } from '../types.ts'
import { nakedSubset } from './subsets.ts'

export const nakedPair: Technique = (s) => nakedSubset(s, 2, 'nakedPair')
