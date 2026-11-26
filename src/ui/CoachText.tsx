// Coach text from engine markup (engine/markup.ts). Board references (cells, rows, columns, boxes)
// are hover / tap targets that outline what they name on the board in gold; Sudoku terms open a
// definition; **bold** (a technique introduced at level 2) becomes <strong>.
import { useEffect, useRef } from 'react'
import { parseMarkup, placeSegments, segmentText, type Segment } from '../engine/markup.ts'
import type { Focus } from '../engine/types.ts'
import { useCoach } from '../state/coachStore.ts'
import { useProgress } from '../state/progressStore.ts'
import { useUi } from '../state/uiStore.ts'
import { RichText } from './RichText.tsx'

export function CoachText({ markup }: { markup: string }) {
  const short = useProgress((s) => s.settings.shortNotation)
  const style = short ? 'short' : 'words'
  const placed = placeSegments(parseMarkup(markup), style)
  return placed.map(({ seg, start }, k) => {
    const text = segmentText(seg, style, start)
    if (seg.kind === 'text') return <RichText key={k} text={text} />
    if (seg.kind === 'term') return <TermButton key={k} id={seg.id} text={text} />
    return <BoardRef key={k} text={text} seg={seg} />
  })
}

/** A glossary word: opens the term popover under it (tap again to close). */
function TermButton({ id, text }: { id: string; text: string }) {
  return (
    <button
      type="button"
      className="coach-term"
      aria-haspopup="dialog"
      onClick={(e) => {
        const ui = useUi.getState()
        if (ui.term?.id === id) return ui.setTerm(null)
        const r = e.currentTarget.getBoundingClientRect()
        ui.setTerm({ id, left: r.left, top: r.top, bottom: r.bottom })
      }}
    >
      <RichText text={text} />
    </button>
  )
}

type RefSeg = Extract<Segment, { kind: 'cells' | 'region' }>

/** Mouse: shows while hovered. Touch / keyboard: shows while focused (tap elsewhere to clear). */
function BoardRef({ text, seg }: { text: string; seg: RefSeg }) {
  const showing = useRef(false)
  const target = (): [number[], Focus | null] => (seg.kind === 'cells' ? [seg.cells, null] : [[], seg.focus])
  const show = () => {
    showing.current = true
    useCoach.getState().setLink(...target())
  }
  const hide = () => {
    if (!showing.current) return
    showing.current = false
    useCoach.getState().setLink([])
  }
  // unmounted while showing (new note, board changed): clear the board
  useEffect(
    () => () => {
      if (showing.current) useCoach.getState().setLink([])
    },
    [],
  )
  return (
    <span
      className="coach-ref"
      role="button"
      tabIndex={0}
      title="Show on the board"
      onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && document.activeElement !== e.currentTarget && hide()}
      onFocus={show}
      onBlur={hide}
    >
      {text}
    </span>
  )
}
