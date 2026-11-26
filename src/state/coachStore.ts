// Transient coach state (never persisted): notes the chips add under the hint ladder, the
// "How do I choose?" cell picking, and the cells a hovered link in coach text points at.
import { create } from 'zustand'
import type { HintLevel } from './game.ts'

export type CoachNoteKind = 'check' | 'choose' | 'idea' | 'pick'

export type CoachNote = {
  id: number
  kind: CoachNoteKind
  label: string
  markup: string
  /** Shown after this hint level's note (keeps the stack in the order things were said). */
  after: HintLevel
  /** The board it is about: notes vanish once the player's digits change. */
  entries: readonly number[]
  /** Cells the note marks on the board. */
  cells: number[]
}

type CoachStore = {
  notes: CoachNote[]
  picking: boolean
  picked: number[]
  /** Cells outlined in gold while a board reference in coach text is hovered / tapped. */
  link: number[]
  /** Consecutive "Check my work" presses on the same digits. */
  checks: { entries: readonly number[] | null; count: number }
  add: (note: Omit<CoachNote, 'id'>) => void
  startPick: (cells: number[]) => void
  togglePick: (i: number) => void
  endPick: () => void
  setLink: (cells: number[]) => void
  countCheck: (entries: readonly number[]) => number
  clear: () => void
}

export const MAX_PICK = 3
let nextId = 1

export const useCoach = create<CoachStore>((set, get) => ({
  notes: [],
  picking: false,
  picked: [],
  link: [],
  checks: { entries: null, count: 0 },
  add: (note) =>
    set((s) => ({
      // a fresh board starts a fresh stack; one note per kind per board (the newest wins)
      notes: [
        ...s.notes.filter((n) => n.entries === note.entries && n.kind !== note.kind),
        { ...note, id: nextId++ },
      ],
    })),
  startPick: (cells) => set({ picking: true, picked: cells.slice(0, MAX_PICK) }),
  togglePick: (i) =>
    set((s) => {
      if (s.picked.includes(i)) return { picked: s.picked.filter((c) => c !== i) }
      return { picked: [...s.picked, i].slice(-MAX_PICK) }
    }),
  endPick: () => set({ picking: false, picked: [] }),
  setLink: (cells) => {
    const cur = get().link
    if (cur.length === cells.length && cur.every((c, k) => c === cells[k])) return
    set({ link: cells })
  },
  countCheck: (entries) => {
    const prev = get().checks
    const count = prev.entries === entries ? prev.count + 1 : 1
    set({ checks: { entries, count } })
    return count
  },
  clear: () => set({ notes: [], picking: false, picked: [], link: [], checks: { entries: null, count: 0 } }),
}))

/** Notes that belong to the board on screen. */
export const notesFor = (notes: readonly CoachNote[], entries: readonly number[] | undefined): CoachNote[] =>
  entries ? notes.filter((n) => n.entries === entries) : []
