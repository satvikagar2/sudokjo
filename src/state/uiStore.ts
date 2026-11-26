// Transient UI state shared across components (never persisted).
import { create } from 'zustand'

type UiStore = {
  /** Portrait: the coach bottom sheet is up (it covers the pad). */
  coachOpen: boolean
  setCoachOpen: (open: boolean) => void
}

export const useUi = create<UiStore>((set) => ({
  coachOpen: false,
  setCoachOpen: (coachOpen) => set({ coachOpen }),
}))
