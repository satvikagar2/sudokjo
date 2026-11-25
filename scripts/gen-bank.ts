// Builds public/puzzles.json: PER_LEVEL seeded puzzles for each level, sorted easiest-first by score.
// Run: npm run gen:bank [-- <perLevel>]   (needs Node ≥ 22.18 for built-in TypeScript type stripping)
// Deterministic: same engine + same seeds → same bank. Hard is the slow level (~2–3 s per puzzle).
import { mkdirSync, writeFileSync } from 'node:fs'
import { generate } from '../src/engine/generate.ts'
import { mulberry32 } from '../src/engine/rng.ts'
import type { Level, TechniqueId } from '../src/engine/types.ts'

type Entry = {
  id: string
  level: Level
  puzzle: string
  solution: string
  score: number
  hardest: TechniqueId
}

const PER_LEVEL = Number(process.argv[2] ?? 40)
const LEVELS: Level[] = ['easy', 'medium', 'hard', 'expert']
const MAX_SEEDS = PER_LEVEL * 20

const bank: Entry[] = []
const t0 = Date.now()

for (const [li, level] of LEVELS.entries()) {
  const found: Omit<Entry, 'id'>[] = []
  const seen = new Set<string>()
  const base = 1_000_000 * (li + 1)
  for (let k = 0; k < MAX_SEEDS && found.length < PER_LEVEL; k++) {
    const p = generate(mulberry32(base + k), level)
    if (!p || seen.has(p.puzzle)) continue
    seen.add(p.puzzle)
    found.push(p)
    process.stdout.write(`\r${level}: ${found.length}/${PER_LEVEL}`)
  }
  process.stdout.write('\n')
  if (found.length < PER_LEVEL) console.warn(`only ${found.length} ${level} puzzles found`)
  found
    .sort((a, b) => a.score - b.score)
    .forEach((p, n) => bank.push({ id: `${level}-${String(n + 1).padStart(3, '0')}`, ...p }))
}

const outDir = new URL('../public/', import.meta.url)
mkdirSync(outDir, { recursive: true })
writeFileSync(new URL('puzzles.json', outDir), JSON.stringify(bank, null, 0) + '\n')
console.log(`wrote ${bank.length} puzzles in ${((Date.now() - t0) / 1000).toFixed(1)} s`)
