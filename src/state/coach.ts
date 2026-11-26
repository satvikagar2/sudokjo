// Bridge from the player's game to the engine. The coach reasons on its own candidates:
// givens + the player's *correct* digits, minus eliminations it has already applied — never the
// player's pencil marks or wrong digits (Phase 3 handles mistakes explicitly).
import { candidatesFromGrid, parseGrid } from '../engine/grid.ts'
import { nextStep } from '../engine/nextStep.ts'
import type { EngineState, Step } from '../engine/types.ts'
import { givenAt, type GameState } from './game.ts'

export function engineStateOf(g: GameState): EngineState {
  const solution = parseGrid(g.solution)
  const grid = Uint8Array.from({ length: 81 }, (_, i) => {
    const d = givenAt(g, i) || g.entries[i]
    return d === solution[i] ? d : 0
  })
  const cands = candidatesFromGrid(grid)
  for (let i = 0; i < 81; i++) cands[i] &= ~g.coachElims[i]
  return { grid, cands, solution }
}

export const stepFor = (g: GameState): Step => nextStep(engineStateOf(g))
