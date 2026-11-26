// Home: giant vertical wordmark, four level keys as thick paper tiles, resume key, two toggles.
import { motion } from 'motion/react'
import { useState } from 'react'
import { LEVELS } from '../engine/techniques/index.ts'
import type { Level } from '../engine/types.ts'
import { countSolved } from '../state/bank.ts'
import { filledFraction } from '../state/controls.ts'
import type { BankPuzzle, GameState } from '../state/game.ts'
import { useGame } from '../state/gameStore.ts'
import type { Saved } from '../state/saves.ts'
import { useProgress } from '../state/progressStore.ts'
import { Confirm } from './Confirm.tsx'
import './HomeScreen.css'
import { LEVEL_INFO } from './levels.ts'
import { SPRING, useSprings } from './motion.ts'
import { SEAL } from './seals.ts'
import { formatTime } from './time.ts'

type Props = {
  bank: BankPuzzle[] | null
  error: boolean
  onRetry: () => void
  onPick: (level: Level) => void
  onResume: (level: Level) => void
  onStats: () => void
  onLearn?: () => void
}

/** In-progress games (active + saved) as "level:fraction:elapsed|…" — a primitive for the selector. */
const progressKey = (game: GameState | null, saved: Saved): string =>
  LEVELS.flatMap((l) => {
    const g = game?.level === l && game.status === 'playing' ? game : saved[l]
    return g ? [`${l}:${filledFraction(g)}:${g.elapsed}`] : []
  }).join('|')

export function HomeScreen({ bank, error, onRetry, onPick, onResume, onStats, onLearn }: Props) {
  // Primitive selectors only: a fresh object per call would re-render forever.
  const key = useGame((s) => progressKey(s.game, s.saved))
  const inProgress = key
    ? key.split('|').map((part) => {
        const [level, fraction, elapsed] = part.split(':')
        return { level: level as Level, fraction: Number(fraction), elapsed: Number(elapsed) }
      })
    : []
  const [replacing, setReplacing] = useState<Level | null>(null)
  const solved = useProgress((s) => s.solved)
  const settings = useProgress((s) => s.settings)
  const setSetting = useProgress((s) => s.setSetting)
  const { t } = useSprings()

  return (
    <div className="home">
      <span className="home-brand" aria-hidden>
        Sudokjo
      </span>
      <main className="home-main">
        <h1 className="home-title">
          <span className="home-kicker">Sudokjo · a sudoku with a coach</span>
          Pick a level.
        </h1>

        {inProgress.length > 0 && (
          <div className="home-saved" role="group" aria-label="Saved games">
            {inProgress.map((g) => (
              <motion.button
                key={g.level}
                type="button"
                className="key home-resume"
                data-primary
                onClick={() => onResume(g.level)}
                whileTap={{ y: 2 }}
                transition={t(SPRING.press)}
              >
                <span>Resume {LEVEL_INFO[g.level].name}</span>
                <span className="key-hint">
                  {Math.round(g.fraction * 100)}% filled · {formatTime(g.elapsed)}
                </span>
              </motion.button>
            ))}
          </div>
        )}

        <div className="home-levels" role="group" aria-label="New game">
          {LEVELS.map((level) => {
            const info = LEVEL_INFO[level]
            const total = bank?.filter((p) => p.level === level).length ?? 0
            return (
              <motion.button
                key={level}
                type="button"
                className="home-level"
                disabled={!bank}
                onClick={() =>
                  inProgress.some((g) => g.level === level) ? setReplacing(level) : onPick(level)
                }
                whileHover={{ z: 10 }}
                whileTap={{ z: -3, scale: 0.98 }}
                transition={t(SPRING.press)}
                aria-label={`New ${info.name} game, ${info.blurb}`}
              >
                <span className="home-level-name">{info.name}</span>
                <span className="home-level-blurb">{info.blurb}</span>
                <span className="home-seals" aria-hidden>
                  {info.techniques.map((tq) => (
                    <span key={tq} className="home-seal">
                      {SEAL[tq]}
                    </span>
                  ))}
                </span>
                <span className="home-count">
                  {bank ? `${countSolved(bank, level, solved)} / ${total} solved` : 'Loading…'}
                </span>
              </motion.button>
            )
          })}
        </div>

        {error && (
          <p className="home-error">
            Couldn't load the puzzles.{' '}
            <button type="button" className="key" onClick={onRetry}>
              Try again
            </button>
          </p>
        )}

        <div className="home-settings" role="group" aria-label="Settings">
          <button
            type="button"
            className="key"
            aria-pressed={settings.tilt}
            onClick={() => setSetting('tilt', !settings.tilt)}
          >
            Board tilt
          </button>
          <button
            type="button"
            className="key"
            aria-pressed={settings.showTimer}
            onClick={() => setSetting('showTimer', !settings.showTimer)}
          >
            Timer
          </button>
          <button
            type="button"
            className="key"
            aria-pressed={settings.showLabels}
            onClick={() => setSetting('showLabels', !settings.showLabels)}
          >
            Show labels
          </button>
          <button
            type="button"
            className="key"
            aria-pressed={settings.shortNotation}
            onClick={() => setSetting('shortNotation', !settings.shortNotation)}
          >
            Short notation
          </button>
          <button type="button" className="key" onClick={onStats}>
            Stats
          </button>
          {onLearn && (
            <button type="button" className="key" onClick={onLearn}>
              Learn
            </button>
          )}
        </div>
      </main>
      <Confirm
        open={replacing !== null}
        title={`Start a new ${replacing ? LEVEL_INFO[replacing].name : ''} game?`}
        body="Your saved game at this level will be replaced. Each level keeps one game in progress."
        confirmLabel="New game"
        onCancel={() => setReplacing(null)}
        onConfirm={() => {
          if (replacing) onPick(replacing)
          setReplacing(null)
        }}
      />
    </div>
  )
}
