// Home: giant vertical wordmark, four level keys as thick paper tiles, resume key, two toggles.
import { motion } from 'motion/react'
import { LEVELS } from '../engine/techniques/index.ts'
import type { Level } from '../engine/types.ts'
import { countSolved } from '../state/bank.ts'
import type { BankPuzzle } from '../state/game.ts'
import { useGame } from '../state/gameStore.ts'
import { useProgress } from '../state/progressStore.ts'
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
  onResume: () => void
}

export function HomeScreen({ bank, error, onRetry, onPick, onResume }: Props) {
  // Primitive selectors only: a fresh object per call would re-render forever.
  const savedLevel = useGame((s) => (s.game?.status === 'playing' ? s.game.level : null))
  const savedElapsed = useGame((s) => s.game?.elapsed ?? 0)
  const savedLeft = useGame((s) =>
    s.game ? s.game.entries.filter((d, i) => d === 0 && s.game!.givens[i] === '.').length : 0,
  )
  const saved = savedLevel ? { level: savedLevel, elapsed: savedElapsed, left: savedLeft } : null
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

        {saved && (
          <motion.button
            type="button"
            className="key home-resume"
            data-primary
            onClick={onResume}
            whileTap={{ y: 2 }}
            transition={t(SPRING.press)}
          >
            <span>Resume</span>
            <span className="key-hint">
              {LEVEL_INFO[saved.level].name} · {formatTime(saved.elapsed)} · {saved.left} cells to go
            </span>
          </motion.button>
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
                onClick={() => onPick(level)}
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
        </div>
      </main>
    </div>
  )
}
