// Study A — Lacquer & Paper, as specified: dark tray, paper tiles, a clipped paper slip.
import './StudyLacquer.css'
import { LabBoard } from './LabBoard.tsx'
import { EARNED, FRESH, HINTS, LEVEL, LEVEL_NAMES, MOVES, SEAL, splitLead } from './labData.ts'
import { RichText } from './RichText.tsx'

const ROMAN = ['i', 'ii', 'iii', 'iv']

export function StudyLacquer() {
  return (
    <div className="sa">
      <header className="sa-head">
        <span className="sa-mark">Sudokjo</span>
        <span className="sa-meta">
          {LEVEL} · {MOVES} moves in
        </span>
      </header>

      <main className="sa-stage">
        <LabBoard className="sa-board" />

        <aside className="sa-side" aria-label="Coach">
          <div className="sa-slip">
            <span className="sa-clip" aria-hidden />
            <div className="sa-slip-head">
              <span className="sa-label">Coach</span>
              <span className="sa-seals" aria-label="Seals earned">
                {EARNED.map((t) => (
                  <span key={t} className="sa-seal-mini">
                    {SEAL[t]}
                  </span>
                ))}
                <span className="sa-seal-mini" data-fresh>
                  {SEAL[FRESH]}
                </span>
              </span>
            </div>

            <ol className="sa-notes">
              {HINTS.map((h) => {
                const [lead, body] = splitLead(h.text)
                const current = h.level === HINTS.length
                return (
                  <li key={h.level} className="sa-note" data-current={current || undefined}>
                    <span className="sa-num" aria-hidden>
                      {ROMAN[h.level - 1]}
                    </span>
                    <div>
                      <span className="sa-level">{LEVEL_NAMES[h.level - 1]}</span>
                      <p className="sa-lead">
                        <RichText text={lead} />
                      </p>
                      {body && (
                        <p className="sa-body">
                          <RichText text={body} />
                        </p>
                      )}
                    </div>
                    {current && (
                      <span className="sa-seal" aria-hidden>
                        {SEAL[FRESH]}
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>
          </div>

          <nav className="sa-chips" aria-label="Ask the coach">
            <button type="button" className="sa-chip" data-primary>
              Hint
            </button>
            <button type="button" className="sa-chip">
              Why?
            </button>
            <button type="button" className="sa-chip">
              How do I choose?
            </button>
            <button type="button" className="sa-chip">
              Check my work
            </button>
          </nav>
        </aside>
      </main>
    </div>
  )
}
