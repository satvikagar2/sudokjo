// Real puzzle states from the chat this project started in. Rows top→bottom, '.' = empty.
// Both have exactly one solution (verified).

/** The puzzle as first shared (31 givens). Must be solvable by the technique ladder alone. */
export const START =
  '.....12.3' + '..1..85..' + '...4..7.1' +
  '...8..159' + '.14596..7' + '...7136..' +
  '1.82.....' + '9...8...5' + '6.3......'

export const START_SOLUTION =
  '465971283' + '791328564' + '832465791' +
  '376842159' + '214596837' + '589713642' +
  '158239476' + '927684315' + '643157928'

/**
 * Later state where no singles remain and an XY-wing is the key step:
 * pivot r1c3 {5,6}, pincers r1c8 {6,8} and r3c1 {5,8} → remove 8 from r1c2 and r3c8.
 * Then row 1's only 8 is r1c8.
 */
export const XY_STATE =
  '4..9712.3' + '7.13.85.4' + '.3.4..7.1' +
  '3..8..159' + '214596837' + '...713642' +
  '1.823..76' + '9..68.315' + '6.31...28'

export const XY_EXPECTED = {
  pivot: { r: 1, c: 3, cands: [5, 6] },
  pincers: [
    { r: 1, c: 8, cands: [6, 8] },
    { r: 3, c: 1, cands: [5, 8] },
  ],
  eliminate: [
    { r: 1, c: 2, digit: 8 },
    { r: 3, c: 8, digit: 8 },
  ],
  thenPlace: { r: 1, c: 8, digit: 8 },
} as const
