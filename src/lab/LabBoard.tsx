// Static board markup shared by the studies. Structure only; each study styles it.
import './LabBoard.css'
import { BOXES } from './labData.ts'

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export function LabBoard({ className = '' }: { className?: string }) {
  return (
    <div className={`lb-tray ${className}`}>
      <div className="lb" role="grid" aria-label="Sudoku board">
        {BOXES.map((box, b) => (
          <div className="lb-box" key={b} role="rowgroup">
            {box.map((cell) => (
              <div
                key={cell.i}
                className="lb-tile"
                role="gridcell"
                aria-label={cell.label}
                aria-selected={cell.selected || undefined}
                data-kind={cell.given ? 'given' : cell.entry ? 'entry' : 'empty'}
                data-role={cell.role ?? undefined}
                data-selected={cell.selected || undefined}
                data-peer={cell.peer || undefined}
              >
                {cell.given || cell.entry ? (
                  <span className="lb-digit">{cell.given || cell.entry}</span>
                ) : cell.notes.length > 0 ? (
                  <span className="lb-notes" aria-hidden>
                    {DIGITS.map((d) => (
                      <span
                        key={d}
                        className="lb-note"
                        data-struck={cell.struck.includes(d) || undefined}
                      >
                        {cell.notes.includes(d) ? d : ''}
                      </span>
                    ))}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
