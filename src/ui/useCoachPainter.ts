// Coach marks on the board, painted as attributes like useGridPainter (no tile re-renders):
// data-pick = cells picked for "How do I choose?" · data-link = cells a hovered coach link points at
// (gold outline) · data-flag = cells "Check my work" points at when asked twice.
import { useEffect, type RefObject } from 'react'
import { notesFor, useCoach } from '../state/coachStore.ts'
import { useGame } from '../state/gameStore.ts'

const ATTRS = ['data-pick', 'data-link', 'data-flag'] as const

export function useCoachPainter(grid: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const prev = new Map<string, Set<number>>(ATTRS.map((a) => [a, new Set()]))
    const paint = () => {
      const root = grid.current
      if (!root) return
      const c = useCoach.getState()
      const entries = useGame.getState().game?.entries
      const flags = notesFor(c.notes, entries).flatMap((n) => (n.kind === 'check' ? n.cells : []))
      const next: Record<(typeof ATTRS)[number], number[]> = {
        'data-pick': c.picking ? c.picked : [],
        'data-link': c.link,
        'data-flag': flags,
      }
      const tiles = root.querySelectorAll<HTMLElement>('.tile')
      for (const a of ATTRS) {
        const was = prev.get(a)!
        const now = new Set(next[a])
        for (const i of was) if (!now.has(i)) tiles[i]?.removeAttribute(a)
        for (const i of now) if (!was.has(i)) tiles[i]?.setAttribute(a, '')
        prev.set(a, now)
      }
    }
    paint()
    const offCoach = useCoach.subscribe(paint)
    const offGame = useGame.subscribe((s, b) => s.game?.entries !== b.game?.entries && paint())
    return () => {
      offCoach()
      offGame()
    }
  }, [grid])
}
