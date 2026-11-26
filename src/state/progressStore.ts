// Settings + solved puzzles, persisted.
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { safeStorage } from './safeStorage.ts'

export type Settings = {
  tilt: boolean
  showTimer: boolean
  /** Box numbers always on, and row/column numbers even on the smallest phones. */
  showLabels: boolean
  /** Coach text in r3c5 / box 3 instead of plain words. */
  shortNotation: boolean
}
export type Solved = { ms: number; at: number }

type ProgressStore = {
  settings: Settings
  solved: Record<string, Solved>
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
  markSolved: (id: string, ms: number) => void
}

export const DEFAULT_SETTINGS: Settings = { tilt: true, showTimer: true, showLabels: false, shortNotation: false }

export const useProgress = create<ProgressStore>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      solved: {},
      setSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),
      markSolved: (id, ms) =>
        set((s) => {
          const prev = s.solved[id]
          if (prev && prev.ms <= ms) return s
          return { solved: { ...s.solved, [id]: { ms, at: Date.now() } } }
        }),
    }),
    {
      name: 'sudokjo.progress.v1',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ settings: s.settings, solved: s.solved }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ProgressStore>
        return { ...current, solved: p.solved ?? {}, settings: { ...DEFAULT_SETTINGS, ...p.settings } }
      },
    },
  ),
)
