// Peer dim, focused-digit gold and "can't go here" hatch, painted straight onto the tile elements
// as data attributes from a store subscription: no React render and only simple CSS selectors, so a
// click restyles just the tiles whose marks changed (see the perf notes in Tile.tsx).
import { useEffect, type RefObject } from 'react'
import { digitAt } from '../state/game.ts'
import { useGame } from '../state/gameStore.ts'
import { gridMarks, marked } from '../state/highlight.ts'

type Paint = { dim: boolean; hatch: boolean; gold: boolean; goldNote: number }

export function useGridPainter(grid: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const prev: (Paint | undefined)[] = []
    const set = (el: HTMLElement, name: string, value: string | null) =>
      value === null ? el.removeAttribute(name) : el.setAttribute(name, value)

    const paint = () => {
      const root = grid.current
      const { game, padDigit } = useGame.getState()
      if (!root || !game) return
      const tiles = root.querySelectorAll<HTMLElement>('.tile')
      // a finished board is clean: no dim, gold or hatch over the solve animation
      const m = game.status === 'won' ? gridMarks({ ...game, selected: -1 }, 0) : gridMarks(game, padDigit)
      for (let i = 0; i < tiles.length; i++) {
        const d = digitAt(game, i)
        const hit = marked(m, i, d)
        const p: Paint = {
          dim: m.mode === 'dim' && hit && i !== game.selected,
          hatch: m.mode === 'hatch' && hit,
          gold: m.digit > 0 && d === m.digit,
          goldNote: m.digit > 0 && !d ? m.digit : 0,
        }
        const q = prev[i]
        const el = tiles[i]
        if (!q || q.dim !== p.dim) set(el, 'data-dim', p.dim ? '' : null)
        if (!q || q.hatch !== p.hatch) set(el, 'data-hatch', p.hatch ? '' : null)
        if (!q || q.gold !== p.gold) set(el, 'data-gold', p.gold ? '' : null)
        if (!q || q.goldNote !== p.goldNote) set(el, 'data-gn', p.goldNote ? String(p.goldNote) : null)
        prev[i] = p
      }
    }
    paint()
    return useGame.subscribe((s, before) => {
      if (
        s.game?.selected !== before.game?.selected ||
        s.padDigit !== before.padDigit ||
        s.game?.entries !== before.game?.entries ||
        s.game?.givens !== before.game?.givens ||
        s.game?.status !== before.game?.status
      )
        paint()
    })
  }, [grid])
}
