// Builds src/engine/examples.json: one real worked example per technique, taken from the bank.
// For each technique, replays bank puzzles with the engine's own ladder and keeps the first state
// where nextStep() is that technique (preferring small examples). Used by the coach's term
// popovers and the Learn screen. Run: node scripts/gen-examples.ts (Node >= 22.18).
import { readFileSync, writeFileSync } from 'node:fs'
import { nextStep } from '../src/engine/nextStep.ts'
import { applyStep, createState } from '../src/engine/state.ts'
import { LADDER } from '../src/engine/techniques/index.ts'
import type { EngineState, Step, TechniqueId } from '../src/engine/types.ts'

type BankEntry = { id: string; puzzle: string; solution: string }
type Example = { id: TechniqueId; puzzle: string; grid: string; cands: number[]; step: Step }

const bank = JSON.parse(readFileSync('public/puzzles.json', 'utf8')) as BankEntry[]
const ids = [...new Set(LADDER.map((r) => r.id))]
const best = new Map<TechniqueId, { ex: Example; size: number }>()

// how busy an example is: fewer moving parts reads better at thumbnail size
// (placements: about two source digits show the reason best; eliminations: the fewer the better)
const size = (s: Step) =>
  s.placements.length > 0
    ? Math.abs(s.roles.filter((r) => r.role === 'source').length - 2) + (s.focus[0]?.kind === 'box' ? 0 : 1)
    : s.eliminations.length + s.roles.length

for (const p of bank) {
  let s: EngineState = createState(p.puzzle)
  for (let k = 0; k < 200; k++) {
    const step = nextStep(s)
    if (step.technique === 'none') break
    const id = step.technique
    const prev = best.get(id)
    if (!prev || size(step) < prev.size) {
      best.set(id, {
        size: size(step),
        ex: {
          id,
          puzzle: p.id,
          grid: Array.from(s.grid, (d) => (d ? String(d) : '.')).join(''),
          cands: Array.from(s.cands),
          step,
        },
      })
    }
    s = applyStep(s, step)
  }
}

const out = ids.map((id) => {
  const b = best.get(id)
  if (!b) throw new Error(`no example found for ${id}`)
  return b.ex
})
writeFileSync('src/engine/examples.json', JSON.stringify(out) + '\n')
console.log(out.map((e) => `${e.id}: ${e.puzzle} (${best.get(e.id)!.size})`).join('\n'))
