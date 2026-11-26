// What the board shows for a hint at level ≥ 3: roles to lift, candidates to strike, and the
// engine's candidates for role cells (so an XY-wing's pivot shows {5,6} even without pencil marks).
import { createContext, useContext } from 'react'
import type { EngineState, Role, Step } from '../engine/types.ts'

export type HintView = {
  roles: Map<number, Role>
  struck: Map<number, number>
  ghost: Map<number, number>
}

export function buildHintView(step: Step, state: EngineState): HintView {
  const roles = new Map(step.roles.map((r) => [r.cell, r.role]))
  const struck = new Map<number, number>()
  for (const e of step.eliminations) struck.set(e.cell, (struck.get(e.cell) ?? 0) | (1 << e.digit))
  const ghost = new Map<number, number>()
  for (const [cell, role] of roles)
    if (state.grid[cell] === 0 && role !== 'target') ghost.set(cell, state.cands[cell])
  return { roles, struck, ghost }
}

export const HintContext = createContext<HintView | null>(null)

export function useHintCell(i: number): { role: Role | null; struck: number; ghost: number } {
  const v = useContext(HintContext)
  return { role: v?.roles.get(i) ?? null, struck: v?.struck.get(i) ?? 0, ghost: v?.ghost.get(i) ?? 0 }
}
