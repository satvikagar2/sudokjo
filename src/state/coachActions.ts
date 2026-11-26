// What the coach chips do: Hint · Why? · How do I choose? · Check my work. All text comes from the
// engine (templates, explainCells, checkReport, glossary); this module only wires it to the stores.
import { checkReport } from '../engine/checkText.ts'
import { explainCells } from '../engine/explainCells.ts'
import { GLOSSARY } from '../engine/glossary.ts'
import { mTerm } from '../engine/markup.ts'
import { parseGrid } from '../engine/grid.ts'
import { MAX_PICK, useCoach, type CoachNote } from './coachStore.ts'
import { engineStateOf, stepFor } from './coach.ts'
import { boardOf, type GameState } from './game.ts'
import { useGame } from './gameStore.ts'
import { useUi } from './uiStore.ts'

const playing = (): GameState | null => {
  const s = useGame.getState()
  return s.game && s.game.status === 'playing' && !s.paused ? s.game : null
}

const note = (g: GameState, n: Omit<CoachNote, 'id' | 'after' | 'entries'>) =>
  useCoach.getState().add({ ...n, after: g.hintLevel, entries: g.entries })

export function askHint(): void {
  useCoach.getState().endPick()
  useGame.getState().hint()
  useUi.getState().setCoachOpen(true) // portrait: the sheet comes up to show it
}

/** Why?: straight to the reason (level 2); once it's there, the technique's idea in plain words. */
export function askWhy(): void {
  const g = playing()
  if (!g) return
  useCoach.getState().endPick()
  if (g.hintLevel < 2) return useGame.getState().hintTo(2)
  const step = stepFor(g)
  if (step.technique === 'none') return
  const t = GLOSSARY[step.technique]
  note(g, { kind: 'idea', label: 'The idea', markup: `${mTerm(step.technique, t.name)}: ${t.idea ?? t.short}`, cells: [] })
}

/** Check my work: regions first; asked again on the same digits, the exact cells. */
export function askCheck(): void {
  const g = playing()
  if (!g) return
  useCoach.getState().endPick()
  const exact = useCoach.getState().countCheck(g.entries) >= 2
  const givens = { grid: parseGrid(g.givens), cands: new Uint16Array(81), solution: parseGrid(g.solution) }
  const r = checkReport(givens, Uint8Array.from(g.entries), Uint16Array.from(g.notes), exact)
  note(g, { kind: 'check', label: 'Check', markup: r.markup, cells: r.cells })
}

/** How do I choose?: first press starts picking (the selected empty cell is the first pick). */
export function askChoose(): void {
  const g = playing()
  if (!g) return
  const coach = useCoach.getState()
  if (coach.picking) return explainPicked()
  const first = g.selected >= 0 && boardOf(g)[g.selected] === 0 ? [g.selected] : []
  coach.startPick(first)
}

export function explainPicked(): void {
  const g = playing()
  const { picked, endPick } = useCoach.getState()
  if (!g || picked.length === 0) return
  const e = explainCells(engineStateOf(g), picked)
  endPick()
  note(g, { kind: 'choose', label: 'How to choose', markup: e.markup, cells: [...picked] })
}

export const PICK_PROMPT = `Tap the cells you are choosing between (up to ${MAX_PICK}), then press Explain.`
