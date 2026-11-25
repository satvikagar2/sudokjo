// Shared engine types. Cells are 0–80 (i = r*9 + c, 0-based). Digits are 1–9.

/** 81 cells, 0 = empty. */
export type Grid = Uint8Array
/** 81 bitmasks; bit d (1–9) set if digit d is still possible. Filled cells hold 0. */
export type Cands = Uint16Array

export type EngineState = {
  readonly grid: Grid
  readonly cands: Cands
  /** Unique solution when known (null for hand-made test states). */
  readonly solution: Grid | null
}

export type TechniqueId =
  | 'fullHouse'
  | 'hiddenSingle'
  | 'nakedSingle'
  | 'pointing'
  | 'claiming'
  | 'nakedPair'
  | 'hiddenPair'
  | 'nakedTriple'
  | 'hiddenTriple'
  | 'xWing'
  | 'xyWing'
  | 'swordfish'
  | 'none'

export type UnitKind = 'row' | 'col' | 'box'
/** A region to look at. `index` is 0-based (row 0 = "row 1" for the user). */
export type Focus = { kind: UnitKind; index: number }

export type Role = 'source' | 'pivot' | 'pincer' | 'base' | 'cover' | 'target'

export type CellDigit = { cell: number; digit: number }

export type Step = {
  technique: TechniqueId
  placements: CellDigit[]
  eliminations: CellDigit[]
  focus: Focus[]
  digits: number[]
  roles: { cell: number; role: Role }[]
}

export type Technique = (state: EngineState) => Step | null

export type Level = 'easy' | 'medium' | 'hard' | 'expert'
