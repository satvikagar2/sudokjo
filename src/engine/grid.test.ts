import { describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from './fixtures.ts'
import {
  ALL_CANDS,
  CELL_UNITS,
  PEERS,
  UNITS,
  bit,
  candidatesFromGrid,
  commonUnits,
  digitsOf,
  isValidGrid,
  parseGrid,
  popcount,
  sees,
  serialiseGrid,
} from './grid.ts'
import { boxNumber, cellAt, cellList, cellName, focusName, parseCell } from './notation.ts'

describe('grid tables', () => {
  it('has 27 units of 9 and 20 peers per cell', () => {
    expect(UNITS).toHaveLength(27)
    for (const u of UNITS) expect(new Set(u).size).toBe(9)
    for (const p of PEERS) expect(p).toHaveLength(20)
  })
  it('maps cells to row, col, box units', () => {
    expect(CELL_UNITS[0]).toEqual([0, 9, 18])
    expect(CELL_UNITS[80]).toEqual([8, 17, 26])
    expect(UNITS[18 + 4]).toContain(40)
  })
  it('knows who sees whom', () => {
    expect(sees(0, 8)).toBe(true) // same row
    expect(sees(0, 72)).toBe(true) // same col
    expect(sees(0, 20)).toBe(true) // same box
    expect(sees(0, 40)).toBe(false)
    expect(sees(0, 0)).toBe(false)
  })
  it('finds common units', () => {
    expect(commonUnits([0, 1])).toEqual([0, 18])
    expect(commonUnits([0, 80])).toEqual([])
  })
})

describe('parse / serialise', () => {
  it('round-trips', () => {
    expect(serialiseGrid(parseGrid(START))).toBe(START)
    expect(serialiseGrid(parseGrid(START.replaceAll('.', '0')))).toBe(START)
  })
  it('rejects bad input', () => {
    expect(() => parseGrid('123')).toThrow()
    expect(() => parseGrid('x'.repeat(81))).toThrow()
  })
  it('validates', () => {
    expect(isValidGrid(parseGrid(START_SOLUTION))).toBe(true)
    expect(isValidGrid(parseGrid('11' + '.'.repeat(79)))).toBe(false)
  })
})

describe('candidates', () => {
  it('bit helpers', () => {
    expect(popcount(ALL_CANDS)).toBe(9)
    expect(digitsOf(bit(3) | bit(7))).toEqual([3, 7])
  })
  it('computes candidates from placed digits', () => {
    const g = parseGrid(START)
    const c = candidatesFromGrid(g)
    expect(c[5]).toBe(0) // r1c6 is given
    // r1c1: row has 1,2,3; col has 1,9,6; box has 1 → {4,5,7,8}
    expect(digitsOf(c[0])).toEqual([4, 5, 7, 8])
  })
})

describe('notation', () => {
  it('names cells 1-based', () => {
    expect(cellName(0)).toBe('r1c1')
    expect(cellName(80)).toBe('r9c9')
    expect(cellAt(3, 5)).toBe(22)
    expect(parseCell('R3C5')).toBe(22)
    expect(() => parseCell('r0c1')).toThrow()
  })
  it('names boxes and regions', () => {
    expect(boxNumber(cellAt(1, 8))).toBe(3)
    expect(boxNumber(cellAt(7, 1))).toBe(7)
    expect(focusName({ kind: 'col', index: 8 })).toBe('column 9')
    expect(cellList([1, 25])).toBe('r1c2 and r3c8')
  })
})
