// The coach panel: header (Coach + earned seals) · the current hint as a stack of notes (ladder
// levels 1→4 plus what the chips asked, oldest dimmed above, newest at the bottom) · chips pinned
// at the bottom. Idle it is compact; with something to say it fills its column.
import { motion } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'
import { GLOSSARY, introFor } from '../engine/glossary.ts'
import { hintMarkup } from '../engine/hints/templates.ts'
import { mTerm } from '../engine/markup.ts'
import type { Step } from '../engine/types.ts'
import { PICK_PROMPT } from '../state/coachActions.ts'
import { notesFor, useCoach } from '../state/coachStore.ts'
import type { HintLevel } from '../state/game.ts'
import { useGame } from '../state/gameStore.ts'
import { useStats } from '../state/statsStore.ts'
import { CoachChips } from './CoachChips.tsx'
import './CoachPanel.css'
import { CoachText } from './CoachText.tsx'
import { SPRING, useSprings } from './motion.ts'
import { SealRow } from './SealRow.tsx'
import { formatTime } from './time.ts'

const LEVEL_NAMES = ['Look', 'Why', 'See', 'Answer']

type Props = {
  step: Step
  level: HintLevel
  won: boolean
  revealed?: boolean
  elapsed: number
  onNext?: () => void
}

type Item = { key: string; label: string; markup: string; apply?: boolean }

export function CoachPanel({ step, level, won, revealed = false, elapsed, onNext }: Props) {
  const entries = useGame((s) => s.game?.entries)
  const paused = useGame((s) => s.paused)
  const allNotes = useCoach((s) => s.notes)
  const picking = useCoach((s) => s.picking)
  const notes = notesFor(allNotes, entries)
  const canApply = step.placements.length + step.eliminations.length > 0
  // Uses before this ladder: reaching level 2 already recorded this step as one use.
  const uses = useStats((s) => (step.technique === 'none' ? 0 : (s.stats.techniques[step.technique]?.uses ?? 0)))
  const seenBefore = Math.max(0, uses - (level >= 2 ? 1 : 0))
  const intro = level >= 2 ? introFor(step.technique, seenBefore) : null

  const items: Item[] = []
  if (!won) {
    const texts = hintMarkup(step)
    for (let l = 0; l <= 4; l++) {
      // first time (or first few) with a technique: the idea in plain words, before the reason
      if (l === 2 && intro && step.technique !== 'none')
        items.push({
          key: 'intro',
          label: seenBefore === 0 ? 'New technique' : 'Reminder',
          markup: `${mTerm(step.technique, GLOSSARY[step.technique].name)}: ${intro}`,
        })
      if (l > 0 && l <= level)
        items.push({ key: `h${l}`, label: `${l} · ${LEVEL_NAMES[l - 1]}`, markup: texts[l - 1], apply: l === 4 && canApply })
      for (const n of notes) if (n.after === l) items.push({ key: `n${n.id}`, label: n.label, markup: n.markup })
    }
    if (picking) items.push({ key: 'pick', label: 'How do I choose?', markup: PICK_PROMPT })
  }
  const active = won || items.length > 0
  // Why? past level 2 explains the idea: not needed when it is already on screen
  const whyDone = level >= 2 && (notes.some((n) => n.kind === 'idea') || (intro !== null && seenBefore === 0))

  return (
    <aside className="coach-panel coach-paper" aria-label="Coach" data-active={active || undefined}>
      <header className="coach-head">
        <h2 className="coach-title">Coach</h2>
        <SealRow />
      </header>
      {won ? (
        <div className="coach-notes">
          <div className="coach-note" data-current>
            <span className="coach-note-label">{revealed ? 'Revealed' : 'Solved'}</span>
            <p className="coach-note-text">
              {revealed ? "Here's the full solution. This one doesn't count." : `Clean finish in ${formatTime(elapsed)}.`}
            </p>
            {onNext && (
              <button type="button" className="chip coach-next" data-primary onClick={onNext}>
                Next puzzle
              </button>
            )}
          </div>
        </div>
      ) : items.length === 0 ? (
        <p className="coach-empty">Stuck? Ask for a hint, or pick the cells you are torn between.</p>
      ) : (
        <NoteStack items={items} />
      )}
      {!won && <CoachChips disabled={paused} apply={level === 4 && canApply} whyDone={whyDone} />}
    </aside>
  )
}

function NoteStack({ items }: { items: Item[] }) {
  const { t, reduced } = useSprings()
  const box = useRef<HTMLOListElement>(null)
  const last = items[items.length - 1]?.key
  // newest note at the bottom: keep it in view
  useLayoutEffect(() => {
    const el = box.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' })
  }, [last, items.length, reduced])
  return (
    <ol className="coach-notes" ref={box} aria-live="polite">
      {items.map((it, k) => {
        const current = k === items.length - 1
        return (
          <motion.li
            key={it.key}
            className="coach-note"
            data-current={current || undefined}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: current ? 1 : 0.5, y: 0 }}
            transition={t(SPRING.fade)}
          >
            <span className="coach-note-label">{it.label}</span>
            <p className="coach-note-text">
              <CoachText markup={it.markup} />
            </p>
            {it.apply && current && (
              <button type="button" className="chip coach-apply" data-primary onClick={() => useGame.getState().hint()}>
                Apply this step
              </button>
            )}
          </motion.li>
        )
      })}
    </ol>
  )
}
