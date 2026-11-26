// Row/column numbers in the tray's margin (they tilt with it) and faint box numbers in each box.
// Box numbers show when the coach refers to a box, while Alt / a long-press is held, or always
// with "Show labels". The selected cell's row and column numbers brighten.
import { boxOf, colOf, rowOf } from '../engine/grid.ts'
import { useGame } from '../state/gameStore.ts'
import { useProgress } from '../state/progressStore.ts'
import { useUi } from '../state/uiStore.ts'

const NINE = [0, 1, 2, 3, 4, 5, 6, 7, 8]
/** Grid track for row/col k (tracks 4 and 8 are the gaps between boxes). */
export const track = (k: number) => k + Math.floor(k / 3) + 1

export function EdgeLabels() {
  const selRow = useGame((s) => (s.game && s.game.selected >= 0 ? rowOf(s.game.selected) : -1))
  const selCol = useGame((s) => (s.game && s.game.selected >= 0 ? colOf(s.game.selected) : -1))
  return (
    <>
      <div className="labels labels-cols" aria-hidden>
        {NINE.map((c) => (
          <span key={c} style={{ gridColumn: track(c) }} data-on={c === selCol || undefined}>
            {c + 1}
          </span>
        ))}
      </div>
      <div className="labels labels-rows" aria-hidden>
        {NINE.map((r) => (
          <span key={r} style={{ gridRow: track(r) }} data-on={r === selRow || undefined}>
            {r + 1}
          </span>
        ))}
      </div>
    </>
  )
}

export function BoxMarks({ boxes }: { boxes: readonly number[] }) {
  const always = useProgress((s) => s.settings.showLabels)
  const held = useUi((s) => s.labelsHeld)
  const selBox = useGame((s) => (s.game && s.game.selected >= 0 ? boxOf(s.game.selected) : -1))
  const showAll = always || held
  return (
    <>
      {NINE.map((b) => {
        const named = boxes.includes(b)
        return (
          <span
            key={b}
            className="box-mark"
            aria-hidden
            data-show={showAll || named || undefined}
            data-named={named || undefined}
            data-sel={b === selBox || undefined}
            style={{
              gridRow: `${track(Math.floor(b / 3) * 3)} / span 3`,
              gridColumn: `${track((b % 3) * 3)} / span 3`,
            }}
          >
            {b + 1}
          </span>
        )
      })}
    </>
  )
}
