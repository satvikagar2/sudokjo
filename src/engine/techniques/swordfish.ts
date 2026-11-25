// Swordfish: a digit confined to the same three columns across three rows (or vice versa).
import type { Technique } from '../types.ts'
import { fish } from './fish.ts'

export const swordfish: Technique = (s) => fish(s, 3, 'swordfish')
