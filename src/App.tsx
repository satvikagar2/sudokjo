// Placeholder shell — replaced in Phase 2. Shows the tray look with the START puzzle.
import { START } from './engine/fixtures'
import './App.css'

export default function App() {
  return (
    <main className="shell">
      <div className="tray" role="grid" aria-label="Sudoku board preview">
        {Array.from({ length: 9 }, (_, b) => (
          <div className="box" key={b}>
            {Array.from({ length: 9 }, (_, k) => {
              const r = Math.floor(b / 3) * 3 + Math.floor(k / 3)
              const c = (b % 3) * 3 + (k % 3)
              const ch = START[r * 9 + c]
              return (
                <div className={ch === '.' ? 'tile' : 'tile given'} key={k} role="gridcell"
                  aria-label={`r${r + 1}c${c + 1}${ch === '.' ? ', empty' : `, ${ch}`}`}>
                  {ch === '.' ? '' : ch}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <aside className="slip">
        <span className="seal">S</span>
        <p className="lead">Sudokjo</p>
        <p>Phase 1 (engine) is done. Open Claude Code and run <code>/kickoff</code>.</p>
      </aside>
    </main>
  )
}
