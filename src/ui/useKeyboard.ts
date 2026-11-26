// Global keys while a game is on screen.
// Arrows move (wrap) · 1–9 enter · Shift+digit or N-mode = pencil mark · Backspace/Delete/0 erase ·
// Ctrl/Cmd+Z undo · Ctrl/Cmd+Y or Ctrl/Cmd+Shift+Z redo · N toggles notes · A auto notes · H hint · P pause ·
// Esc deselects.
import { useEffect } from 'react'
import { askHint } from '../state/coachActions.ts'
import { useCoach } from '../state/coachStore.ts'
import { useGame } from '../state/gameStore.ts'
import { useUi } from '../state/uiStore.ts'

const MOVES: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
}

export function handleKey(e: KeyboardEvent): boolean {
  const s = useGame.getState()
  if (!s.game) return false
  const mod = e.ctrlKey || e.metaKey
  const key = e.key.toLowerCase()
  if (mod && key === 'z') {
    if (e.shiftKey) s.redo()
    else s.undo()
    return true
  }
  if (mod && key === 'y') {
    s.redo()
    return true
  }
  if (mod || e.altKey) return false
  const digit = /^(?:Digit|Numpad)([0-9])$/.exec(e.code)
  if (digit) {
    const d = Number(digit[1])
    if (d === 0) s.erase()
    else s.pad(d, e.shiftKey ? true : undefined)
    return true
  }
  const mv = MOVES[e.key]
  if (mv) {
    s.move(mv[0], mv[1])
    return true
  }
  switch (key) {
    case 'backspace':
    case 'delete':
      s.erase()
      return true
    case 'n':
      s.toggleNoteMode()
      return true
    case 'h':
      askHint()
      return true
    case 'p':
      s.setPaused(!s.paused)
      return true
    case 'a':
      s.setAutoNotes(!s.game.autoNotes)
      return true
    case 'escape':
      if (useCoach.getState().picking) useCoach.getState().endPick()
      else s.select(-1)
      return true
  }
  return false
}

export function useKeyboard(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target
      if (t instanceof HTMLElement && t.closest('input, textarea, select, [contenteditable="true"]')) return
      if (handleKey(e)) e.preventDefault()
    }
    // Holding Alt shows the box numbers.
    const held = (on: boolean) => useUi.getState().setLabelsHeld(on)
    const altDown = (e: KeyboardEvent) => e.key === 'Alt' && held(true)
    const altUp = (e: KeyboardEvent) => e.key === 'Alt' && held(false)
    const off = () => held(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('keydown', altDown)
    window.addEventListener('keyup', altUp)
    window.addEventListener('blur', off)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keydown', altDown)
      window.removeEventListener('keyup', altUp)
      window.removeEventListener('blur', off)
    }
  }, [])
}
