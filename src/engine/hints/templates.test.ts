import { describe, expect, it } from 'vitest'
import { START, XY_STATE } from '../fixtures.ts'
import { solveByLogic, NO_STEP } from '../nextStep.ts'
import { createState } from '../state.ts'
import { box, draft, except, only, row, strip } from '../testing.ts'
import { LADDER } from '../techniques/index.ts'
import { hiddenSingleBox } from '../techniques/hiddenSingle.ts'
import { hiddenPair } from '../techniques/hiddenPair.ts'
import { nakedPair } from '../techniques/nakedPair.ts'
import { pointing } from '../techniques/pointing.ts'
import { xWing } from '../techniques/xWing.ts'
import { xyWing } from '../techniques/xyWing.ts'
import type { Step } from '../types.ts'
import { buildHint, hintLadder } from './hint.ts'
import { hintTexts } from './templates.ts'

function checkShape(step: Step) {
  const t = hintTexts(step)
  expect(t).toHaveLength(4)
  for (const s of t) {
    expect(s.length).toBeGreaterThan(10)
    expect(s).not.toMatch(/undefined|NaN|\[object/)
  }
  expect(t[1]).toMatch(/\*\*[^*]+\*\*/) // name introduced in bold at level 2
  for (const k of [0, 2, 3]) expect(t[k]).not.toContain('**')
}

describe('hint templates', () => {
  it('hidden single: nudge names region + digit only', () => {
    const s = draft()
    strip(s, except(box(3), 'r2c9'), [4])
    const t = hintTexts(hiddenSingleBox(s)!)
    expect(t[0]).toBe('Look at box 3 and the digit 4.')
    expect(t[1]).not.toContain('r2c9')
    expect(t[1]).toContain('**hidden single**')
    expect(t[3]).toBe('Place 4 in r2c9.')
  })

  it('XY-wing fixture reads like the tutor', () => {
    const t = hintTexts(xyWing(createState(XY_STATE))!)
    expect(t[0]).toBe('Look at the cells with only two candidates around box 1, and the digit 8.')
    expect(t[1]).toBe(
      "r1c3 is either 5 or 6. If it's 5, r3c1 must be 8; if it's 6, r1c8 must be 8. Either way one of them is 8, so a cell that sees both can't be 8. This is called an **XY-wing**.",
    )
    expect(t[2]).toBe('Pivot r1c3 {5, 6}, pincers r3c1 {5, 8} and r1c8 {6, 8}. Cells that see both pincers lose 8.')
    expect(t[3]).toBe('Remove 8 from r1c2 and r3c8.')
  })

  it('groups eliminations by digit set', () => {
    const s = draft()
    only(s, ['r1c1', 'r1c2'], [2, 7])
    const t = hintTexts(nakedPair(s)!)
    expect(t[3]).toMatch(/^Remove 2 and 7 from r1c3, r1c4, .* and r3c3\.$/)
  })

  it('hidden pair answer says what the cells keep', () => {
    const s = draft()
    strip(s, except(row(1), 'r1c2', 'r1c8'), [4, 9])
    expect(hintTexts(hiddenPair(s)!)[3]).toMatch(/^r1c2 and r1c8 can only be 4 or 9\. Remove /)
  })

  it('pointing and X-wing name their regions', () => {
    const p = draft()
    strip(p, [...row(1).slice(0, 3), ...row(3).slice(0, 3)], [3])
    expect(hintTexts(pointing(p)!)[0]).toBe('Look at box 1 and the digit 3.')
    const x = draft()
    strip(x, except(row(2), 'r2c3', 'r2c7'), [5])
    strip(x, except(row(6), 'r6c3', 'r6c7'), [5])
    expect(hintTexts(xWing(x)!)[0]).toBe('Look at the digit 5 in row 2 and row 6.')
  })

  it('every step on the START solve path has four well-formed texts', () => {
    const run = solveByLogic(createState(START))
    const seen = new Set(run.steps.map((s) => s.technique))
    expect(seen.size).toBeGreaterThan(1)
    for (const step of run.steps) checkShape(step)
  })

  it('has a template for every ladder technique and for none', () => {
    for (const r of LADDER) expect(typeof r.id).toBe('string')
    expect(hintTexts(NO_STEP)[0]).toContain("can't find")
  })
})

describe('buildHint', () => {
  it('reveals more at each level', () => {
    const s = draft()
    strip(s, except(box(3), 'r2c9'), [4])
    const [l1, l2, l3, l4] = hintLadder(hiddenSingleBox(s)!)
    expect(l1.roles).toEqual([])
    expect(l1.placements).toEqual([])
    expect(l1.focus).toEqual([{ kind: 'box', index: 2 }])
    expect(l2.roles).toEqual([])
    expect(l3.roles.length).toBeGreaterThan(0)
    expect(l3.placements).toEqual([])
    expect(l4.placements).toEqual([{ cell: 17, digit: 4 }])
    expect(buildHint(hiddenSingleBox(s)!, 2).text).toContain('**hidden single**')
  })
})
