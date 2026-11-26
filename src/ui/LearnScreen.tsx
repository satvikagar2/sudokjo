// Learn: one card per technique in ladder order — the idea in plain words, a tiny animated worked
// example (a real engine step), and "Practise this" (a bank puzzle whose solve needs it).
import { useState } from 'react'
import { GLOSSARY } from '../engine/glossary.ts'
import { LADDER, TECHNIQUE_LEVEL } from '../engine/techniques/index.ts'
import type { Level, TechniqueId } from '../engine/types.ts'
import type { BankPuzzle } from '../state/game.ts'
import { useGame } from '../state/gameStore.ts'
import { practicePuzzle } from '../state/practice.ts'
import { useProgress } from '../state/progressStore.ts'
import { useStats } from '../state/statsStore.ts'
import { Confirm } from './Confirm.tsx'
import './LearnScreen.css'
import { LEVEL_INFO } from './levels.ts'
import { MiniBoard } from './MiniBoard.tsx'
import { playFor } from './miniFrames.ts'
import { SEAL } from './seals.ts'

const ORDER = [...new Set(LADDER.map((r) => r.id))] as Exclude<TechniqueId, 'none'>[]

type Props = { bank: BankPuzzle[] | null; onHome: () => void; onPractise: (p: BankPuzzle) => void }

/** A game in progress at this level would be replaced by a new one. */
const busy = (level: Level) => {
  const { game, saved } = useGame.getState()
  return (game?.level === level && game.status === 'playing') || !!saved[level]
}

export function LearnScreen({ bank, onHome, onPractise }: Props) {
  const techniques = useStats((s) => s.stats.techniques)
  const [pending, setPending] = useState<BankPuzzle | null>(null)

  const practise = (id: TechniqueId) => {
    if (!bank) return
    const p = practicePuzzle(bank, id, useProgress.getState().solved, useGame.getState().game?.id)
    if (!p) return
    if (busy(p.level)) setPending(p)
    else onPractise(p)
  }

  return (
    <div className="learn">
      <header className="learn-top">
        <button type="button" className="key" onClick={onHome}>
          ← Home
        </button>
        <h1 className="learn-title">Learn</h1>
      </header>
      <p className="learn-lead">
        Every technique the coach uses, easiest first. Each example is a real moment from a puzzle in
        the bank.
      </p>
      <ol className="learn-cards">
        {ORDER.map((id) => {
          const t = GLOSSARY[id]
          const play = playFor(id)
          const earned = (techniques[id]?.uses ?? 0) > 0
          return (
            <li key={id} className="learn-card coach-paper">
              <header className="learn-card-head">
                <span className="learn-seal" data-earned={earned || undefined} title={earned ? 'Seal earned' : 'Not yet earned'}>
                  {SEAL[id]}
                </span>
                <h2 className="learn-name">{t.name}</h2>
                <span className="learn-level">{LEVEL_INFO[TECHNIQUE_LEVEL[id]].name}</span>
              </header>
              <p className="learn-idea">{t.idea ?? t.short}</p>
              {play && <MiniBoard play={play} label={`Worked example: ${t.name}`} />}
              <button type="button" className="chip learn-practise" data-primary disabled={!bank} onClick={() => practise(id)}>
                Practise this
              </button>
            </li>
          )
        })}
      </ol>
      <Confirm
        open={pending !== null}
        title={`Start a ${pending ? LEVEL_INFO[pending.level].name : ''} practice game?`}
        body="Your saved game at this level will be replaced. Each level keeps one game in progress."
        confirmLabel="Practise"
        onCancel={() => setPending(null)}
        onConfirm={() => {
          const p = pending
          setPending(null)
          if (p) onPractise(p)
        }}
      />
    </div>
  )
}
