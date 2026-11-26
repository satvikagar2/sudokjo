import { describe, expect, it } from 'vitest'
import { EXAMPLES } from '../engine/examples.ts'
import { GLOSSARY, introFor, type TermId } from '../engine/glossary.ts'
import { hintMarkup } from '../engine/hints/templates.ts'
import { parseMarkup } from '../engine/markup.ts'
import { playFor } from './miniFrames.ts'

describe('mini examples', () => {
  it('every glossary term has an animated example', () => {
    for (const id of Object.keys(GLOSSARY) as TermId[]) {
      const play = playFor(id)
      expect(play, id).not.toBeNull()
      expect(play!.frames.length, id).toBeGreaterThanOrEqual(3)
      expect(play!.grid).toHaveLength(81)
    }
  })

  it('a technique example ends on the engine step: placements and struck candidates', () => {
    for (const ex of EXAMPLES) {
      const last = playFor(ex.id)!.frames.at(-1)!
      expect(last.place).toEqual(ex.step.placements.map((p) => [p.cell, p.digit]))
      const struck = last.strike.reduce((n, [, m]) => n + m.toString(2).split('1').length - 1, 0)
      expect(struck).toBe(ex.step.eliminations.length)
    }
  })
})

describe('terminology in coach text', () => {
  it('every technique name the ladder introduces is a glossary term', () => {
    for (const ex of EXAMPLES) {
      const terms = hintMarkup(ex.step).flatMap((t) => parseMarkup(t)).filter((s) => s.kind === 'term')
      expect(terms.map((t) => (t.kind === 'term' ? t.id : ''))).toContain(ex.id)
    }
  })

  it('the first-time idea shortens with use, then goes', () => {
    expect(introFor('xWing', 0)).toBe(GLOSSARY.xWing.idea)
    expect(introFor('xWing', 2)).toBe(GLOSSARY.xWing.brief)
    expect(introFor('xWing', 3)).toBeNull()
  })
})
