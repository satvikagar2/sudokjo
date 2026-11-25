// X-wing: a digit confined to the same two columns in two rows (or vice versa).
import type { Technique } from '../types.ts'
import { fish } from './fish.ts'

export const xWing: Technique = (s) => fish(s, 2, 'xWing')
