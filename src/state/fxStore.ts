// Transient animation triggers (never persisted). Tiles subscribe to their own slice by index.
import { create } from 'zustand'
import type { GameEvent } from './game.ts'
import { planFx } from './fx.ts'

type Pulse = { seq: number; cells: number[] }

type FxStore = {
  press: Pulse
  shake: Pulse
  wave: { seq: number; delays: number[]; lift: number }
  completeSeq: number
  emit: (events: GameEvent[]) => void
}

let seq = 0
const none = Array<number>(81).fill(-1)

export const useFx = create<FxStore>((set) => ({
  press: { seq: 0, cells: [] },
  shake: { seq: 0, cells: [] },
  wave: { seq: 0, delays: none, lift: 0 },
  completeSeq: 0,
  emit: (events) => {
    if (events.length === 0) return
    const plan = planFx(events)
    const s = ++seq
    set((st) => ({
      press: plan.press.length ? { seq: s, cells: plan.press } : st.press,
      shake: plan.shake.length ? { seq: s, cells: plan.shake } : st.shake,
      wave: plan.wave ? { seq: s, ...plan.wave } : st.wave,
      completeSeq: plan.complete ? s : st.completeSeq,
    }))
  },
}))
