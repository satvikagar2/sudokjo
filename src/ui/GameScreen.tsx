// Game screen: top bar, tilted board, pad + tool keys + coach. Layout is pure CSS (GameScreen.css):
// side column in landscape, pad strip + bottom-sheet coach in portrait. Never scrolls.
import { useMemo } from 'react'
import { hintMarkup } from '../engine/hints/templates.ts'
import { boxesIn } from '../engine/markup.ts'
import { NO_STEP, nextStep } from '../engine/nextStep.ts'
import { engineStateOf } from '../state/coach.ts'
import { useGame } from '../state/gameStore.ts'
import { useProgress } from '../state/progressStore.ts'
import { useUi } from '../state/uiStore.ts'
import { Board } from './Board.tsx'
import { CoachPanel } from './CoachPanel.tsx'
import { FinishKey } from './FinishKey.tsx'
import { GameMenu } from './GameMenu.tsx'
import './GameScreen.css'
import { HintContext, buildHintView } from './hintView.ts'
import { Pad } from './Pad.tsx'
import { PauseCover } from './PauseCover.tsx'
import { SavedTick } from './SavedTick.tsx'
import { SolvedCard } from './SolvedCard.tsx'
import { TermPopover } from './TermPopover.tsx'
import { Timer } from './Timer.tsx'
import { ToolKeys } from './ToolKeys.tsx'
import { useGameClock } from './useGameClock.ts'
import { useKeyboard } from './useKeyboard.ts'
import { Wordmark } from './Wordmark.tsx'

export function GameScreen({ onHome, onNext }: { onHome?: () => void; onNext?: () => void }) {
  useKeyboard()
  useGameClock()
  const paused = useGame((s) => s.paused)
  const entries = useGame((s) => s.game?.entries)
  const coachElims = useGame((s) => s.game?.coachElims)
  const givens = useGame((s) => s.game?.givens)
  const solution = useGame((s) => s.game?.solution)
  const level = useGame((s) => s.game?.level ?? 'easy')
  const hintLevel = useGame((s) => s.game?.hintLevel ?? 0)
  const won = useGame((s) => s.game?.status === 'won')
  const revealed = useGame((s) => s.game?.revealed ?? false)
  const elapsed = useGame((s) => (s.game?.status === 'won' ? s.game.elapsed : 0))
  const showTimer = useProgress((s) => s.settings.showTimer)
  const coachOpen = useUi((s) => s.coachOpen)

  // One engine pass per board change (not per selection or tick).
  const { step, state } = useMemo(() => {
    if (!entries || !coachElims || !givens || !solution) return { step: null, state: null }
    const st = engineStateOf({ entries, coachElims, givens, solution })
    // won: skip the ladder (it still walks every finder on a full board: ~11 ms on the winning frame)
    return { step: won ? NO_STEP : nextStep(st), state: st }
  }, [entries, coachElims, givens, solution, won])

  const view = useMemo(
    () => (step && state && hintLevel >= 3 && !won ? buildHintView(step, state) : null),
    [step, state, hintLevel, won],
  )

  // Boxes the coach's visible hint text mentions: their numbers show on the board.
  const boxes = useMemo(
    () => (step && hintLevel > 0 && !won ? hintMarkup(step).slice(0, hintLevel).flatMap(boxesIn) : []),
    [step, hintLevel, won],
  )

  if (!step) return null
  return (
    <div className="game">
      <header className="game-top">
        <button type="button" className="game-home" onClick={onHome} disabled={!onHome} aria-label="Sudokjo, home">
          <Wordmark />
        </button>
        <span className="game-meta">
          <SavedTick />
          <span>{level}</span>
          {showTimer && <Timer />}
          {!won && (
            <button
              type="button"
              className="key game-pause"
              aria-pressed={paused}
              onClick={() => useGame.getState().setPaused(!paused)}
            >
              {paused ? 'Resume' : 'Pause'} <span className="key-hint">P</span>
            </button>
          )}
          <GameMenu />
        </span>
      </header>
      <main className="game-main">
        <section className="game-board" aria-label="Board">
          <div className="game-board-wrap">
            <HintContext.Provider value={view}>
              <Board boxes={boxes} />
            </HintContext.Provider>
            <PauseCover />
            <SolvedCard onNext={onNext} />
          </div>
        </section>
        <section className="game-side">
          <div className="pad-wrap">
            <FinishKey />
            <Pad />
          </div>
          <ToolKeys />
          <div className="game-coach" data-open={coachOpen || undefined}>
            <button
              type="button"
              className="sheet-close"
              aria-label="Close coach"
              onClick={() => useUi.getState().setCoachOpen(false)}
            />
            <CoachPanel
              step={step}
              level={hintLevel}
              won={won}
              revealed={revealed}
              elapsed={elapsed}
              onNext={onNext}
            />
          </div>
        </section>
      </main>
      <TermPopover />
    </div>
  )
}
