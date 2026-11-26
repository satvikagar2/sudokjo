// Export / import everything local as one JSON file: stats, solved times, settings, saved games.
import { useGame } from './gameStore.ts'
import { stash, validGame, type Saved } from './saves.ts'
import { useProgress, type Settings, type Solved } from './progressStore.ts'
import { migrateStats } from './stats.ts'
import { useStats } from './statsStore.ts'

export const BACKUP_KIND = 'sudokjo-backup'

export function makeBackup(now = new Date()): string {
  const { game, saved } = useGame.getState()
  const { settings, solved } = useProgress.getState()
  return JSON.stringify(
    {
      kind: BACKUP_KIND,
      version: 1,
      exportedAt: now.toISOString(),
      stats: useStats.getState().stats,
      solved,
      settings,
      games: stash(saved, game),
    },
    null,
    1,
  )
}

/** Restore a backup. Stats are migrated; bad parts are skipped, never half-applied as garbage. */
export function restoreBackup(text: string): { ok: boolean; message: string } {
  let data: Record<string, unknown>
  try {
    data = JSON.parse(text) as Record<string, unknown>
  } catch {
    return { ok: false, message: "That file isn't JSON." }
  }
  if (!data || data.kind !== BACKUP_KIND) return { ok: false, message: "That isn't a Sudokjo backup." }
  useStats.getState().replace(migrateStats(data.stats))
  const solved = (data.solved ?? {}) as Record<string, Solved>
  const settings = (data.settings ?? {}) as Partial<Settings>
  useProgress.setState((s) => ({
    solved: { ...s.solved, ...solved },
    settings: { ...s.settings, ...settings },
  }))
  const games: Saved = {}
  for (const [k, v] of Object.entries((data.games ?? {}) as Record<string, unknown>)) {
    const g = validGame(v)
    if (g && g.level === k && g.status === 'playing') games[g.level] = g
  }
  useGame.setState((s) => {
    const active = s.game?.level
    const merged = { ...games, ...s.saved }
    if (active) delete merged[active]
    return { saved: merged }
  })
  return { ok: true, message: 'Backup restored.' }
}
