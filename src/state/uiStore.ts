// Transient UI state shared across components (never persisted).
import { create } from 'zustand'

type UiStore = {
  /** Portrait: the coach bottom sheet is up (it covers the pad). */
  coachOpen: boolean
  setCoachOpen: (open: boolean) => void
  /** Alt held or a long-press on the board: show box numbers for now. */
  labelsHeld: boolean
  setLabelsHeld: (held: boolean) => void
  /** Glossary popover: the term and the on-screen box of the word that opened it. */
  term: OpenTerm | null
  setTerm: (term: OpenTerm | null) => void
}

export type OpenTerm = { id: string; left: number; top: number; bottom: number }

export const useUi = create<UiStore>((set) => ({
  coachOpen: false,
  setCoachOpen: (coachOpen) => set({ coachOpen }),
  labelsHeld: false,
  setLabelsHeld: (labelsHeld) => set({ labelsHeld }),
  term: null,
  setTerm: (term) => set({ term }),
}))
