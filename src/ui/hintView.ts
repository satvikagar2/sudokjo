// What the board shows for a hint at level ≥ 3: roles to lift, candidates to strike, and the
// engine's candidates for role cells (so an XY-wing's pivot shows {5,6} even without pencil marks).
// A small derived store (not React context): each tile selects its own primitives, so a hint level
// change re-renders only the tiles whose marks change, not all 81 (profiled: 45 ms → a few).
import { create } from 'zustand'
import { nextStep } from '../engine/nextStep.ts'
import type { EngineState, Role, Step } from '../engine/types.ts'
import { engineStateOf } from '../state/coach.ts'
import type { GameState } from '../state/game.ts'
import { useGame } from '../state/gameStore.ts'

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

export function viewOf(g: GameState | null): HintView | null {
  if (!g || g.hintLevel < 3 || g.status !== 'playing') return null
  const st = engineStateOf(g)
  return buildHintView(nextStep(st), st)
}

export const useHintView = create<{ view: HintView | null }>(() => ({ view: viewOf(useGame.getState().game) }))

useGame.subscribe((s, b) => {
  const g = s.game
  const p = b.game
  if (
    g?.hintLevel !== p?.hintLevel ||
    g?.entries !== p?.entries ||
    g?.coachElims !== p?.coachElims ||
    g?.status !== p?.status ||
    g?.id !== p?.id
  )
    useHintView.setState({ view: viewOf(g) })
})

export function useHintCell(i: number): { role: Role | null; struck: number; ghost: number } {
  const role = useHintView((s) => s.view?.roles.get(i) ?? null)
  const struck = useHintView((s) => s.view?.struck.get(i) ?? 0)
  const ghost = useHintView((s) => s.view?.ghost.get(i) ?? 0)
  return { role, struck, ghost }
}
