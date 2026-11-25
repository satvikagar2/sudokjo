// Hidden triple: three digits that fit only in the same three cells of a unit.
import type { Technique } from '../types.ts'
import { hiddenSubset } from './subsets.ts'

export const hiddenTriple: Technique = (s) => hiddenSubset(s, 3, 'hiddenTriple')
