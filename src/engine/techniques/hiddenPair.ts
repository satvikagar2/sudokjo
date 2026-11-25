// Hidden pair: two digits that fit only in the same two cells of a unit.
import type { Technique } from '../types.ts'
import { hiddenSubset } from './subsets.ts'

export const hiddenPair: Technique = (s) => hiddenSubset(s, 2, 'hiddenPair')
