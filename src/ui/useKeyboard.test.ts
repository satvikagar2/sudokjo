import { beforeEach, describe, expect, it } from 'vitest'
import { START, START_SOLUTION } from '../engine/fixtures.ts'
import { parseCell } from '../engine/notation.ts'
import { useGame } from '../state/gameStore.ts'
import { handleKey } from './useKeyboard.ts'
import { formatTime } from './time.ts'

const key = (k: string, code = '', mods: Partial<KeyboardEvent> = {}) =>
  handleKey({ key: k, code, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, ...mods } as KeyboardEvent)
const g = () => useGame.getState().game!

describe('keyboard input', () => {
  beforeEach(() => {
    useGame.getState().start({ id: 't', level: 'medium', puzzle: START, solution: START_SOLUTION, score: 0, hardest: '' })
    useGame.getState().select(parseCell('r1c1'))
  })

  it('digits enter, Shift+digit pencils, Backspace erases', () => {
    expect(key('4', 'Digit4')).toBe(true)
    expect(g().entries[0]).toBe(4)
    key('Backspace')
    expect(g().entries[0]).toBe(0)
    key('$', 'Digit4', { shiftKey: true })
    expect(g().notes[0]).toBe(1 << 4)
    key('5', 'Numpad5')
    expect(g().entries[0]).toBe(5)
  })

  it('N toggles notes mode', () => {
    key('n')
    key('7', 'Digit7')
    expect(g().notes[0]).toBe(1 << 7)
    expect(g().entries[0]).toBe(0)
  })

  it('arrows move with wrap, Esc deselects', () => {
    key('ArrowLeft')
    expect(g().selected).toBe(parseCell('r1c9'))
    key('ArrowDown')
    expect(g().selected).toBe(parseCell('r2c9'))
    key('Escape')
    expect(g().selected).toBe(-1)
  })

  it('Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z undo and redo', () => {
    key('4', 'Digit4')
    key('z', 'KeyZ', { ctrlKey: true })
    expect(g().entries[0]).toBe(0)
    key('y', 'KeyY', { ctrlKey: true })
    expect(g().entries[0]).toBe(4)
    key('z', 'KeyZ', { ctrlKey: true })
    key('Z', 'KeyZ', { ctrlKey: true, shiftKey: true })
    expect(g().entries[0]).toBe(4)
  })

  it('H walks the hint ladder; unknown keys are ignored', () => {
    key('h')
    expect(g().hintLevel).toBe(1)
    expect(key('q', 'KeyQ')).toBe(false)
  })
})

describe('formatTime', () => {
  it('formats m:ss and h:mm:ss', () => {
    expect(formatTime(75_000)).toBe('1:15')
    expect(formatTime(3_725_000)).toBe('1:02:05')
  })
})
