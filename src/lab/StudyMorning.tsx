// Study B — Morning paper: same palette in the light theme, set like a newspaper puzzle page.
// The coach is a column with a kicker, a headline and numbered paragraphs, not a slip.
import './StudyMorning.css'
import { LabBoard } from './LabBoard.tsx'
import {
  EARNED,
  EMPTY_LEFT,
  FRESH,
  HINTS,
  LEVEL,
  LEVEL_NAMES,
  MOVES,
  SEAL,
  TECHNIQUE,
  WHERE,
  splitLead,
} from './labData.ts'
import { RichText } from './RichText.tsx'

const today = new Date().toLocaleDateString('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

export function StudyMorning() {
  return (
    <div className="sb" data-theme="morning">
      <header className="sb-mast">
        <span className="sb-side">No. 0412</span>
        <span className="sb-title">Sudokjo</span>
        <span className="sb-side sb-side-r">{today}</span>
      </header>
      <div className="sb-strap">
        <span>{LEVEL}</span>
        <span>{MOVES} moves in</span>
        <span>{EMPTY_LEFT} cells to go</span>
      </div>

      <main className="sb-cols">
        <figure className="sb-fig">
          <LabBoard className="sb-board" />
          <figcaption>
            Fig. 1 — The pivot and its two pincers. Struck notes are what the {TECHNIQUE} removes.
          </figcaption>
        </figure>

        <span className="sb-rule" aria-hidden />

        <article className="sb-coach" aria-label="Coach">
          <p className="sb-kicker">The coach · lesson {SEAL[FRESH]}</p>
          <h2 className="sb-head">
            An {TECHNIQUE} in {WHERE}
          </h2>

          {HINTS.map((h) => {
            const [lead, body] = splitLead(h.text)
            return (
              <section key={h.level} className="sb-par" data-level={h.level}>
                <span className="sb-step">
                  {h.level} · {LEVEL_NAMES[h.level - 1]}
                </span>
                <p>
                  <span className="sb-lead">
                    <RichText text={lead} />
                  </span>{' '}
                  {body && <RichText text={body} />}
                </p>
              </section>
            )
          })}

          <nav className="sb-chips" aria-label="Ask the coach">
            <button type="button">Hint</button>
            <button type="button">Why?</button>
            <button type="button">How do I choose?</button>
            <button type="button">Check my work</button>
          </nav>

          <footer className="sb-seals">
            <span className="sb-seals-label">Seals</span>
            {EARNED.map((t) => (
              <span key={t} className="sb-seal">
                {SEAL[t]}
              </span>
            ))}
            <span className="sb-seal" data-fresh>
              {SEAL[FRESH]}
            </span>
          </footer>
        </article>
      </main>
    </div>
  )
}
