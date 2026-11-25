// Naked triple: three cells in a unit whose candidates together are three digits.
import type { Technique } from '../types.ts'
import { nakedSubset } from './subsets.ts'

export const nakedTriple: Technique = (s) => nakedSubset(s, 3, 'nakedTriple')
