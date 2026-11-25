// Puzzle generator: random full grid → remove clues in 180°-symmetric pairs while the puzzle stays
// unique and within the target level → keep if the final grade hits the target exactly.
// Heavy: call from a Web Worker or a script, never on the UI thread.
import { grade, levelIndex, techniqueRank } from './grade.ts'
import { serialiseGrid } from './grid.ts'
import { shuffle, type Rng } from './rng.ts'
import { countSolutions, randomSolution } from './solver.ts'
import type { Level, TechniqueId } from './types.ts'

export type Generated = {
  puzzle: string
  solution: string
  level: Level
  score: number
  hardest: TechniqueId
}

/** Symmetric pairs [i, 80 - i]; the centre cell (40) is its own pair. */
const PAIRS: readonly (readonly number[])[] = Array.from({ length: 41 }, (_, i) =>
  i === 40 ? [40] : [i, 80 - i],
)

/** One attempt: may land below the target level. */
export function carve(rng: Rng, target: Level): { puzzle: Uint8Array; solution: Uint8Array } {
  const solution = randomSolution(rng)
  const g = Uint8Array.from(solution)
  const cap = levelIndex(target)
  for (const pair of shuffle([...PAIRS], rng)) {
    const saved = pair.map((i) => g[i])
    for (const i of pair) g[i] = 0
    let keep = countSolutions(g) === 1
    if (keep) {
      const gr = grade(g)
      keep = gr.level !== 'beyond' && levelIndex(gr.level) <= cap
    }
    if (!keep) pair.forEach((i, k) => (g[i] = saved[k]))
  }
  return { puzzle: g, solution }
}

type Fit = { lvl: number; rank: number; score: number }
const better = (a: Fit, b: Fit): boolean =>
  a.rank > b.rank || (a.rank === b.rank && a.score >= b.score)

/** Fitness of g under the cap, or null if not unique / beyond the cap. */
function fitness(g: Uint8Array, cap: number): Fit | null {
  if (countSolutions(g) !== 1) return null
  const gr = grade(g)
  if (gr.level === 'beyond' || levelIndex(gr.level) > cap) return null
  return { lvl: levelIndex(gr.level), rank: techniqueRank(gr.hardest), score: gr.score }
}

/**
 * Local search toward the target: put one removed pair back, take two given pairs out, keep the
 * change if the puzzle stays unique, within the cap, and no easier. Random greedy carving lands on
 * "easy" most of the time; this climb is what makes hard/expert puzzles practical. Mutates g.
 */
export function climb(rng: Rng, g: Uint8Array, solution: Uint8Array, target: Level, iters: number): void {
  const cap = levelIndex(target)
  let cur = fitness(g, cap)
  if (!cur) return
  for (let it = 0; it < iters && cur.lvl < cap; it++) {
    const empty = PAIRS.filter((p) => g[p[0]] === 0)
    const given = PAIRS.filter((p) => g[p[0]] !== 0)
    if (empty.length === 0 || given.length < 2) return
    const back = empty[Math.floor(rng() * empty.length)]
    // Mostly swaps (one pair back, one out); sometimes take two out to keep thinning the grid.
    const outs = shuffle([...given], rng).slice(0, rng() < 0.7 ? 1 : 2)
    const saved = Uint8Array.from(g)
    for (const i of back) g[i] = solution[i]
    for (const p of outs) for (const i of p) g[i] = 0
    const next = fitness(g, cap)
    if (next && better(next, cur)) cur = next
    else g.set(saved)
  }
}

/** A unique puzzle graded exactly `target`, or null if none found within `maxAttempts`. */
export function generate(
  rng: Rng,
  target: Level,
  maxAttempts = 40,
  climbIters = 800,
): Generated | null {
  for (let a = 0; a < maxAttempts; a++) {
    const { puzzle, solution } = carve(rng, target)
    if (grade(puzzle).level !== target) climb(rng, puzzle, solution, target, climbIters)
    const gr = grade(puzzle)
    if (gr.level !== target) continue
    return {
      puzzle: serialiseGrid(puzzle),
      solution: serialiseGrid(solution),
      level: target,
      score: gr.score,
      hardest: gr.hardest,
    }
  }
  return null
}
