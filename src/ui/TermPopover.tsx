// Glossary popover for a tapped term in coach text: the word, a one-line definition and a tiny
// animated example. Sits under the word (above it if there's no room); Esc, ×, or a tap
// elsewhere closes it.
import { useEffect, useLayoutEffect, useRef } from 'react'
import { GLOSSARY, isTermId } from '../engine/glossary.ts'
import { useUi } from '../state/uiStore.ts'
import { MiniBoard } from './MiniBoard.tsx'
import { playFor } from './miniFrames.ts'
import './TermPopover.css'

const MARGIN = 8

export function TermPopover() {
  const term = useUi((s) => s.term)
  const box = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = box.current
    if (!el || !term) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    const left = Math.min(Math.max(MARGIN, term.left), innerWidth - w - MARGIN)
    const below = term.bottom + 6
    const top = below + h + MARGIN <= innerHeight ? below : Math.max(MARGIN, term.top - h - 6)
    el.style.left = `${left}px`
    el.style.top = `${top}px`
  }, [term])

  useEffect(() => {
    if (!term) return
    const close = () => useUi.getState().setTerm(null)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      close()
    }
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null
      if (!box.current?.contains(t) && !t?.closest?.('.coach-term')) close()
    }
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('pointerdown', onDown, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('pointerdown', onDown, true)
    }
  }, [term])

  if (!term || !isTermId(term.id)) return null
  const t = GLOSSARY[term.id]
  const play = playFor(term.id)
  return (
    <div className="term-pop coach-paper" role="dialog" aria-label={`What is ${t.name}?`} ref={box}>
      <div className="term-head">
        <span className="term-name">{t.name}</span>
        <button type="button" className="term-close" aria-label="Close" onClick={() => useUi.getState().setTerm(null)}>
          ×
        </button>
      </div>
      <p className="term-short">{t.short}</p>
      {play && <MiniBoard key={term.id} play={play} label={`Example of ${t.name}`} />}
    </div>
  )
}
