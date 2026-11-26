// Board tilt geometry. Rule: top-row digits ≥ 92% of bottom-row size (see tilt.test.ts).
export const TILT = {
  perspective: 1800, // px, on the board stage
  rest: 9, // deg rotateX while idle
  engaged: 3, // deg while selecting/typing
  idleMs: 4000, // settle back after this long without input
  maxBoard: 900, // px, largest rendered tray (GameScreen.css caps --board at this)
  phoneQuery: '(max-width: 700px)',
} as const

/**
 * Apparent size of the top edge relative to the bottom edge for a board of `height` px rotated
 * `deg` about its centre under `perspective` px: (P − h/2·sinθ) / (P + h/2·sinθ).
 */
export function topToBottomScale(perspective: number, height: number, deg: number): number {
  const dz = (height / 2) * Math.sin((deg * Math.PI) / 180)
  return (perspective - dz) / (perspective + dz)
}
