// Stats: per level, daily streak, techniques learned (seals). Export / import / reset. Local only.
import { useRef, useState } from 'react'
import { LADDER, LEVELS, TECHNIQUE_NAME } from '../engine/techniques/index.ts'
import { makeBackup, restoreBackup } from '../state/backup.ts'
import { averageMs, currentStreak, dayKey } from '../state/stats.ts'
import { useStats } from '../state/statsStore.ts'
import { Confirm } from './Confirm.tsx'
import { LEVEL_INFO } from './levels.ts'
import { SEAL } from './seals.ts'
import './StatsScreen.css'
import { formatTime } from './time.ts'

const per = (n: number, games: number) => (games ? (n / games).toFixed(1) : '–')
const time = (ms: number | null) => (ms === null ? '–' : formatTime(ms))

export function StatsScreen({ onHome }: { onHome: () => void }) {
  const stats = useStats((s) => s.stats)
  const [confirmReset, setConfirmReset] = useState(false)
  const [note, setNote] = useState('')
  const file = useRef<HTMLInputElement>(null)

  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([makeBackup()], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `sudokjo-backup-${dayKey(new Date())}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNote('Backup downloaded.')
  }
  const importFile = async (f: File | undefined) => {
    if (!f) return
    setNote(restoreBackup(await f.text()).message)
    if (file.current) file.current.value = ''
  }

  return (
    <div className="stats">
      <header className="stats-top">
        <button type="button" className="key" onClick={onHome}>
          ← Home
        </button>
        <h1 className="stats-title">Stats</h1>
      </header>

      <section className="stats-streak" aria-label="Daily streak">
        <p>
          <span className="stats-big">{currentStreak(stats, dayKey(new Date()))}</span>
          <span className="stats-label">day streak</span>
        </p>
        <p>
          <span className="stats-big">{stats.streak.best}</span>
          <span className="stats-label">best streak</span>
        </p>
      </section>

      <div className="stats-table-wrap">
        <table className="stats-table">
          <thead>
            <tr>
              <th scope="col">Level</th>
              <th scope="col">Started</th>
              <th scope="col">Finished</th>
              <th scope="col">Best</th>
              <th scope="col">Average</th>
              <th scope="col">Hints / game</th>
              <th scope="col">Mistakes / game</th>
            </tr>
          </thead>
          <tbody>
            {LEVELS.map((lv) => {
              const l = stats.levels[lv]
              return (
                <tr key={lv}>
                  <th scope="row">{LEVEL_INFO[lv].name}</th>
                  <td>{l.started}</td>
                  <td>
                    {l.finished}
                    {l.revealed > 0 && <span className="stats-dim"> +{l.revealed} revealed</span>}
                  </td>
                  <td>{time(l.bestMs)}</td>
                  <td>{time(averageMs(l))}</td>
                  <td>{per(l.hints, l.finished)}</td>
                  <td>{per(l.mistakes, l.finished)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <h2 className="stats-h2">Techniques learned</h2>
      <ul className="stats-seals">
        {LADDER.map(({ id }) => {
          const t = stats.techniques[id]
          return (
            <li key={id} className="stats-seal" data-earned={t ? true : undefined}>
              <span className="stats-seal-mark" aria-hidden>
                {SEAL[id]}
              </span>
              <span className="stats-seal-name">{TECHNIQUE_NAME[id]}</span>
              <span className="stats-dim">
                {t ? `since ${new Date(t.first).toLocaleDateString()} · used ${t.uses}×` : 'not yet'}
              </span>
            </li>
          )
        })}
      </ul>

      <div className="stats-keys" role="group" aria-label="Backup">
        <button type="button" className="key" onClick={exportFile}>
          Export
        </button>
        <button type="button" className="key" onClick={() => file.current?.click()}>
          Import
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => importFile(e.target.files?.[0])}
        />
        <button type="button" className="key" onClick={() => setConfirmReset(true)}>
          Reset stats
        </button>
      </div>
      <p className="stats-note" aria-live="polite">
        {note}
      </p>

      <Confirm
        open={confirmReset}
        title="Reset all stats?"
        body="Games, times, streaks and seals go back to zero. Saved games stay. Export a backup first if you might want them back."
        confirmLabel="Reset"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          useStats.getState().reset()
          setConfirmReset(false)
          setNote('Stats reset.')
        }}
      />
    </div>
  )
}
