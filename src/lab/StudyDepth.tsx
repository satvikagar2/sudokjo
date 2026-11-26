// Study C — Depth: the tray tilted in space, tiles with real thickness, and the hint's roles lifted
// off the board (pivot highest, pincers next). The coach card stands beside it like a place card.
import './StudyDepth.css'
import { LabBoard } from './LabBoard.tsx'
import {
  EARNED,
  FRESH,
  HINTS,
  LEVEL,
  LEVEL_NAMES,
  SEAL,
  TECHNIQUE,
  XY_DIGIT,
  splitLead,
} from './labData.ts'
import { RichText } from './RichText.tsx'

export function StudyDepth() {
  const current = HINTS[HINTS.length - 1]
  const earlier = HINTS.slice(0, -1)
  const [lead, body] = splitLead(current.text)
  return (
    <div className="sc">
      <span className="sc-brand" aria-hidden>
        Sudokjo
      </span>
      <header className="sc-top">
        <span>{LEVEL}</span>
        <span className="sc-seals" aria-label="Seals earned">
          {EARNED.map((t) => (
            <span key={t} className="sc-seal-mini">
              {SEAL[t]}
            </span>
          ))}
        </span>
      </header>

      <main className="sc-scene">
        <div className="sc-board-wrap">
          <LabBoard className="sc-board" />
        </div>

        <aside className="sc-card-wrap" aria-label="Coach">
          <div className="sc-card">
            <span className="sc-stamp" aria-hidden>
              {SEAL[FRESH]}
            </span>
            <p className="sc-kicker">
              {current.level} · {LEVEL_NAMES[current.level - 1]} — {TECHNIQUE}, digit {XY_DIGIT}
            </p>
            <p className="sc-lead">
              <RichText text={lead} />
            </p>
            {body && (
              <p className="sc-body">
                <RichText text={body} />
              </p>
            )}
            <details className="sc-earlier">
              <summary>Earlier hints</summary>
              {earlier.map((h) => (
                <p key={h.level}>
                  <span>{LEVEL_NAMES[h.level - 1]}</span> <RichText text={h.text} />
                </p>
              ))}
            </details>
          </div>

          <nav className="sc-keys" aria-label="Ask the coach">
            <button type="button" data-primary>
              Hint
            </button>
            <button type="button">Why?</button>
            <button type="button">How do I choose?</button>
            <button type="button">Check my work</button>
          </nav>
        </aside>
      </main>
    </div>
  )
}
