// Builds src/engine/examples.json: one real worked example per technique, taken from the bank,
// and src/engine/practice.json: bank puzzles that use each technique.
// For each technique, replays bank puzzles with the engine's own ladder and keeps the first state
// where nextStep() is that technique (preferring small examples). Used by the coach's term
// popovers and the Learn screen. Run: node scripts/gen-examples.ts (Node >= 22.18).
import { readFileSync, writeFileSync } from 'node:fs'
import { nextStep } from '../src/engine/nextStep.ts'
import { applyStep, createState } from '../src/engine/state.ts'
import { LADDER } from '../src/engine/techniques/index.ts'
import type { EngineState, Step, TechniqueId } from '../src/engine/types.ts'

type BankEntry = { id: string; puzzle: string; solution: string; score: number; hardest: TechniqueId }
type Example = { id: TechniqueId; puzzle: string; grid: string; cands: number[]; step: Step }

const bank = JSON.parse(readFileSync('public/puzzles.json', 'utf8')) as BankEntry[]
const ids = [...new Set(LADDER.map((r) => r.id))]
const best = new Map<TechniqueId, { ex: Example; size: number }>()
/** technique → bank puzzles whose logical solve uses it (Learn: "Practise this"). */
const usedIn = new Map<TechniqueId, BankEntry[]>(ids.map((id) => [id, []]))

// how busy an example is: fewer moving parts reads better at thumbnail size
// (placements: about two source digits show the reason best; eliminations: the fewer the better)
const size = (s: Step) =>
  s.placements.length > 0
    ? Math.abs(s.roles.filter((r) => r.role === 'source').length - 2) + (s.focus[0]?.kind === 'box' ? 0 : 1)
    : s.eliminations.length + s.roles.length

for (const p of bank) {
  let s: EngineState = createState(p.puzzle)
  const used = new Set<TechniqueId>()
  for (let k = 0; k < 200; k++) {
    const step = nextStep(s)
    if (step.technique === 'none') break
    const id = step.technique
    if (!used.has(id)) {
      used.add(id)
      usedIn.get(id)!.push(p)
    }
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

// Practice: puzzles where the technique is the hardest step come first (the lesson is the point),
// then the easiest others; 12 per technique.
const practice = Object.fromEntries(
  ids.map((id) => [
    id,
    [...usedIn.get(id)!]
      .sort((a, b) => Number(b.hardest === id) - Number(a.hardest === id) || a.score - b.score)
      .slice(0, 12)
      .map((p) => p.id),
  ]),
)
writeFileSync('src/engine/practice.json', JSON.stringify(practice) + '\n')
console.log(out.map((e) => `${e.id}: ${e.puzzle} (${best.get(e.id)!.size})`).join('\n'))
