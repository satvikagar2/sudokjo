// Stats, persisted under one versioned key. Migration lives in stats.ts (also used by Import).
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { safeStorage } from './safeStorage.ts'
import { STATS_VERSION, emptyStats, migrateStats, reduceStats, type StatEvent, type Stats } from './stats.ts'

type StatsStore = {
  stats: Stats
  record: (e: StatEvent) => void
  replace: (s: Stats) => void
  reset: () => void
}

export const STATS_KEY = 'sudokjo.stats'

export const useStats = create<StatsStore>()(
  persist(
    (set) => ({
      stats: emptyStats(),
      record: (e) => set((s) => ({ stats: reduceStats(s.stats, e) })),
      replace: (stats) => set({ stats: migrateStats(stats) }),
      reset: () => set({ stats: emptyStats() }),
    }),
    {
      name: STATS_KEY,
      version: STATS_VERSION,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ stats: s.stats }),
      migrate: (persisted) => ({ stats: migrateStats((persisted as { stats?: unknown } | null)?.stats) }),
      merge: (persisted, current) => ({
        ...current,
        stats: migrateStats((persisted as { stats?: unknown } | undefined)?.stats),
      }),
    },
  ),
)
